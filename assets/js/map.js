/**
 * Modul Peta Leaflet 1.9.4 + 6 Mode Basemap + 6 Plugin Opsi B
 * WebGIS Peta UMKM & Fasilitas Utama Nagari Simawang
 */
(function (global) {
  'use strict';

  var CFG = global.SIMAWANG_CONFIG;

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCoord(num) {
    var n = Number(num);
    return isFinite(n) ? n.toFixed(5) : '-';
  }

  function getGoogleMapsUrl(props, lat, lng) {
    var raw = (props && props.google_maps_url ? String(props.google_maps_url).trim() : '');
    if (raw && /^https?:\/\//i.test(raw)) {
      return raw;
    }
    return 'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(formatCoord(lat) + ',' + formatCoord(lng));
  }

  function buildDetailHtml(record) {
    var isUmkm = record.kind === 'umkm';
    var props = record.props;
    var lat = record.lat;
    var lng = record.lng;
    var meta = isUmkm
      ? CFG.umkmCategories[props.kategori]
      : CFG.landmarkGroups[props.kelompok];
    var color = meta ? meta.color : '#475569';
    var softBg = meta ? meta.softBg : '#e2e8f0';
    var badgeLabel = isUmkm ? (props.kategori || 'UMKM') : (props.kelompok || 'Landmark');
    var name = isUmkm ? props.nama_usaha : props.nama_tempat;
    var isFeatured = isUmkm && props.tampil_di_a0 === 'Ya';
    var detailKey = isUmkm ? 'Produk' : 'Keterangan';
    var detailVal = isUmkm ? props.produk_utama : props.keterangan_singkat;
    var gmapsUrl = getGoogleMapsUrl(props, lat, lng);

    var featuredHtml = isFeatured
      ? '<span class="badge-featured">&#9733; ' + escapeHtml(CFG.featuredBadge.label) + '</span>'
      : '';

    return (
      '<div class="popup-card">' +
        '<div class="popup-badges">' +
          '<span class="cat-pill" style="background:' + escapeHtml(softBg) + ';color:' + escapeHtml(color) + ';">' +
            escapeHtml(badgeLabel) +
          '</span>' +
          featuredHtml +
        '</div>' +
        '<h3 class="popup-title">' + escapeHtml(name || '-') + '</h3>' +
        '<div class="popup-meta">' +
          '<div class="popup-meta-row">' +
            '<span class="popup-meta-key">Jorong</span>' +
            '<span>' + escapeHtml(props.jorong || '-') + '</span>' +
          '</div>' +
          '<div class="popup-meta-row">' +
            '<span class="popup-meta-key">' + detailKey + '</span>' +
            '<span>' + escapeHtml(detailVal || '-') + '</span>' +
          '</div>' +
          '<div class="popup-meta-row">' +
            '<span class="popup-meta-key">Patokan</span>' +
            '<span>' + escapeHtml(props.alamat_patokan || '-') + '</span>' +
          '</div>' +
          '<div class="popup-meta-row">' +
            '<span class="popup-meta-key">Koordinat</span>' +
            '<span class="popup-coords">' + escapeHtml(formatCoord(lat) + ', ' + formatCoord(lng)) + '</span>' +
          '</div>' +
        '</div>' +
        '<a class="popup-gmaps-btn" href="' + escapeHtml(gmapsUrl) + '" target="_blank" rel="noopener noreferrer">' +
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M12 21s-7-5.6-7-11a7 7 0 1 1 14 0c0 5.4-7 11-7 11z"/>' +
            '<circle cx="12" cy="10" r="2.5"/>' +
          '</svg>' +
          'Buka di Google Maps' +
        '</a>' +
      '</div>'
    );
  }

  function createUmkmIcon(props, isActive) {
    var cat = CFG.umkmCategories[props.kategori] || {
      color: '#475569',
      iconSvg: ''
    };
    var isFeatured = props.tampil_di_a0 === 'Ya';
    var cls = 'marker-umkm' + (isFeatured ? ' is-featured' : '') + (isActive ? ' is-active is-selected-marker' : '');
    var star = isFeatured ? '<span class="marker-umkm-star" title="UMKM Unggulan (Peta A0)">&#9733;</span>' : '';
    return L.divIcon({
      className: 'simawang-marker-wrapper',
      html: '<div class="' + cls + '" style="background:' + escapeHtml(cat.color) + ';">' + cat.iconSvg + star + '</div>',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      popupAnchor: [0, -18]
    });
  }

  function createLandmarkIcon(props, isActive) {
    var grp = CFG.landmarkGroups[props.kelompok] || {
      color: '#475569',
      iconSvg: ''
    };
    var cls = 'marker-landmark' + (isActive ? ' is-active is-selected-marker' : '');
    return L.divIcon({
      className: 'simawang-marker-wrapper',
      html: '<div class="' + cls + '" style="background:' + escapeHtml(grp.color) + ';">' + grp.iconSvg + '</div>',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      popupAnchor: [0, -14]
    });
  }

  function safeProviderLayer(name, extraOpts) {
    if (!L.tileLayer || typeof L.tileLayer.provider !== 'function') {
      return null;
    }
    try {
      return L.tileLayer.provider(name, extraOpts || {});
    } catch (err) {
      console.warn('Tile provider tidak tersedia:', name, err);
      return null;
    }
  }

  function createMapController(options) {
    var containerId = options.containerId || 'map';
    var onSelectRecord = typeof options.onSelectRecord === 'function' ? options.onSelectRecord : function () {};
    var onBasemapChange = typeof options.onBasemapChange === 'function' ? options.onBasemapChange : function () {};

    var map = L.map(containerId, {
      center: CFG.map.center,
      zoom: CFG.map.zoom,
      minZoom: CFG.map.minZoom,
      maxZoom: CFG.map.maxZoom,
      zoomControl: true
    });

    // Pastikan posisi awal pas dengan batas wilayah Nagari Simawang
    function getFitPadding() {
      return window.innerWidth < CFG.app.desktopBreakpoint ? [14, 14] : CFG.map.fitBoundsPadding;
    }

    // Pane khusus agar hierarki tumpukan selalu tegas:
    // atlasPane (380) < labelsPane (450) < landmarkPane (580) < umkmPane (640) < popupPane (700)
    var atlasPane = map.createPane('atlasPane');
    atlasPane.style.zIndex = 380;
    atlasPane.style.pointerEvents = 'none';

    var labelsPane = map.createPane('labelsPane');
    labelsPane.style.zIndex = 450;
    labelsPane.style.pointerEvents = 'none';

    var landmarkPane = map.createPane('landmarkPane');
    landmarkPane.style.zIndex = 580;

    var umkmPane = map.createPane('umkmPane');
    umkmPane.style.zIndex = 640;

    function isMobileViewport() {
      return window.innerWidth < CFG.app.desktopBreakpoint;
    }

    function syncZoomClass() {
      var threshold = isMobileViewport() ? 12 : 11;
      map.getContainer().classList.toggle('is-low-zoom', map.getZoom() <= threshold);
    }
    map.on('zoomend', syncZoomClass);

    // Di mobile (< 1024px), cegah Leaflet popup ganda untuk marker UMKM/Landmark karena detail tampil di #mobileDetailWrap
    map.on('popupopen', function (e) {
      if (!isMobileViewport() || !e.popup || !e.popup._source) return;
      var src = e.popup._source;
      if (src.options && (src.options.pane === 'umkmPane' || src.options.pane === 'landmarkPane')) {
        map.closePopup(e.popup);
      }
    });

    var simawangBounds = L.latLngBounds(CFG.map.bounds);
    map.fitBounds(simawangBounds, { padding: getFitPadding() });
    syncZoomClass();

    // State layer
    var currentBasemapId = 'jalan';
    var currentScope = 'simawang';
    var activeTileGroup = L.layerGroup().addTo(map);
    var atlasKecamatanLayer = L.layerGroup().addTo(map);
    var atlasNeighborsLayer = L.layerGroup();
    var atlasSimawangPillLayer = L.layerGroup().addTo(map);
    var rambatanPolys = [];
    var rambatanBounds = null;
    var boundaryLayerSubtle = L.layerGroup().addTo(map);
    var boundaryLayerProminent = L.layerGroup();
    var subtleBoundaryPolys = [];
    var contourLayer = L.layerGroup();
    var landmarkLayer = L.layerGroup().addTo(map);

    // Live coordinate readout & jarak dari Khatulistiwa (kiri bawah)
    var coordEl = document.getElementById('coordReadout');
    function updateCoordReadout(latlng) {
      if (!coordEl || !latlng) return;
      var lat = latlng.lat;
      var lng = latlng.lng;
      var ns = lat < 0 ? 'LS' : 'LU';
      var ew = lng < 0 ? 'BB' : 'BT';
      var eqKm = (Math.abs(lat) * 111.32).toFixed(1).replace('.', ',');
      var eqDir = lat < 0 ? 'Selatan' : 'Utara';
      coordEl.textContent =
        Math.abs(lat).toFixed(5) + '\u00B0 ' + ns + ', ' +
        Math.abs(lng).toFixed(5) + '\u00B0 ' + ew + ' \u00B7 ' +
        eqKm + ' km ' + eqDir + ' Khatulistiwa';
    }
    map.on('mousemove', function (e) { updateCoordReadout(e.latlng); });
    map.on('moveend', function () { updateCoordReadout(map.getCenter()); });
    updateCoordReadout(map.getCenter());
    var clusterGroup = L.markerClusterGroup({
      clusterPane: 'umkmPane',
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      zoomToBoundsOnClick: true,
      maxClusterRadius: 46,
      spiderfyDistanceMultiplier: 1.4,
      iconCreateFunction: function (cluster) {
        var count = cluster.getChildCount();
        var sizeCls = count >= 25 ? 'lg' : count >= 10 ? 'md' : 'sm';
        var dim = sizeCls === 'lg' ? 46 : sizeCls === 'md' ? 40 : 34;
        return L.divIcon({
          html: '<div class="cluster-bubble ' + sizeCls + '">' + count + '</div>',
          className: 'simawang-cluster',
          iconSize: L.point(dim, dim)
        });
      }
    }).addTo(map);

    // Indeks marker untuk fly-to & highlight
    var markerIndex = {};
    var recordIndex = {};
    var activeRecordId = null;
    var jorongCoords = {};

    // ---------- Setup Kontrol Leaflet (6 Plugin Opsi B + Custom Controls) ----------
    // 1. topleft: Zoom (default) + Reset ke Nagari Simawang + Fullscreen + Locate
    var ResetControl = L.Control.extend({
      options: { position: 'topleft' },
      onAdd: function () {
        var container = L.DomUtil.create('div', 'leaflet-bar leaflet-control reset-view-control');
        var btn = L.DomUtil.create('a', '', container);
        btn.href = '#';
        btn.title = 'Reset ke Nagari Simawang';
        btn.setAttribute('role', 'button');
        btn.setAttribute('aria-label', 'Reset ke Nagari Simawang');
        btn.innerHTML =
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M3 10.5L12 3l9 7.5"/>' +
          '<path d="M5 9.5V20h14V9.5"/>' +
          '</svg>';
        L.DomEvent.disableClickPropagation(container);
        L.DomEvent.on(btn, 'click', function (e) {
          L.DomEvent.preventDefault(e);
          resetView();
        });
        return container;
      }
    });
    map.addControl(new ResetControl());

    if (L.control && typeof L.control.fullscreen === 'function') {
      map.addControl(L.control.fullscreen({
        position: 'topleft',
        title: {
          'false': 'Tampilan Layar Penuh',
          'true': 'Keluar Layar Penuh'
        }
      }));
    }

    if (L.control && typeof L.control.locate === 'function') {
      map.addControl(L.control.locate({
        position: 'topleft',
        flyTo: true,
        drawCircle: true,
        showPopup: true,
        keepCurrentZoomLevel: false,
        locateOptions: {
          enableHighAccuracy: true,
          maxZoom: 17
        },
        strings: {
          title: 'Lokasi Saya (GPS)',
          metersUnit: 'meter',
          feetUnit: 'kaki',
          popup: 'Posisi Anda (akurasi sekitar {distance} {unit})',
          outsideMapBoundsMsg: 'Posisi Anda berada di luar area peta Nagari Simawang'
        }
      }));
    }

    // 2. topright: Custom 6-Mode Basemap Switcher + PolylineMeasure
    var basemapToggleBtn = null;
    var basemapPanel = null;
    var basemapContainer = null;
    var basemapButtons = {};

    var BasemapControl = L.Control.extend({
      options: { position: 'topright' },
      onAdd: function () {
        var container = L.DomUtil.create('div', 'basemap-control basemap-switcher-control leaflet-control');
        basemapContainer = container;
        L.DomEvent.disableClickPropagation(container);
        L.DomEvent.disableScrollPropagation(container);

        basemapToggleBtn = L.DomUtil.create('button', 'basemap-toggle-btn', container);
        basemapToggleBtn.type = 'button';
        basemapToggleBtn.setAttribute('aria-expanded', 'false');
        basemapToggleBtn.setAttribute('aria-label', 'Pilih mode tampilan peta');

        basemapPanel = L.DomUtil.create('div', 'basemap-panel basemap-menu hidden', container);
        var heading = L.DomUtil.create('p', 'basemap-panel-title', basemapPanel);
        heading.textContent = 'Mode Tampilan Peta (6)';

        var grid = L.DomUtil.create('div', 'basemap-grid', basemapPanel);

        CFG.basemaps.forEach(function (bm) {
          var opt = L.DomUtil.create('button', 'basemap-option', grid);
          opt.type = 'button';
          opt.setAttribute('data-basemap', bm.id);
          opt.innerHTML =
            '<span class="basemap-swatch" style="background:' + bm.swatch + ';"></span>' +
            '<span class="basemap-opt-name">' + escapeHtml(bm.label) + '</span>' +
            '<span class="basemap-opt-desc">' + escapeHtml(bm.desc) + '</span>';
          L.DomEvent.on(opt, 'click', function () {
            setBasemap(bm.id);
            closeBasemapPanel();
          });
          basemapButtons[bm.id] = opt;
        });

        L.DomEvent.on(basemapToggleBtn, 'click', function (e) {
          L.DomEvent.preventDefault(e);
          var isHidden = basemapPanel.classList.contains('hidden');
          if (isHidden) {
            basemapPanel.classList.remove('hidden');
            container.classList.add('is-open');
            basemapToggleBtn.setAttribute('aria-expanded', 'true');
          } else {
            closeBasemapPanel();
          }
        });

        document.addEventListener('click', function (e) {
          if (!container.contains(e.target)) {
            closeBasemapPanel();
          }
        });

        return container;
      }
    });

    function closeBasemapPanel() {
      if (basemapPanel) {
        basemapPanel.classList.add('hidden');
      }
      if (basemapContainer) {
        basemapContainer.classList.remove('is-open');
      }
      if (basemapToggleBtn) {
        basemapToggleBtn.setAttribute('aria-expanded', 'false');
      }
    }

    map.addControl(new BasemapControl());

    if (L.control && typeof L.control.polylineMeasure === 'function') {
      map.addControl(L.control.polylineMeasure({
        position: 'topright',
        unit: 'metres', // Menampilkan 'm' (< 1000 m) & 'km' (>= 1000 m) pada PolylineMeasure 3.0.0
        showBearings: false,
        clearMeasurementsOnStop: true,
        showClearControl: true,
        showUnitControl: false,
        measureControlTitleOn: 'Aktifkan Alat Ukur Jarak',
        measureControlTitleOff: 'Matikan Alat Ukur Jarak',
        measureControlLabel: '&#8614;',
        clearControlTitle: 'Hapus Hasil Pengukuran',
        tooltipTextFinish: 'Klik untuk <b>mengakhiri jalur</b><br>',
        tooltipTextDelete: 'Tekan SHIFT+klik untuk <b>menghapus titik</b>',
        tooltipTextMove: 'Klik & seret untuk <b>menggeser titik</b><br>',
        tooltipTextResume: '<br>Tekan CTRL+klik untuk <b>melanjutkan jalur</b>',
        tooltipTextAdd: 'Tekan CTRL+klik untuk <b>menambah titik tengah</b>',
        tempLine: { color: '#b84a20', weight: 2.5 },
        fixedLine: { color: '#1f4e43', weight: 3 },
        startCircle: { color: '#1f4e43', weight: 2, fillColor: '#fbbf24', fillOpacity: 1, radius: 4 },
        intermedCircle: { color: '#1f4e43', weight: 1.5, fillColor: '#ffffff', fillOpacity: 1, radius: 3.5 },
        currentCircle: { color: '#b84a20', weight: 1.5, fillColor: '#fef3c7', fillOpacity: 1, radius: 4 },
        endCircle: { color: '#b84a20', weight: 2, fillColor: '#b84a20', fillOpacity: 1, radius: 4 }
      }));
    }

    // 3. bottomleft: Skala Grafis Metrik
    L.control.scale({
      position: 'bottomleft',
      metric: true,
      imperial: false,
      maxWidth: 130
    }).addTo(map);

    // 4. bottomright: Inset MiniMap (HANYA aktif di desktop >= 1024px)
    var miniMapControl = null;

    function createMiniMapLayer() {
      var layer = safeProviderLayer('Esri.WorldTopoMap', { minZoom: 5, maxZoom: 13 });
      if (!layer) {
        layer = safeProviderLayer('OpenStreetMap.Mapnik', { minZoom: 5, maxZoom: 13 });
      }
      return layer;
    }

    function syncMiniMapViewport() {
      var isDesktop = window.innerWidth >= CFG.app.desktopBreakpoint;
      if (!L.Control || typeof L.Control.MiniMap !== 'function') {
        return;
      }
      if (isDesktop && !miniMapControl) {
        var mmLayer = createMiniMapLayer();
        if (mmLayer) {
          miniMapControl = new L.Control.MiniMap(mmLayer, {
            position: 'bottomright',
            width: 158,
            height: 118,
            zoomLevelOffset: -4,
            toggleDisplay: true,
            minimized: false,
            aimingRectOptions: { color: '#b84a20', weight: 2, fillOpacity: 0.1 },
            shadowRectOptions: { color: '#1f4e43', weight: 1, opacity: 0.35, fillOpacity: 0 },
            strings: {
              hideText: 'Sembunyikan Peta Mini',
              showText: 'Tampilkan Peta Mini'
            }
          });
          miniMapControl.addTo(map);
        }
      } else if (!isDesktop && miniMapControl) {
        map.removeControl(miniMapControl);
        miniMapControl = null;
      }
    }

    syncMiniMapViewport();

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        syncMiniMapViewport();
        syncZoomClass();
        map.invalidateSize();
      }, 150);
    });

    // ---------- Pengaturan 6 Mode Basemap ----------
    function updateBasemapUi(bm) {
      if (basemapToggleBtn) {
        basemapToggleBtn.innerHTML =
          '<span class="basemap-swatch-mini" style="background:' + bm.swatch + ';"></span>' +
          '<span>' + escapeHtml(bm.label) + '</span>' +
          '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<polyline points="6 9 12 15 18 9"/>' +
          '</svg>';
      }
      Object.keys(basemapButtons).forEach(function (id) {
        basemapButtons[id].classList.toggle('active', id === bm.id);
      });
    }

    function setBasemap(basemapId) {
      var bm = CFG.basemaps.find(function (item) { return item.id === basemapId; }) || CFG.basemaps[0];
      currentBasemapId = bm.id;

      activeTileGroup.clearLayers();
      var mapEl = map.getContainer();
      mapEl.classList.toggle('basemap-lokal', bm.id === 'lokal');
      mapEl.classList.toggle('basemap-satelit', bm.id === 'satelit');

      // Tambahkan tile provider kecuali mode Lokal (0 panggilan eksternal)
      if (bm.provider) {
        var tileOpts = { maxZoom: CFG.map.maxZoom };
        if (bm.provider === 'Esri.WorldGrayCanvas') {
          tileOpts.maxNativeZoom = 16;
        } else if (bm.provider === 'OpenTopoMap') {
          tileOpts.maxNativeZoom = 17;
        }
        var mainTile = safeProviderLayer(bm.provider, tileOpts);
        if (mainTile) {
          activeTileGroup.addLayer(mainTile);
        }
        if (bm.refProvider) {
          var refTile = safeProviderLayer(bm.refProvider, { opacity: 0.78, maxNativeZoom: 16, maxZoom: CFG.map.maxZoom });
          if (refTile) {
            activeTileGroup.addLayer(refTile);
          }
        }
      }

      // Layer batas Nagari Simawang: tegas di semua mode (merah solid di Satelit ala Google Earth)
      if (bm.id === 'lokal') {
        if (map.hasLayer(boundaryLayerSubtle)) map.removeLayer(boundaryLayerSubtle);
        if (!map.hasLayer(boundaryLayerProminent)) map.addLayer(boundaryLayerProminent);
      } else {
        if (map.hasLayer(boundaryLayerProminent)) map.removeLayer(boundaryLayerProminent);
        if (!map.hasLayer(boundaryLayerSubtle)) map.addLayer(boundaryLayerSubtle);
        applySubtleBoundaryStyle(bm.id);
      }

      // Layer kontur lokal aktif di mode Kontur
      if (bm.showContours) {
        if (!map.hasLayer(contourLayer)) map.addLayer(contourLayer);
      } else {
        if (map.hasLayer(contourLayer)) map.removeLayer(contourLayer);
      }

      updateBasemapUi(bm);
      onBasemapChange(bm.id);
    }

    function applySubtleBoundaryStyle(basemapId) {
      var style;
      if (basemapId === 'satelit') {
        // Garis merah tegas solid untuk verifikasi visual langsung terhadap Google Earth
        style = {
          color: '#EF4444',
          weight: 3,
          dashArray: null,
          opacity: 0.96,
          fillColor: '#EF4444',
          fillOpacity: 0.04
        };
      } else if (basemapId === 'minimalis') {
        style = {
          color: '#1f4e43',
          weight: 2.8,
          dashArray: null,
          opacity: 0.94,
          fillColor: '#1f4e43',
          fillOpacity: 0.05
        };
      } else if (basemapId === 'kontur') {
        style = {
          color: '#991B1B',
          weight: 2.8,
          dashArray: '8,5',
          opacity: 0.92,
          fillColor: '#991B1B',
          fillOpacity: 0.03
        };
      } else {
        // Jalan & Topografi — tampilan Atlas berbayang biru-slate lembut + garis putus-putus tegas
        style = {
          color: '#1e3a5f',
          weight: 2.8,
          dashArray: '7,5',
          opacity: 0.94,
          fillColor: '#4E79A7',
          fillOpacity: currentScope === 'rambatan' ? 0.34 : 0.20
        };
      }
      subtleBoundaryPolys.forEach(function (layer) {
        layer.setStyle(style);
      });
      var isSat = basemapId === 'satelit';
      rambatanPolys.forEach(function (layer) {
        layer.setStyle({
          color: isSat ? '#93C5FD' : '#1f4e43',
          weight: currentScope === 'rambatan' ? 2.4 : 1.6,
          dashArray: '6,5',
          opacity: currentScope === 'rambatan' ? 0.9 : 0.55,
          fillColor: '#4D8B7A',
          fillOpacity: isSat ? 0.04 : (currentScope === 'rambatan' ? 0.18 : 0.08)
        });
      });
    }

    function loadAtlas(geojson) {
      atlasKecamatanLayer.clearLayers();
      atlasNeighborsLayer.clearLayers();
      rambatanPolys = [];
      rambatanBounds = null;
      if (!geojson || !Array.isArray(geojson.features)) return;

      geojson.features.forEach(function (feat) {
        if (!feat || !feat.geometry) return;
        var props = feat.properties || {};
        if (props.type === 'kecamatan_boundary') {
          var kecPoly = L.geoJSON(feat, {
            pane: 'atlasPane',
            interactive: false,
            style: {
              color: '#1f4e43',
              weight: 1.6,
              dashArray: '6,5',
              opacity: 0.55,
              fillColor: '#4D8B7A',
              fillOpacity: 0.08
            }
          }).addTo(atlasKecamatanLayer);
          rambatanPolys.push(kecPoly);
          try {
            rambatanBounds = kecPoly.getBounds().pad(0.08);
          } catch (e) {}
        } else if (props.type === 'neighbor_nagari_label' && feat.geometry.type === 'Point') {
          var c = feat.geometry.coordinates;
          if (Array.isArray(c) && c.length >= 2) {
            L.marker([c[1], c[0]], {
              pane: 'labelsPane',
              interactive: false,
              icon: L.divIcon({
                className: 'atlas-neighbor-label',
                html: '<span class="atlas-neighbor-pill">' + escapeHtml(props.nama || '') + '</span>',
                iconSize: [0, 0]
              })
            }).addTo(atlasNeighborsLayer);
          }
        }
      });
      applySubtleBoundaryStyle(currentBasemapId);
    }

    function setScope(scope) {
      currentScope = scope === 'rambatan' ? 'rambatan' : 'simawang';
      if (currentScope === 'rambatan') {
        if (!map.hasLayer(atlasNeighborsLayer)) map.addLayer(atlasNeighborsLayer);
        if (!map.hasLayer(atlasSimawangPillLayer)) map.addLayer(atlasSimawangPillLayer);
        if (rambatanBounds && rambatanBounds.isValid()) {
          map.flyToBounds(rambatanBounds, { padding: getFitPadding(), duration: 0.7 });
        }
      } else {
        if (map.hasLayer(atlasNeighborsLayer)) map.removeLayer(atlasNeighborsLayer);
        map.flyToBounds(simawangBounds, { padding: getFitPadding(), duration: 0.65 });
      }
      applySubtleBoundaryStyle(currentBasemapId);
    }

    setBasemap('jalan');

    // ---------- Memuat GeoJSON Batas Nagari & Kontur ----------
    function loadBoundary(geojson) {
      boundaryLayerSubtle.clearLayers();
      boundaryLayerProminent.clearLayers();
      subtleBoundaryPolys = [];
      jorongCoords = {};

      if (!geojson || !Array.isArray(geojson.features)) return;

      geojson.features.forEach(function (feat) {
        if (!feat || !feat.geometry) return;
        var props = feat.properties || {};
        var type = props.type || '';

        if (type === 'nagari_boundary') {
          var subtlePoly = L.geoJSON(feat, {
            interactive: false,
            style: {
              color: '#1e3a5f',
              weight: 2.8,
              dashArray: '7,5',
              opacity: 0.94,
              fillColor: '#4E79A7',
              fillOpacity: 0.20
            }
          }).addTo(boundaryLayerSubtle);
          subtleBoundaryPolys.push(subtlePoly);

          atlasSimawangPillLayer.clearLayers();
          try {
            var polyCenter = subtlePoly.getBounds().getCenter();
            L.marker(polyCenter, {
              pane: 'labelsPane',
              interactive: false,
              icon: L.divIcon({
                className: 'atlas-nagari-pill-wrap',
                html: '<span class="atlas-nagari-pill">Nagari Simawang</span>',
                iconSize: [0, 0]
              })
            }).addTo(atlasSimawangPillLayer);
          } catch (e) {}

          L.geoJSON(feat, {
            interactive: false,
            style: {
              color: '#1f4e43',
              weight: 3.2,
              opacity: 0.98,
              fillColor: '#fbf9f2',
              fillOpacity: 0.94
            }
          }).addTo(boundaryLayerProminent);
        } else if (type === 'waterbody') {
          var isLake = props.subtype === 'lake' || feat.geometry.type === 'Polygon' || feat.geometry.type === 'MultiPolygon';
          var waterStyle = isLake
            ? { color: '#2b7ba3', weight: 1.5, fillColor: '#b7dce9', fillOpacity: 0.85 }
            : { color: '#2b7ba3', weight: 3.4, opacity: 0.9, lineCap: 'round' };

          L.geoJSON(feat, { interactive: false, style: waterStyle }).addTo(boundaryLayerProminent);

          if (props.nama) {
            var center = null;
            if (isLake) {
              try {
                center = L.geoJSON(feat).getBounds().getCenter();
              } catch (e) {}
            } else if (Array.isArray(feat.geometry.coordinates) && feat.geometry.coordinates.length > 0) {
              // Tempatkan label sungai Batang Ombilin di segmen timur terbuka agar tidak menumpuk label jorong
              var labelIdx = Math.min(
                feat.geometry.coordinates.length - 1,
                Math.floor(feat.geometry.coordinates.length * 0.68)
              );
              var labelCoord = feat.geometry.coordinates[labelIdx];
              if (Array.isArray(labelCoord) && labelCoord.length >= 2) {
                center = L.latLng(labelCoord[1], labelCoord[0]);
              }
            }
            if (center) {
              L.marker(center, {
                pane: 'labelsPane',
                interactive: false,
                icon: L.divIcon({
                  className: 'water-label-icon',
                  html: '<span class="water-label-text">' + escapeHtml(props.nama) + '</span>',
                  iconSize: [0, 0]
                })
              }).addTo(boundaryLayerProminent);
            }
          }
        } else if (type === 'main_road') {
          var isNational = props.kelas === 'jalan_nasional';
          L.geoJSON(feat, {
            interactive: false,
            style: {
              color: isNational ? '#b59467' : '#cfc5b0',
              weight: isNational ? 5.8 : 3.6,
              opacity: isNational ? 0.95 : 0.88,
              lineCap: 'round'
            }
          }).addTo(boundaryLayerProminent);
          L.geoJSON(feat, {
            interactive: false,
            style: {
              color: isNational ? '#fef3c7' : '#fffdf7',
              weight: isNational ? 3.2 : 1.9,
              opacity: 0.98,
              lineCap: 'round'
            }
          }).addTo(boundaryLayerProminent);
        } else if (type === 'jorong_label') {
          var coords = feat.geometry.coordinates;
          if (!Array.isArray(coords) || coords.length < 2) return;
          var latLng = [coords[1], coords[0]];
          var jName = props.nama_jorong || props.nama || '';
          if (jName) {
            jorongCoords[jName] = latLng;
          }

          L.marker(latLng, {
            pane: 'labelsPane',
            interactive: false,
            icon: L.divIcon({
              className: 'jorong-map-label',
              html: '<span class="jorong-label-text">' + escapeHtml(jName) + '</span>',
              iconSize: [0, 0]
            })
          }).addTo(boundaryLayerSubtle);

          L.marker(latLng, {
            pane: 'labelsPane',
            interactive: false,
            icon: L.divIcon({
              className: 'jorong-map-label',
              html: '<span class="jorong-label-text prominent">' + escapeHtml(jName) + '</span>',
              iconSize: [0, 0]
            })
          }).addTo(boundaryLayerProminent);
        }
      });

      // Terapkan styling batas sesuai basemap aktif
      applySubtleBoundaryStyle(currentBasemapId);

      // Jika batas polygon ada, sesuaikan batas default dengan sedikit konteks Danau Singkarak & Ombilin
      var bLayer = L.geoJSON(geojson, {
        filter: function (f) { return f.properties && f.properties.type === 'nagari_boundary'; }
      });
      var bBounds = bLayer.getBounds();
      if (bBounds && bBounds.isValid()) {
        simawangBounds = bBounds.pad(0.08);
        map.fitBounds(simawangBounds, { padding: getFitPadding() });
        syncZoomClass();
      }
    }

    function loadContours(geojson) {
      contourLayer.clearLayers();
      if (!geojson || !Array.isArray(geojson.features)) return;

      geojson.features.forEach(function (feat) {
        if (!feat || !feat.geometry) return;
        var elev = feat.properties && feat.properties.elevation_m;
        var elevNum = Number(elev);
        var isIndex = isFinite(elevNum) && elevNum % 100 === 0;

        L.geoJSON(feat, {
          interactive: false,
          style: {
            color: isIndex ? '#7a4b25' : '#9c6c41',
            weight: isIndex ? 2 : 1.15,
            opacity: isIndex ? 0.85 : 0.65,
            dashArray: isIndex ? null : '4,3'
          }
        }).addTo(contourLayer);

        if (isFinite(elevNum) && Array.isArray(feat.geometry.coordinates) && feat.geometry.coordinates.length > 0) {
          var coords = feat.geometry.coordinates;
          var target = coords[Math.floor(coords.length * 0.45)];
          if (feat.geometry.type === 'MultiLineString' && Array.isArray(coords[0]) && coords[0].length > 0) {
            target = coords[0][Math.floor(coords[0].length * 0.45)];
          }
          if (Array.isArray(target) && target.length >= 2) {
            L.marker([target[1], target[0]], {
              pane: 'labelsPane',
              interactive: false,
              icon: L.divIcon({
                className: 'contour-label-icon',
                html: '<span class="contour-label-text">' + escapeHtml(elevNum) + ' m</span>',
                iconSize: [0, 0]
              })
            }).addTo(contourLayer);
          }
        }
      });
    }

    // ---------- Render Marker UMKM & Landmark Terfilter ----------
    function setMarkerHighlight(id) {
      if (activeRecordId && markerIndex[activeRecordId] && recordIndex[activeRecordId]) {
        var prevRec = recordIndex[activeRecordId];
        var prevIcon = prevRec.kind === 'umkm'
          ? createUmkmIcon(prevRec.props, false)
          : createLandmarkIcon(prevRec.props, false);
        markerIndex[activeRecordId].setIcon(prevIcon);
      }
      activeRecordId = id || null;
      if (activeRecordId && markerIndex[activeRecordId] && recordIndex[activeRecordId]) {
        var nextRec = recordIndex[activeRecordId];
        var nextIcon = nextRec.kind === 'umkm'
          ? createUmkmIcon(nextRec.props, true)
          : createLandmarkIcon(nextRec.props, true);
        markerIndex[activeRecordId].setIcon(nextIcon);
      }
    }

    function renderMarkers(umkmRecords, landmarkRecords, showLandmarks) {
      clusterGroup.clearLayers();
      landmarkLayer.clearLayers();
      markerIndex = {};
      recordIndex = {};

      function getMobileFocusTarget(latLng, targetZoom) {
        var pt = map.project(latLng, targetZoom);
        // Geser pusat peta ke bawah agar pin berada di area atas yang terlihat (antara topbar & bottom sheet)
        var sheetVisibleH = window.innerHeight * 0.5;
        var topbarH = 60;
        var offsetY = Math.round((sheetVisibleH - topbarH) / 2);
        return map.unproject(pt.add([0, offsetY]), targetZoom);
      }

      function handleMarkerTap(rec, marker) {
        setMarkerHighlight(rec.id);
        if (isMobileViewport()) {
          // Di HP gunakan #mobileDetailWrap saja (tanpa Leaflet popup ganda) & geser pin di atas bottom sheet
          map.closePopup();
          var targetZoom = Math.max(map.getZoom(), 15);
          map.flyTo(getMobileFocusTarget(marker.getLatLng(), targetZoom), targetZoom, { duration: 0.45 });
        }
        onSelectRecord(rec, { source: 'map' });
      }

      var umkmMarkers = [];
      umkmRecords.forEach(function (rec) {
        var marker = L.marker([rec.lat, rec.lng], {
          pane: 'umkmPane',
          icon: createUmkmIcon(rec.props, rec.id === activeRecordId),
          title: rec.props.nama_usaha || 'UMKM',
          zIndexOffset: rec.props.tampil_di_a0 === 'Ya' ? 200 : 100
        });
        marker.bindPopup(buildDetailHtml(rec), { maxWidth: 300, autoPanPadding: [24, 60] });
        marker.on('click', function () {
          handleMarkerTap(rec, marker);
        });
        umkmMarkers.push(marker);
        markerIndex[rec.id] = marker;
        recordIndex[rec.id] = rec;
      });
      clusterGroup.addLayers(umkmMarkers);

      if (showLandmarks) {
        landmarkRecords.forEach(function (rec) {
          var marker = L.marker([rec.lat, rec.lng], {
            pane: 'landmarkPane',
            icon: createLandmarkIcon(rec.props, rec.id === activeRecordId),
            title: rec.props.nama_tempat || 'Tempat Penting',
            zIndexOffset: 20
          });
          marker.bindPopup(buildDetailHtml(rec), { maxWidth: 300, autoPanPadding: [24, 60] });
          marker.on('click', function () {
            handleMarkerTap(rec, marker);
          });
          landmarkLayer.addLayer(marker);
          markerIndex[rec.id] = marker;
          recordIndex[rec.id] = rec;
        });
      }
    }

    function focusRecord(record) {
      if (!record) return;
      var marker = markerIndex[record.id];
      var mobile = isMobileViewport();
      setMarkerHighlight(record.id);
      if (mobile) {
        map.closePopup();
      }
      if (!marker) {
        var fallbackTarget = mobile
          ? (function () {
              var pt = map.project([record.lat, record.lng], CFG.map.flyToZoom);
              var offsetY = Math.round(((window.innerHeight * 0.5) - 60) / 2);
              return map.unproject(pt.add([0, offsetY]), CFG.map.flyToZoom);
            })()
          : [record.lat, record.lng];
        map.flyTo(fallbackTarget, CFG.map.flyToZoom, { duration: 0.7 });
        return;
      }

      if (record.kind === 'umkm' && clusterGroup.hasLayer(marker)) {
        clusterGroup.zoomToShowLayer(marker, function () {
          if (mobile) {
            var z = map.getZoom();
            var pt = map.project(marker.getLatLng(), z);
            var offsetY = Math.round(((window.innerHeight * 0.5) - 60) / 2);
            map.panTo(map.unproject(pt.add([0, offsetY]), z), { animate: true });
            map.closePopup();
          } else {
            map.panTo(marker.getLatLng(), { animate: true });
            marker.openPopup();
          }
        });
      } else {
        var targetZ = Math.max(map.getZoom(), CFG.map.flyToZoom);
        if (mobile) {
          var ptL = map.project([record.lat, record.lng], targetZ);
          var offL = Math.round(((window.innerHeight * 0.5) - 60) / 2);
          map.flyTo(map.unproject(ptL.add([0, offL]), targetZ), targetZ, { duration: 0.6 });
          map.closePopup();
        } else {
          map.flyTo([record.lat, record.lng], targetZ, { duration: 0.65 });
          setTimeout(function () {
            marker.openPopup();
          }, 380);
        }
      }
    }

    function flyToJorong(jorongName, recordsInJorong) {
      if (!jorongName) {
        resetView();
        return;
      }
      if (Array.isArray(recordsInJorong) && recordsInJorong.length > 1) {
        var pts = recordsInJorong.map(function (r) { return [r.lat, r.lng]; });
        map.flyToBounds(L.latLngBounds(pts), { padding: [48, 48], maxZoom: 16, duration: 0.7 });
      } else if (Array.isArray(recordsInJorong) && recordsInJorong.length === 1) {
        map.flyTo([recordsInJorong[0].lat, recordsInJorong[0].lng], 16, { duration: 0.7 });
      } else if (jorongCoords[jorongName]) {
        map.flyTo(jorongCoords[jorongName], CFG.map.jorongZoom, { duration: 0.7 });
      }
    }

    function resetView() {
      map.closePopup();
      setMarkerHighlight(null);
      map.flyToBounds(simawangBounds, { padding: getFitPadding(), duration: 0.65 });
    }

    function invalidate() {
      map.invalidateSize();
    }

    return {
      map: map,
      loadBoundary: loadBoundary,
      loadAtlas: loadAtlas,
      loadContours: loadContours,
      renderMarkers: renderMarkers,
      focusRecord: focusRecord,
      flyToJorong: flyToJorong,
      setScope: setScope,
      resetView: resetView,
      setBasemap: setBasemap,
      getBasemapId: function () { return currentBasemapId; },
      getCenterLatLng: function () { var c = map.getCenter(); return { lat: c.lat, lng: c.lng }; },
      invalidate: invalidate,
      clearHighlight: function () { setMarkerHighlight(null); },
      buildDetailHtml: buildDetailHtml
    };
  }

  global.SIMAWANG_MAP = {
    createMapController: createMapController,
    buildDetailHtml: buildDetailHtml,
    escapeHtml: escapeHtml,
    formatCoord: formatCoord,
    getGoogleMapsUrl: getGoogleMapsUrl
  };
})(window);
