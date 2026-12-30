/**
 * Modul Antarmuka Desktop (Sidebar) & Mobile (Topbar + Bottom Sheet Draggable)
 * WebGIS Peta UMKM & Fasilitas Utama Nagari Simawang
 */
(function (global) {
  'use strict';

  var CFG = global.SIMAWANG_CONFIG;
  var esc = global.SIMAWANG_MAP.escapeHtml;

  function renderLocationCard(rec, selectedId) {
    var isUmkm = rec.kind === 'umkm';
    var p = rec.props;
    var meta = isUmkm ? CFG.umkmCategories[p.kategori] : CFG.landmarkGroups[p.kelompok];
    var color = meta ? meta.color : '#475569';
    var softBg = meta ? meta.softBg : '#e2e8f0';
    var iconSvg = meta ? meta.iconSvg : '';
    var name = isUmkm ? p.nama_usaha : p.nama_tempat;
    var desc = isUmkm ? p.produk_utama : p.keterangan_singkat;
    var badgeText = isUmkm ? p.kategori : p.kelompok;
    var isFeatured = isUmkm && p.tampil_di_a0 === 'Ya';
    var isSelected = rec.id === selectedId;

    var distHtml = '';
    if (typeof rec.distanceKm === 'number' && isFinite(rec.distanceKm)) {
      var distTxt = rec.distanceKm < 1
        ? Math.round(rec.distanceKm * 1000) + ' m'
        : rec.distanceKm.toFixed(2).replace('.', ',') + ' km';
      distHtml = '<span class="dist-pill">' + esc(distTxt) + '</span>';
    }

    return (
      '<button type="button" class="location-card' + (isSelected ? ' is-selected' : '') + '" data-record-id="' + esc(rec.id) + '">' +
        '<span class="card-icon ' + (isUmkm ? 'is-umkm' : 'is-landmark') + (isFeatured ? ' is-featured' : '') + '" style="background:' + esc(color) + ';">' +
          iconSvg +
          (isFeatured ? '<span class="card-star-pip" aria-hidden="true">&#9733;</span>' : '') +
        '</span>' +
        '<span class="card-content">' +
          '<span class="card-title-row">' +
            '<span class="card-name">' + esc(name || '-') + '</span>' +
            (isFeatured ? '<span class="badge-featured">&#9733; Unggulan</span>' : '') +
            distHtml +
          '</span>' +
          '<span class="card-meta-row">' +
            '<span class="cat-pill" style="background:' + esc(softBg) + ';color:' + esc(color) + ';">' + esc(badgeText || '-') + '</span>' +
            '<span class="jorong-tag">Jorong ' + esc(p.jorong || '-') + '</span>' +
          '</span>' +
          '<span class="card-desc">' + esc(desc || p.alamat_patokan || '-') + '</span>' +
        '</span>' +
      '</button>'
    );
  }

  function renderListHtml(umkmFiltered, landmarkFiltered, showLandmarks, selectedId) {
    var total = umkmFiltered.length + (showLandmarks ? landmarkFiltered.length : 0);
    if (total === 0) {
      return (
        '<div class="empty-state">' +
          '<strong>Tidak ada lokasi yang cocok</strong>' +
          'Coba ubah kata kunci pencarian atau longgarkan filter jorong/kategori.' +
        '</div>'
      );
    }

    var html = '';
    if (umkmFiltered.length > 0) {
      html += '<div class="list-section-title">UMKM (' + umkmFiltered.length + ')</div>';
      html += '<div class="location-list">';
      umkmFiltered.forEach(function (rec) {
        html += renderLocationCard(rec, selectedId);
      });
      html += '</div>';
    }

    if (showLandmarks && landmarkFiltered.length > 0) {
      html += '<div class="list-section-title" style="margin-top:14px;">Tempat Penting Nagari (' + landmarkFiltered.length + ')</div>';
      html += '<div class="location-list">';
      landmarkFiltered.forEach(function (rec) {
        html += renderLocationCard(rec, selectedId);
      });
      html += '</div>';
    }

    return html;
  }

  function renderStatsHtml(umkmFiltered, landmarkFiltered, showLandmarks) {
    var totalUmkm = umkmFiltered.length;
    var featuredCount = umkmFiltered.filter(function (r) { return r.props.tampil_di_a0 === 'Ya'; }).length;
    var totalLandmark = showLandmarks ? landmarkFiltered.length : 0;

    // Distribusi per Kategori UMKM
    var catCounts = {};
    Object.keys(CFG.umkmCategories).forEach(function (k) { catCounts[k] = 0; });
    umkmFiltered.forEach(function (r) {
      var k = r.props.kategori;
      catCounts[k] = (catCounts[k] || 0) + 1;
    });
    var maxCat = Math.max(1, Math.max.apply(null, Object.keys(catCounts).map(function (k) { return catCounts[k]; })));

    // Distribusi per Jorong (UMKM aktif)
    var jorongCounts = {};
    CFG.jorongs.forEach(function (j) { jorongCounts[j] = 0; });
    umkmFiltered.forEach(function (r) {
      var j = r.props.jorong;
      if (j) jorongCounts[j] = (jorongCounts[j] || 0) + 1;
    });
    var maxJorong = Math.max(1, Math.max.apply(null, Object.keys(jorongCounts).map(function (j) { return jorongCounts[j]; })));

    var catBars = Object.keys(CFG.umkmCategories).map(function (k) {
      var meta = CFG.umkmCategories[k];
      var count = catCounts[k] || 0;
      var pct = Math.round((count / maxCat) * 100);
      return (
        '<div class="bar-row">' +
          '<div class="bar-head">' +
            '<span class="bar-label">' +
              '<span class="bar-swatch" style="background:' + esc(meta.color) + ';"></span>' +
              '<span>' + esc(k) + '</span>' +
            '</span>' +
            '<span class="bar-num">' + count + '</span>' +
          '</div>' +
          '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;background:' + esc(meta.color) + ';"></div></div>' +
        '</div>'
      );
    }).join('');

    var jorongBars = CFG.jorongs.map(function (j) {
      var count = jorongCounts[j] || 0;
      var pct = Math.round((count / maxJorong) * 100);
      return (
        '<div class="bar-row">' +
          '<div class="bar-head">' +
            '<span class="bar-label"><span>' + esc(j) + '</span></span>' +
            '<span class="bar-num">' + count + '</span>' +
          '</div>' +
          '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;background:#1f4e43;"></div></div>' +
        '</div>'
      );
    }).join('');

    var landmarkBars = '';
    if (showLandmarks) {
      var grpCounts = {};
      Object.keys(CFG.landmarkGroups).forEach(function (g) { grpCounts[g] = 0; });
      landmarkFiltered.forEach(function (r) {
        var g = r.props.kelompok;
        grpCounts[g] = (grpCounts[g] || 0) + 1;
      });
      var maxGrp = Math.max(1, Math.max.apply(null, Object.keys(grpCounts).map(function (g) { return grpCounts[g]; })));
      landmarkBars =
        '<div class="stat-group">' +
          '<h4 class="stat-group-title">Tempat Penting per Kelompok</h4>' +
          Object.keys(CFG.landmarkGroups).map(function (g) {
            var meta = CFG.landmarkGroups[g];
            var count = grpCounts[g] || 0;
            var pct = Math.round((count / maxGrp) * 100);
            return (
              '<div class="bar-row">' +
                '<div class="bar-head">' +
                  '<span class="bar-label">' +
                    '<span class="bar-swatch square" style="background:' + esc(meta.color) + ';"></span>' +
                    '<span>' + esc(g) + '</span>' +
                  '</span>' +
                  '<span class="bar-num">' + count + '</span>' +
                '</div>' +
                '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;background:' + esc(meta.color) + ';"></div></div>' +
              '</div>'
            );
          }).join('') +
        '</div>';
    }

    return (
      '<div class="stat-cards">' +
        '<div class="stat-card">' +
          '<div class="stat-value">' + totalUmkm + '</div>' +
          '<div class="stat-label">UMKM Tampil</div>' +
        '</div>' +
        '<div class="stat-card accent">' +
          '<div class="stat-value">' + featuredCount + '</div>' +
          '<div class="stat-label">Unggulan A0</div>' +
        '</div>' +
        '<div class="stat-card">' +
          '<div class="stat-value">' + totalLandmark + '</div>' +
          '<div class="stat-label">Landmark</div>' +
        '</div>' +
      '</div>' +
      '<div class="stat-group">' +
        '<h4 class="stat-group-title">UMKM per Kategori</h4>' +
        catBars +
      '</div>' +
      '<div class="stat-group">' +
        '<h4 class="stat-group-title">UMKM per Jorong</h4>' +
        jorongBars +
      '</div>' +
      landmarkBars +
      '<div class="legend-note">' +
        '<strong>Legenda Simbol:</strong> Lingkaran berwarna = UMKM (cincin &amp; bintang emas = <em>UMKM Unggulan / Peta A0</em>). Kotak membulat netral = Tempat Penting Nagari. Seluruh angka mengikuti filter aktif.' +
      '</div>'
    );
  }

  function renderProfileHtml(activeJorong) {
    var prof = CFG.nagariProfile || {};
    var metricsHtml = (prof.metrics || []).map(function (m) {
      return (
        '<div class="profile-metric' + (m.accent ? ' accent' : '') + '">' +
          '<div class="profile-metric-val">' + esc(m.value || '-') + '</div>' +
          '<div class="profile-metric-lbl">' + esc(m.label || '') + '</div>' +
          (m.sub ? '<div class="profile-metric-sub">' + esc(m.sub) + '</div>' : '') +
        '</div>'
      );
    }).join('');

    var boundariesHtml = (prof.boundaries || []).map(function (b) {
      return (
        '<div class="profile-bound-item">' +
          '<span class="profile-bound-dir">' + esc(b.direction || '') + '</span>' +
          '<span class="profile-bound-val">' + esc(b.value || '-') + '</span>' +
        '</div>'
      );
    }).join('');

    var jorongChipsHtml = (CFG.jorongs || []).map(function (j) {
      var isAct = activeJorong === j;
      return (
        '<button type="button" class="profile-jorong-chip' + (isAct ? ' is-active' : '') + '" data-profile-jorong="' + esc(j) + '" title="Klik untuk memfilter dan memfokuskan peta ke Jorong ' + esc(j) + '">' +
          esc(j) +
        '</button>'
      );
    }).join('');

    var sectionsHtml = (prof.sections || []).map(function (sec) {
      var itemsHtml = (sec.items || []).map(function (it) {
        return (
          '<li class="profile-item">' +
            '<strong>' + esc(it.heading || '') + '</strong>' +
            '<span>' + esc(it.text || '') + '</span>' +
          '</li>'
        );
      }).join('');
      return (
        '<div class="profile-card">' +
          '<h4 class="stat-group-title">' + esc(sec.title || '') + '</h4>' +
          '<ul class="profile-item-list">' + itemsHtml + '</ul>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="profile-wrap">' +
        '<div class="profile-hero">' +
          '<div class="profile-hero-badge">Profil Wilayah</div>' +
          '<h3 class="profile-hero-title">' + esc(prof.name || 'Nagari Simawang') + '</h3>' +
          '<p class="profile-hero-loc">' + esc(prof.adminLocation || '') + '</p>' +
          '<p class="profile-hero-desc">' + esc(prof.summary || '') + '</p>' +
        '</div>' +
        '<div class="profile-metrics-grid">' + metricsHtml + '</div>' +
        '<div class="profile-card">' +
          '<h4 class="stat-group-title">Batas Wilayah</h4>' +
          '<div class="profile-bounds-grid">' + boundariesHtml + '</div>' +
        '</div>' +
        '<div class="profile-card">' +
          '<h4 class="stat-group-title">8 Jorong Nagari Simawang</h4>' +
          '<p class="profile-jorong-hint">Klik jorong untuk fokus di peta</p>' +
          '<div class="profile-jorong-chips">' + jorongChipsHtml + '</div>' +
        '</div>' +
        sectionsHtml +
        '<div class="profile-source-note">' +
          '<strong>Catatan Sumber:</strong> ' + esc(prof.sourceNote || '') +
        '</div>' +
      '</div>'
    );
  }

  function populateSelectOptions(selectEl, defaultLabel, items) {
    if (!selectEl) return;
    var html = '<option value="">' + esc(defaultLabel) + '</option>';
    items.forEach(function (item) {
      html += '<option value="' + esc(item) + '">' + esc(item) + '</option>';
    });
    selectEl.innerHTML = html;
  }

  function createUiController(handlers) {
    // Referensi elemen Desktop
    var appShell = document.getElementById('appShell');
    var collapseBtn = document.getElementById('sidebarCollapseBtn');
    var searchDesktop = document.getElementById('searchInput');
    var clearSearchDesktop = document.getElementById('searchClearBtn');
    var jorongDesktop = document.getElementById('filterJorong');
    var categoryDesktop = document.getElementById('filterKategori');
    var featuredDesktop = document.getElementById('toggleFeatured');
    var landmarksDesktop = document.getElementById('toggleLandmarks');
    var resetFilterDesktop = document.getElementById('resetFiltersBtn');
    var resultSummaryDesktop = document.getElementById('resultSummary');
    var tabListBtn = document.getElementById('tabListBtn');
    var tabStatsBtn = document.getElementById('tabStatsBtn');
    var tabProfileBtn = document.getElementById('tabProfileBtn');
    var tabListCount = document.getElementById('tabListCount');
    var sidebarBody = document.getElementById('sidebarBody');

    // Referensi elemen Mobile
    var searchMobile = document.getElementById('mobileSearchInput');
    var mobileFilterBtn = document.getElementById('mobileFilterBtn');
    var mobileFilterBadge = document.getElementById('mobileFilterBadge');
    var mobileSheet = document.getElementById('mobileSheet');
    var sheetHandle = document.getElementById('sheetHandle');
    var sheetPeekTitle = document.getElementById('sheetPeekTitle');
    var sheetPeekSub = document.getElementById('sheetPeekSub');
    var sheetTogglePill = document.getElementById('sheetTogglePill');
    var sheetTabList = document.getElementById('sheetTabList');
    var sheetTabStats = document.getElementById('sheetTabStats');
    var sheetTabProfile = document.getElementById('sheetTabProfile');
    var sheetTabFilter = document.getElementById('sheetTabFilter');
    var sheetBody = document.getElementById('sheetBody');
    var sheetListCount = document.getElementById('sheetListCount');
    var mobileFilterPanel = document.getElementById('mobileFilterPanel');
    var jorongMobile = document.getElementById('mobileFilterJorong');
    var categoryMobile = document.getElementById('mobileFilterKategori');
    var featuredMobile = document.getElementById('mobileToggleFeatured');
    var landmarksMobile = document.getElementById('mobileToggleLandmarks');
    var resetFilterMobile = document.getElementById('mobileResetFiltersBtn');
    var mobileDetailWrap = document.getElementById('mobileDetailWrap');
    var mobileDetailContent = document.getElementById('mobileDetailContent');
    var mobileDetailClose = document.getElementById('mobileDetailClose');

    var previewBanner = document.getElementById('previewBanner');
    var loadingOverlay = document.getElementById('mapLoading');

    // Atlas Scope & Nearest GPS Controls
    var scopeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-scope]'));
    var nearestBtnDesktop = document.getElementById('nearestSortBtn');
    var nearestBtnMobile = document.getElementById('mobileNearestSortBtn');
    var nearestHint = document.getElementById('nearestHint');
    var atlasLegendToggle = document.getElementById('atlasLegendToggle');
    var atlasLegendBody = document.getElementById('atlasLegendBody');

    function setScopeActive(scope) {
      scopeButtons.forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-scope') === scope);
      });
    }

    scopeButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextScope = btn.getAttribute('data-scope');
        setScopeActive(nextScope);
        if (handlers.onScopeChange) handlers.onScopeChange(nextScope);
      });
    });

    function setNearestActive(active, hintText) {
      if (nearestBtnDesktop) nearestBtnDesktop.classList.toggle('active', Boolean(active));
      if (nearestBtnMobile) nearestBtnMobile.classList.toggle('active', Boolean(active));
      if (nearestHint && hintText) nearestHint.textContent = hintText;
    }

    function onNearestClick() {
      if (handlers.onToggleNearest) handlers.onToggleNearest();
    }
    if (nearestBtnDesktop) nearestBtnDesktop.addEventListener('click', onNearestClick);
    if (nearestBtnMobile) nearestBtnMobile.addEventListener('click', onNearestClick);

    if (atlasLegendToggle && atlasLegendBody) {
      atlasLegendToggle.addEventListener('click', function () {
        var collapsed = atlasLegendBody.classList.toggle('hidden');
        atlasLegendToggle.textContent = collapsed ? '+' : '\u2212';
        atlasLegendToggle.setAttribute('aria-expanded', String(!collapsed));
      });
    }

    var categories = Object.keys(CFG.umkmCategories);
    populateSelectOptions(jorongDesktop, 'Semua Jorong (8)', CFG.jorongs);
    populateSelectOptions(categoryDesktop, 'Semua Kategori (6)', categories);
    populateSelectOptions(jorongMobile, 'Semua Jorong (8)', CFG.jorongs);
    populateSelectOptions(categoryMobile, 'Semua Kategori (6)', categories);

    var desktopTab = 'list';
    var mobileTab = 'list';
    var sheetState = 'peek'; // 'peek' | 'half' | 'full'

    function setSheetState(nextState) {
      sheetState = nextState;
      mobileSheet.classList.remove('state-peek', 'state-half', 'state-full');
      mobileSheet.classList.add('state-' + nextState);
      if (sheetTogglePill) {
        sheetTogglePill.textContent = nextState === 'peek' ? 'Buka' : nextState === 'half' ? 'Penuh' : 'Tutup';
      }
    }

    function setDesktopTab(tab) {
      desktopTab = tab;
      tabListBtn.classList.toggle('active', tab === 'list');
      tabListBtn.setAttribute('aria-selected', String(tab === 'list'));
      tabStatsBtn.classList.toggle('active', tab === 'stats');
      tabStatsBtn.setAttribute('aria-selected', String(tab === 'stats'));
      if (tabProfileBtn) {
        tabProfileBtn.classList.toggle('active', tab === 'profile');
        tabProfileBtn.setAttribute('aria-selected', String(tab === 'profile'));
      }
      if (sidebarBody) sidebarBody.scrollTop = 0;
      handlers.onRerender();
    }

    function setMobileTab(tab) {
      mobileTab = tab;
      sheetTabList.classList.toggle('active', tab === 'list');
      sheetTabList.setAttribute('aria-selected', String(tab === 'list'));
      sheetTabStats.classList.toggle('active', tab === 'stats');
      sheetTabStats.setAttribute('aria-selected', String(tab === 'stats'));
      if (sheetTabProfile) {
        sheetTabProfile.classList.toggle('active', tab === 'profile');
        sheetTabProfile.setAttribute('aria-selected', String(tab === 'profile'));
      }
      sheetTabFilter.classList.toggle('active', tab === 'filter');
      sheetTabFilter.setAttribute('aria-selected', String(tab === 'filter'));
      mobileFilterPanel.classList.toggle('hidden', tab !== 'filter');
      if (sheetBody) sheetBody.scrollTop = 0;
      handlers.onRerender();
    }

    // ---------- Event Sidebar Collapse ----------
    if (collapseBtn) {
      collapseBtn.addEventListener('click', function () {
        var collapsed = appShell.classList.toggle('sidebar-collapsed');
        collapseBtn.setAttribute('aria-expanded', String(!collapsed));
        collapseBtn.title = collapsed ? 'Tampilkan panel samping' : 'Sembunyikan panel samping';
        setTimeout(function () {
          handlers.onResize();
        }, 300);
      });
    }

    // ---------- Sinkronisasi Input Pencarian & Filter ----------
    function syncSearchValue(val) {
      if (searchDesktop && searchDesktop.value !== val) searchDesktop.value = val;
      if (searchMobile && searchMobile.value !== val) searchMobile.value = val;
      if (clearSearchDesktop) clearSearchDesktop.classList.toggle('hidden', !val);
    }

    if (searchDesktop) {
      searchDesktop.addEventListener('input', function () {
        syncSearchValue(searchDesktop.value);
        handlers.onFilterChange({ search: searchDesktop.value });
      });
    }
    if (clearSearchDesktop) {
      clearSearchDesktop.addEventListener('click', function () {
        syncSearchValue('');
        handlers.onFilterChange({ search: '' });
      });
    }
    if (searchMobile) {
      searchMobile.addEventListener('input', function () {
        syncSearchValue(searchMobile.value);
        handlers.onFilterChange({ search: searchMobile.value });
      });
    }

    function bindSelectPair(deskEl, mobEl, key, extra) {
      if (deskEl) {
        deskEl.addEventListener('change', function () {
          if (mobEl) mobEl.value = deskEl.value;
          handlers.onFilterChange(key === 'jorong' ? { jorong: deskEl.value } : { kategori: deskEl.value }, extra);
        });
      }
      if (mobEl) {
        mobEl.addEventListener('change', function () {
          if (deskEl) deskEl.value = mobEl.value;
          handlers.onFilterChange(key === 'jorong' ? { jorong: mobEl.value } : { kategori: mobEl.value }, extra);
        });
      }
    }
    bindSelectPair(jorongDesktop, jorongMobile, 'jorong', { flyToJorong: true });
    bindSelectPair(categoryDesktop, categoryMobile, 'kategori');

    function bindCheckPair(deskEl, mobEl, key) {
      if (deskEl) {
        deskEl.addEventListener('change', function () {
          if (mobEl) mobEl.checked = deskEl.checked;
          var patch = {};
          patch[key] = deskEl.checked;
          handlers.onFilterChange(patch);
        });
      }
      if (mobEl) {
        mobEl.addEventListener('change', function () {
          if (deskEl) deskEl.checked = mobEl.checked;
          var patch = {};
          patch[key] = mobEl.checked;
          handlers.onFilterChange(patch);
        });
      }
    }
    bindCheckPair(featuredDesktop, featuredMobile, 'onlyFeatured');
    bindCheckPair(landmarksDesktop, landmarksMobile, 'showLandmarks');

    function handleReset() {
      syncSearchValue('');
      if (jorongDesktop) jorongDesktop.value = '';
      if (jorongMobile) jorongMobile.value = '';
      if (categoryDesktop) categoryDesktop.value = '';
      if (categoryMobile) categoryMobile.value = '';
      if (featuredDesktop) featuredDesktop.checked = false;
      if (featuredMobile) featuredMobile.checked = false;
      if (landmarksDesktop) landmarksDesktop.checked = true;
      if (landmarksMobile) landmarksMobile.checked = true;
      handlers.onResetFilters();
    }
    if (resetFilterDesktop) resetFilterDesktop.addEventListener('click', handleReset);
    if (resetFilterMobile) resetFilterMobile.addEventListener('click', handleReset);

    // Tabs
    tabListBtn.addEventListener('click', function () { setDesktopTab('list'); });
    tabStatsBtn.addEventListener('click', function () { setDesktopTab('stats'); });
    if (tabProfileBtn) {
      tabProfileBtn.addEventListener('click', function () { setDesktopTab('profile'); });
    }
    sheetTabList.addEventListener('click', function () {
      setMobileTab('list');
      if (sheetState === 'peek') setSheetState('half');
    });
    sheetTabStats.addEventListener('click', function () {
      setMobileTab('stats');
      if (sheetState === 'peek') setSheetState('half');
    });
    if (sheetTabProfile) {
      sheetTabProfile.addEventListener('click', function () {
        setMobileTab('profile');
        if (sheetState === 'peek') setSheetState('half');
      });
    }
    sheetTabFilter.addEventListener('click', function () {
      setMobileTab('filter');
      if (sheetState === 'peek') setSheetState('half');
    });

    if (mobileFilterBtn) {
      mobileFilterBtn.addEventListener('click', function () {
        setMobileTab('filter');
        setSheetState(sheetState === 'peek' ? 'half' : sheetState);
      });
    }

    if (sheetTogglePill) {
      sheetTogglePill.addEventListener('click', function (e) {
        e.stopPropagation();
        if (sheetState === 'peek') setSheetState('half');
        else if (sheetState === 'half') setSheetState('full');
        else setSheetState('peek');
      });
    }

    if (mobileDetailClose) {
      mobileDetailClose.addEventListener('click', function () {
        mobileDetailWrap.classList.add('hidden');
        handlers.onClearSelection();
      });
    }

    // ---------- Drag Gesture untuk Mobile Bottom Sheet ----------
    if (sheetHandle) {
      var dragStartY = 0;
      var dragStartHeight = 0;
      var isDragging = false;

      sheetHandle.addEventListener('pointerdown', function (e) {
        if (e.target.closest('button')) return;
        isDragging = true;
        dragStartY = e.clientY;
        dragStartHeight = mobileSheet.getBoundingClientRect().height;
        mobileSheet.classList.add('is-dragging');
        if (sheetHandle.setPointerCapture) {
          sheetHandle.setPointerCapture(e.pointerId);
        }
      });

      sheetHandle.addEventListener('pointermove', function (e) {
        if (!isDragging) return;
        var delta = dragStartY - e.clientY;
        var nextH = Math.max(78, Math.min(window.innerHeight - 90, dragStartHeight + delta));
        mobileSheet.style.height = nextH + 'px';
      });

      function endDrag() {
        if (!isDragging) return;
        isDragging = false;
        mobileSheet.classList.remove('is-dragging');
        var curH = mobileSheet.getBoundingClientRect().height;
        var ratio = curH / window.innerHeight;
        mobileSheet.style.height = '';
        if (ratio < 0.25) setSheetState('peek');
        else if (ratio < 0.68) setSheetState('half');
        else setSheetState('full');
      }

      sheetHandle.addEventListener('pointerup', endDrag);
      sheetHandle.addEventListener('pointercancel', endDrag);
    }

    // Delegasi klik kartu lokasi & chip jorong di Profil Nagari (Desktop & Mobile)
    function bindListClick(container, isMobile) {
      if (!container) return;
      container.addEventListener('click', function (e) {
        var jorongBtn = e.target.closest('[data-profile-jorong]');
        if (jorongBtn) {
          var jName = jorongBtn.getAttribute('data-profile-jorong') || '';
          if (jorongDesktop) jorongDesktop.value = jName;
          if (jorongMobile) jorongMobile.value = jName;
          handlers.onFilterChange({ jorong: jName }, { flyToJorong: true });
          if (isMobile) {
            setMobileTab('list');
            setSheetState('peek');
          } else {
            setDesktopTab('list');
          }
          return;
        }
        var card = e.target.closest('[data-record-id]');
        if (!card) return;
        var id = card.getAttribute('data-record-id');
        if (isMobile) {
          setSheetState('peek');
        }
        handlers.onClickRecord(id);
      });
    }
    bindListClick(sidebarBody, false);
    bindListClick(sheetBody, true);

    // ---------- Fungsi Update Tampilan ----------
    function setPreviewBannerVisible(visible) {
      if (!previewBanner) return;
      previewBanner.classList.toggle('hidden', !visible);
      document.body.classList.toggle('has-preview-banner', Boolean(visible));
      handlers.onResize();
    }

    function setLoading(visible, message) {
      if (!loadingOverlay) return;
      loadingOverlay.classList.toggle('hidden', !visible);
      var msgEl = loadingOverlay.querySelector('span');
      if (msgEl && message) msgEl.textContent = message;
    }

    function countActiveFilters(filters) {
      var n = 0;
      if (filters.jorong) n += 1;
      if (filters.kategori) n += 1;
      if (filters.onlyFeatured) n += 1;
      if (!filters.showLandmarks) n += 1;
      return n;
    }

    function render(state, umkmFiltered, landmarkFiltered) {
      var totalShown = umkmFiltered.length + (state.filters.showLandmarks ? landmarkFiltered.length : 0);
      var activeFilterCount = countActiveFilters(state.filters);

      if (tabListCount) tabListCount.textContent = String(totalShown);
      if (sheetListCount) sheetListCount.textContent = String(totalShown);

      if (resultSummaryDesktop) {
        resultSummaryDesktop.textContent =
          'Menampilkan ' + umkmFiltered.length + ' UMKM' +
          (state.filters.showLandmarks ? ' & ' + landmarkFiltered.length + ' tempat penting' : '');
      }

      if (sheetPeekTitle) {
        sheetPeekTitle.textContent = umkmFiltered.length + ' UMKM · ' +
          (state.filters.showLandmarks ? landmarkFiltered.length + ' Landmark' : 'Landmark nonaktif');
      }
      if (sheetPeekSub) {
        sheetPeekSub.textContent = state.filters.jorong
          ? 'Filter: Jorong ' + state.filters.jorong
          : 'Geser ke atas untuk daftar, statistik & profil';
      }

      if (mobileFilterBadge) {
        mobileFilterBadge.textContent = String(activeFilterCount);
        mobileFilterBadge.classList.toggle('hidden', activeFilterCount === 0);
      }

      // Render Desktop content
      if (sidebarBody) {
        if (desktopTab === 'list') {
          sidebarBody.innerHTML = renderListHtml(umkmFiltered, landmarkFiltered, state.filters.showLandmarks, state.selectedId);
        } else if (desktopTab === 'stats') {
          sidebarBody.innerHTML = renderStatsHtml(umkmFiltered, landmarkFiltered, state.filters.showLandmarks);
        } else {
          sidebarBody.innerHTML = renderProfileHtml(state.filters.jorong);
        }
      }

      // Render Mobile sheet content
      if (sheetBody) {
        var sheetDynamic = document.getElementById('sheetDynamicContent');
        if (sheetDynamic) {
          if (mobileTab === 'list') {
            sheetDynamic.innerHTML = renderListHtml(umkmFiltered, landmarkFiltered, state.filters.showLandmarks, state.selectedId);
          } else if (mobileTab === 'stats') {
            sheetDynamic.innerHTML = renderStatsHtml(umkmFiltered, landmarkFiltered, state.filters.showLandmarks);
          } else if (mobileTab === 'profile') {
            sheetDynamic.innerHTML = renderProfileHtml(state.filters.jorong);
          } else {
            sheetDynamic.innerHTML = '';
          }
        }
      }
    }

    function showMobileDetail(record) {
      if (window.innerWidth >= CFG.app.desktopBreakpoint || !mobileDetailWrap || !mobileDetailContent) {
        return;
      }
      if (!record) {
        mobileDetailWrap.classList.add('hidden');
        return;
      }
      mobileDetailContent.innerHTML = global.SIMAWANG_MAP.buildDetailHtml(record);
      mobileDetailWrap.classList.remove('hidden');
      setMobileTab('list');
      setSheetState('half');
    }

    return {
      render: render,
      setPreviewBannerVisible: setPreviewBannerVisible,
      setLoading: setLoading,
      showMobileDetail: showMobileDetail,
      setScopeActive: setScopeActive,
      setNearestActive: setNearestActive
    };
  }

  global.SIMAWANG_UI = {
    createUiController: createUiController
  };
})(window);
