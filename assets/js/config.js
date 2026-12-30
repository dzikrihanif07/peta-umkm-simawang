/**
 * Konfigurasi Utama WebGIS Peta UMKM & Fasilitas Utama Nagari Simawang
 * Kecamatan Rambatan, Kabupaten Tanah Datar, Sumatera Barat
 *
 * CATATAN PENTING:
 * Palet warna hex dan bentuk simbol di bawah ini menjadi acuan tunggal (100% sinkron)
 * dengan panduan kartografi Peta Cetak A0 di ArcGIS Pro (docs/panduan-arcgis-pro-a0.md).
 */
(function (global) {
  'use strict';

  var CONFIG = {
    app: {
      eyebrow: 'ATLAS TANAH DATAR',
      title: 'Nagari Simawang',
      subtitle: 'Kec. Rambatan · Tanah Datar · Sumatera Barat',
      mobileQuery: '(max-width: 1023px)',
      desktopBreakpoint: 1024
    },

    // Pusat & batas default Nagari Simawang (WGS 84, selaras batas Google Earth)
    map: {
      center: [-0.573, 100.576],
      zoom: 13,
      minZoom: 11,
      maxZoom: 19,
      // Kotak batas navigasi mencakup penuh batas Simawang + konteks Danau Singkarak & Batang Ombilin
      bounds: [
        [-0.618, 100.520],
        [-0.528, 100.618]
      ],
      fitBoundsPadding: [32, 32],
      flyToZoom: 17,
      jorongZoom: 15
    },

    // Path relatif (aman untuk GitHub Pages subpath, Cloudflare Pages, maupun server lokal)
    dataPaths: {
      umkm: 'data/geojson/umkm.geojson',
      landmarks: 'data/geojson/landmarks.geojson',
      boundary: 'data/geojson/simawang-boundary.geojson',
      contours: 'data/geojson/simawang-contours.geojson',
      atlas: 'data/geojson/rambatan-atlas.geojson'
    },

    // Daftar baku 8 Jorong di Nagari Simawang
    jorongs: [
      'Ombilin',
      'Pincuran Gadang',
      'Batulimbak',
      'Padang Data',
      'Koto Gadang',
      'Baduih',
      'Darek',
      'Piliang Bendang'
    ],

    // 6 Kategori Baku UMKM — Bobot visual UTAMA (lingkaran 32px, warna kontras tinggi)
    // Ramah buta warna + double-coded dengan ikon SVG inline distinct
    umkmCategories: {
      'Kuliner & Rumah Makan': {
        key: 'kuliner',
        label: 'Kuliner & Rumah Makan',
        shortLabel: 'Kuliner',
        color: '#C2410C',       // Terracotta / Oranye Bata
        softBg: '#FFEDD5',
        borderColor: '#FFFFFF',
        shape: 'circle',
        size: 32,
        iconSvg:
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M7 3v7a2 2 0 0 0 4 0V3"/>' +
          '<path d="M9 10v11"/>' +
          '<path d="M16 3c1.8 0 2.5 2.4 2.5 5.2 0 2-.9 3.3-2.5 3.6V21"/>' +
          '</svg>'
      },
      'Olahan Perikanan & Tani': {
        key: 'perikanan-tani',
        label: 'Olahan Perikanan & Tani',
        shortLabel: 'Perikanan & Tani',
        color: '#0E7490',       // Biru Toska Danau
        softBg: '#CFFAFE',
        borderColor: '#FFFFFF',
        shape: 'circle',
        size: 32,
        iconSvg:
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M4 12s3-5 8-5 7 3.5 8 5c-1 1.5-3 5-8 5s-8-5-8-5z"/>' +
          '<path d="M4 12l-2-3v6l2-3z"/>' +
          '<circle cx="15.5" cy="11.2" r="0.8" fill="currentColor" stroke="none"/>' +
          '</svg>'
      },
      'Toko & Oleh-Oleh': {
        key: 'toko-oleholeh',
        label: 'Toko & Oleh-Oleh',
        shortLabel: 'Toko & Oleh-Oleh',
        color: '#1D4ED8',       // Biru Kobalt
        softBg: '#DBEAFE',
        borderColor: '#FFFFFF',
        shape: 'circle',
        size: 32,
        iconSvg:
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M6 8h12l-1 12H7L6 8z"/>' +
          '<path d="M9 8V6a3 3 0 0 1 6 0v2"/>' +
          '</svg>'
      },
      'Kerajinan & Produksi': {
        key: 'kerajinan',
        label: 'Kerajinan & Produksi',
        shortLabel: 'Kerajinan',
        color: '#7E22CE',       // Ungu Tenun / Kerajinan
        softBg: '#F3E8FF',
        borderColor: '#FFFFFF',
        shape: 'circle',
        size: 32,
        iconSvg:
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<polygon points="12 3 19 9.5 12 21 5 9.5 12 3"/>' +
          '<line x1="5" y1="9.5" x2="19" y2="9.5"/>' +
          '</svg>'
      },
      'Penginapan & Wisata': {
        key: 'wisata',
        label: 'Penginapan & Wisata',
        shortLabel: 'Wisata',
        color: '#047857',       // Hijau Zamrud
        softBg: '#D1FAE5',
        borderColor: '#FFFFFF',
        shape: 'circle',
        size: 32,
        iconSvg:
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M3 18l6-9 4 5 3-4 5 8H3z"/>' +
          '<circle cx="17.5" cy="6.5" r="2"/>' +
          '</svg>'
      },
      'Jasa & Lainnya': {
        key: 'jasa',
        label: 'Jasa & Lainnya',
        shortLabel: 'Jasa & Lainnya',
        color: '#BE185D',       // Magenta Tua
        softBg: '#FCE7F3',
        borderColor: '#FFFFFF',
        shape: 'circle',
        size: 32,
        iconSvg:
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-2.5-2.5 1.8-2.8z"/>' +
          '</svg>'
      }
    },

    // Penanda emas untuk UMKM Unggulan (tampil_di_a0 === 'Ya')
    featuredBadge: {
      ringColor: '#F59E0B',
      label: 'UMKM Unggulan',
      a0Label: 'Tampil di Peta A0'
    },

    // 5 Kelompok Tempat Penting Nagari — Bobot visual SEKUNDER (kotak membulat 24px = 75% UMKM, warna tenang)
    landmarkGroups: {
      'Pemerintahan': {
        key: 'pemerintahan',
        label: 'Pemerintahan',
        color: '#334155',       // Slate Tua
        softBg: '#E2E8F0',
        borderColor: '#FFFFFF',
        shape: 'rounded-square',
        size: 24,
        iconSvg:
          '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M3 10l9-6 9 6"/>' +
          '<path d="M5 10v9M9 10v9M15 10v9M19 10v9"/>' +
          '<line x1="3" y1="19" x2="21" y2="19"/>' +
          '</svg>'
      },
      'Ibadah': {
        key: 'ibadah',
        label: 'Ibadah',
        color: '#4A5D4E',       // Hijau Abu Tenang (Sage Slate)
        softBg: '#E4EBE5',
        borderColor: '#FFFFFF',
        shape: 'rounded-square',
        size: 24,
        iconSvg:
          '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M12 4c-3 2-5 4.5-5 7v8h10v-8c0-2.5-2-5-5-7z"/>' +
          '<path d="M10 19v-3a2 2 0 0 1 4 0v3"/>' +
          '<line x1="12" y1="2" x2="12" y2="4"/>' +
          '</svg>'
      },
      'Ekonomi': {
        key: 'ekonomi',
        label: 'Ekonomi',
        color: '#5C5346',       // Cokelat Abu Tenang (Warm Taupe)
        softBg: '#EAE6DF',
        borderColor: '#FFFFFF',
        shape: 'rounded-square',
        size: 24,
        iconSvg:
          '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M4 9l1.5-5h13L20 9"/>' +
          '<path d="M4 9a2.5 2.5 0 0 0 4 0 2.5 2.5 0 0 0 4 0 2.5 2.5 0 0 0 4 0 2.5 2.5 0 0 0 4 0"/>' +
          '<path d="M5 12v7h14v-7"/>' +
          '</svg>'
      },
      'Sejarah & Budaya': {
        key: 'sejarah-budaya',
        label: 'Sejarah & Budaya',
        color: '#6D4C41',       // Cokelat Tanah Tua (Muted Umber)
        softBg: '#EFEBE9',
        borderColor: '#FFFFFF',
        shape: 'rounded-square',
        size: 24,
        iconSvg:
          '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M9 19l1-12 2-3 2 3 1 12"/>' +
          '<line x1="6" y1="19" x2="18" y2="19"/>' +
          '</svg>'
      },
      'Layanan Dasar': {
        key: 'layanan-dasar',
        label: 'Layanan Dasar',
        color: '#475569',       // Biru Abu Tenang (Muted Steel)
        softBg: '#E2E8F0',
        borderColor: '#FFFFFF',
        shape: 'rounded-square',
        size: 24,
        iconSvg:
          '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<line x1="12" y1="5" x2="12" y2="19"/>' +
          '<line x1="5" y1="12" x2="19" y2="12"/>' +
          '</svg>'
      }
    },

    // Definisi 6 mode tampilan peta (PRD Bagian 7.2)
    basemaps: [
      {
        id: 'jalan',
        label: 'Jalan',
        desc: 'Jaringan jalan & lokasi rinci',
        provider: 'OpenStreetMap.Mapnik',
        swatch: 'linear-gradient(135deg, #efe9d8 0%, #c8e0b0 45%, #a8c9e8 100%)'
      },
      {
        id: 'satelit',
        label: 'Satelit',
        desc: 'Citra foto udara & danau',
        provider: 'Esri.WorldImagery',
        swatch: 'linear-gradient(135deg, #1f3b2c 0%, #3d5a3b 50%, #1d4259 100%)'
      },
      {
        id: 'topografi',
        label: 'Topografi',
        desc: 'Relief bukit & elevasi umum',
        provider: 'Esri.WorldTopoMap',
        swatch: 'linear-gradient(135deg, #e7ead9 0%, #d4dcc2 50%, #b5d2df 100%)'
      },
      {
        id: 'minimalis',
        label: 'Minimalis',
        desc: 'Latar bersih, titik menonjol',
        provider: 'Esri.WorldGrayCanvas',
        swatch: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 55%, #d1d5db 100%)'
      },
      {
        id: 'lokal',
        label: 'Lokal',
        desc: 'Kanvas tematik Nagari Simawang',
        provider: null,
        swatch: 'linear-gradient(135deg, #f6f4ee 0%, #e9e2d0 55%, #b9d9e8 100%)'
      },
      {
        id: 'kontur',
        label: 'Kontur',
        desc: 'Garis kontur 250–600 mdpl',
        provider: 'OpenTopoMap',
        showContours: true,
        swatch: 'linear-gradient(135deg, #efe4c8 0%, #cbb486 48%, #8ea874 100%)'
      }
    ],

    // Profil Nagari Simawang (dirangkum dari sumber publik internet; perbarui sesuai data resmi Kantor Wali Nagari di Fase 2 KKN)
    nagariProfile: {
      name: 'Nagari Simawang',
      adminLocation: 'Kecamatan Rambatan, Kabupaten Tanah Datar, Provinsi Sumatera Barat',
      summary:
        'Nagari Simawang terletak di tepian timur Danau Singkarak dan dilintasi aliran Batang Ombilin (±19 km dari ibu kota kecamatan, ±28 km dari Batusangkar). Wilayahnya memadukan kawasan pesisir danau, jalur lintas Padang Panjang–Solok, serta perbukitan adat di Luhak Nan Tuo.',
      metrics: [
        {
          label: 'Penduduk',
          value: '~9.312 jiwa',
          sub: '4.751 L / 4.561 P (Dukcapil Kemendagri)',
          accent: false
        },
        {
          label: 'Luas Wilayah',
          value: '±40,22 – 54 km²',
          sub: 'Versi referensi resmi; peta mengikuti Google Earth',
          accent: false
        },
        {
          label: 'Ketinggian',
          value: '250 – 650 mdpl',
          sub: 'Suhu rata-rata 27–30°C',
          accent: true
        },
        {
          label: 'Wilayah',
          value: '8 Jorong',
          sub: 'Klik chip di bawah untuk fokus peta',
          accent: false
        }
      ],
      boundaries: [
        { direction: 'Utara', value: 'Nagari Balimbing' },
        { direction: 'Selatan', value: 'Nagari Kacang (Kab. Solok)' },
        { direction: 'Barat', value: 'Nagari III Koto & Danau Singkarak' },
        { direction: 'Timur', value: 'Nagari Bukit Kandung (Kab. Solok)' }
      ],
      sections: [
        {
          title: 'Sejarah, Adat & Event',
          items: [
            {
              heading: 'Adat Koto Piliang (Luhak Nan Tuo)',
              text: 'Nagari tua beradat kelarasan Koto Piliang yang dikenal dalam Langgam Nan Tujuah: "Simawang Bukik Kanduang Perdamaian Koto Piliang".'
            },
            {
              heading: 'Kesenian Tradisional',
              text: 'Warisan seni hidup seperti Randai dan Tari Piring terus dilestarikan dalam kegiatan adat dan kemasyarakatan.'
            },
            {
              heading: 'Pesona Pongek Simawang',
              text: 'Festival tahunan Satu Nagari Satu Event yang menampilkan tradisi Pawai 1000 Pongek Simawang.'
            }
          ]
        },
        {
          title: 'Potensi Ekonomi & Kuliner',
          items: [
            {
              heading: 'Pangek Sasau (Pangek Simawang)',
              text: 'Kuliner khas ikan sasau Danau Singkarak yang dimasak tanpa santan dengan rempah pilihan, asam kandis, dan asam camin-camin.'
            },
            {
              heading: 'Olahan Ikan & Pertanian',
              text: 'Olahan Ikan Bilih Ombilin, perikanan darat (mujair, nila), serta komoditas pertanian dan perkebunan warga.'
            },
            {
              heading: 'Pasar Ombilin',
              text: 'Pusat perniagaan utama dan sentra oleh-oleh di koridor Jl. Padang Panjang–Solok tepi Danau Singkarak.'
            }
          ]
        },
        {
          title: 'Cagar Budaya & Wisata',
          items: [
            {
              heading: 'Situs Megalit / Menhir Simawang',
              text: 'Cagar Budaya Nasional (Permenbudpar No. PM.05/PW.007/MKP/2010).'
            },
            {
              heading: 'Masjid Raya Simawang (Masjid Jami’)',
              text: 'Masjid bersejarah yang berdiri sejak tahun 1910.'
            },
            {
              heading: 'Jejak Sejarah & Alam',
              text: 'Prasasti Ombilin, Makam Siti Jamilah, Kincia Kamba Tigo, serta panorama Danau Singkarak dan Batang Ombilin.'
            }
          ]
        }
      ],
      sourceNote:
        'Dirangkum dari sumber publik internet (Kemendagri/Dukcapil, Pemkab Tanah Datar, BPS/profil wilayah, Kemenag, dan publikasi budaya/media lokal). Dapat diperbarui sesuai data resmi Kantor Wali Nagari saat KKN.'
    }
  };

  global.SIMAWANG_CONFIG = CONFIG;
})(window);
