/**
 * Orkestrasi Aplikasi WebGIS Peta UMKM & Fasilitas Utama Nagari Simawang
 * Data loading (HTTP fetch dengan fallback otomatis window.SIMAWANG_DATA untuk file://)
 */
(function () {
  'use strict';

  var CFG = window.SIMAWANG_CONFIG;

  function loadJsonWithFallback(url, fallbackData) {
    // Jika dibuka langsung lewat file://, beberapa browser memblokir fetch() lokal
    if (window.location.protocol === 'file:' && fallbackData) {
      return Promise.resolve(fallbackData);
    }
    return fetch(url, { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status + ' pada ' + url);
        return res.json();
      })
      .catch(function (err) {
        if (fallbackData) {
          console.info('Memakai data fallback bundle-data.js untuk:', url);
          return fallbackData;
        }
        throw err;
      });
  }

  function normalizeFeatures(geojson, kind) {
    if (!geojson || !Array.isArray(geojson.features)) return [];
    var records = [];
    geojson.features.forEach(function (feat, idx) {
      if (!feat || !feat.geometry || feat.geometry.type !== 'Point') return;
      var coords = feat.geometry.coordinates;
      if (!Array.isArray(coords) || coords.length < 2) return;
      var lng = Number(coords[0]);
      var lat = Number(coords[1]);
      if (!isFinite(lat) || !isFinite(lng)) return;

      var props = feat.properties || {};
      var baseId = props.id ? String(props.id) : (kind + '-' + (idx + 1));
      records.push({
        id: kind + ':' + baseId,
        rawId: baseId,
        kind: kind,
        lat: lat,
        lng: lng,
        props: props
      });
    });
    return records;
  }

  function matchesSearch(rec, query) {
    if (!query) return true;
    var p = rec.props;
    var haystack = rec.kind === 'umkm'
      ? [p.nama_usaha, p.produk_utama, p.alamat_patokan, p.jorong, p.kategori]
      : [p.nama_tempat, p.keterangan_singkat, p.alamat_patokan, p.jorong, p.kelompok];
    return haystack.join(' ').toLowerCase().indexOf(query) !== -1;
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    var R = 6371;
    var toRad = Math.PI / 180;
    var dLat = (lat2 - lat1) * toRad;
    var dLon = (lon2 - lon1) * toRad;
    var a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function boot() {
    var state = {
      umkm: [],
      landmarks: [],
      selectedId: null,
      scope: 'simawang',
      nearestAnchor: null,
      filters: {
        search: '',
        jorong: '',
        kategori: '',
        onlyFeatured: false,
        showLandmarks: true
      }
    };

    var mapCtrl = window.SIMAWANG_MAP.createMapController({
      containerId: 'map',
      onSelectRecord: function (record) {
        state.selectedId = record ? record.id : null;
        uiCtrl.showMobileDetail(record);
        rerenderListsOnly();
      }
    });

    var uiCtrl = window.SIMAWANG_UI.createUiController({
      onFilterChange: function (patch, extra) {
        Object.keys(patch).forEach(function (k) {
          state.filters[k] = patch[k];
        });
        applyFiltersAndRender();
        if (extra && extra.flyToJorong) {
          var inJorong = getFilteredUmkm().concat(getFilteredLandmarks());
          mapCtrl.flyToJorong(state.filters.jorong, inJorong);
        }
      },
      onResetFilters: function () {
        state.filters = {
          search: '',
          jorong: '',
          kategori: '',
          onlyFeatured: false,
          showLandmarks: true
        };
        state.selectedId = null;
        state.scope = 'simawang';
        state.nearestAnchor = null;
        clearDistances();
        uiCtrl.setScopeActive('simawang');
        uiCtrl.setNearestActive(false, 'Terdekat memakai GPS saat diminta. Jarak garis lurus.');
        uiCtrl.showMobileDetail(null);
        applyFiltersAndRender();
        mapCtrl.setScope('simawang');
        mapCtrl.resetView();
      },
      onScopeChange: function (nextScope) {
        state.scope = nextScope;
        mapCtrl.setScope(nextScope);
      },
      onToggleNearest: function () {
        if (state.nearestAnchor) {
          state.nearestAnchor = null;
          clearDistances();
          uiCtrl.setNearestActive(false, 'Terdekat memakai GPS saat diminta. Jarak garis lurus.');
          rerenderListsOnly();
          return;
        }
        var applyAnchor = function (lat, lng, label) {
          state.nearestAnchor = { lat: lat, lng: lng };
          computeDistances(lat, lng);
          uiCtrl.setNearestActive(true, label);
          rerenderListsOnly();
        };
        if (navigator.geolocation) {
          uiCtrl.setNearestActive(true, 'Mengambil posisi GPS...');
          navigator.geolocation.getCurrentPosition(
            function (pos) {
              applyAnchor(pos.coords.latitude, pos.coords.longitude, 'Diurutkan dari posisi GPS Anda (jarak garis lurus).');
            },
            function () {
              var c = mapCtrl.getCenterLatLng();
              applyAnchor(c.lat, c.lng, 'GPS tidak tersedia — diurutkan dari pusat peta saat ini.');
            },
            { enableHighAccuracy: true, timeout: 6000 }
          );
        } else {
          var c2 = mapCtrl.getCenterLatLng();
          applyAnchor(c2.lat, c2.lng, 'Diurutkan dari pusat peta saat ini (jarak garis lurus).');
        }
      },
      onClickRecord: function (id) {
        var found = findRecordById(id);
        if (!found) return;
        state.selectedId = found.id;
        mapCtrl.focusRecord(found);
        uiCtrl.showMobileDetail(found);
        rerenderListsOnly();
      },
      onClearSelection: function () {
        state.selectedId = null;
        mapCtrl.clearHighlight();
        rerenderListsOnly();
      },
      onRerender: function () {
        rerenderListsOnly();
      },
      onResize: function () {
        mapCtrl.invalidate();
      }
    });

    function findRecordById(id) {
      var all = state.umkm.concat(state.landmarks);
      for (var i = 0; i < all.length; i++) {
        if (all[i].id === id) return all[i];
      }
      return null;
    }

    function clearDistances() {
      state.umkm.forEach(function (r) { delete r.distanceKm; });
      state.landmarks.forEach(function (r) { delete r.distanceKm; });
    }

    function computeDistances(lat, lng) {
      state.umkm.forEach(function (r) { r.distanceKm = haversineKm(lat, lng, r.lat, r.lng); });
      state.landmarks.forEach(function (r) { r.distanceKm = haversineKm(lat, lng, r.lat, r.lng); });
    }

    function maybeSortByDistance(list) {
      if (!state.nearestAnchor) return list;
      return list.slice().sort(function (a, b) {
        return (a.distanceKm || 9999) - (b.distanceKm || 9999);
      });
    }

    function getFilteredUmkm() {
      var q = state.filters.search.trim().toLowerCase();
      return maybeSortByDistance(state.umkm.filter(function (rec) {
        if (state.filters.jorong && rec.props.jorong !== state.filters.jorong) return false;
        if (state.filters.kategori && rec.props.kategori !== state.filters.kategori) return false;
        if (state.filters.onlyFeatured && rec.props.tampil_di_a0 !== 'Ya') return false;
        if (!matchesSearch(rec, q)) return false;
        return true;
      }));
    }

    function getFilteredLandmarks() {
      if (!state.filters.showLandmarks) return [];
      var q = state.filters.search.trim().toLowerCase();
      return maybeSortByDistance(state.landmarks.filter(function (rec) {
        if (state.filters.jorong && rec.props.jorong !== state.filters.jorong) return false;
        if (!matchesSearch(rec, q)) return false;
        return true;
      }));
    }

    function rerenderListsOnly() {
      uiCtrl.render(state, getFilteredUmkm(), getFilteredLandmarks());
    }

    function applyFiltersAndRender() {
      var umkmFiltered = getFilteredUmkm();
      var landmarkFiltered = getFilteredLandmarks();
      mapCtrl.renderMarkers(umkmFiltered, landmarkFiltered, state.filters.showLandmarks);
      uiCtrl.render(state, umkmFiltered, landmarkFiltered);
    }

    // Muat 4 dataset GeoJSON (HTTP fetch atau fallback window.SIMAWANG_DATA)
    var bundle = window.SIMAWANG_DATA || {};
    uiCtrl.setLoading(true, 'Memuat data spasial Nagari Simawang...');

    Promise.all([
      loadJsonWithFallback(CFG.dataPaths.umkm, bundle.umkm),
      loadJsonWithFallback(CFG.dataPaths.landmarks, bundle.landmarks),
      loadJsonWithFallback(CFG.dataPaths.boundary, bundle.boundary),
      loadJsonWithFallback(CFG.dataPaths.contours, bundle.contours),
      loadJsonWithFallback(CFG.dataPaths.atlas, bundle.atlas).catch(function () { return null; })
    ])
      .then(function (results) {
        var umkmGeo = results[0];
        var landmarkGeo = results[1];
        var boundaryGeo = results[2];
        var contourGeo = results[3];
        var atlasGeo = results[4];

        state.umkm = normalizeFeatures(umkmGeo, 'umkm');
        state.landmarks = normalizeFeatures(landmarkGeo, 'landmark');

        mapCtrl.loadBoundary(boundaryGeo);
        mapCtrl.loadContours(contourGeo);
        if (atlasGeo) {
          mapCtrl.loadAtlas(atlasGeo);
        }

        // Banner Mode Pratinjau tampil otomatis jika ada record status_data === 'Sampel Awal'
        var hasSampleData = state.umkm.concat(state.landmarks).some(function (rec) {
          return rec.props && rec.props.status_data === 'Sampel Awal';
        });
        uiCtrl.setPreviewBannerVisible(hasSampleData);

        applyFiltersAndRender();
        uiCtrl.setLoading(false);
      })
      .catch(function (err) {
        console.error('Gagal memuat data peta:', err);
        uiCtrl.setLoading(true, 'Gagal memuat data peta. Pastikan file data/geojson tersedia.');
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
