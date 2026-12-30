# Peta UMKM & Fasilitas Utama Nagari Simawang
**Hybrid Kartografi Cetak A0 (ArcGIS Pro) + WebGIS Interaktif Permanen**

Proyek Program Kerja KKN Mahasiswa Teknik Sipil **Universitas Andalas** untuk **Kantor Wali Nagari Simawang**, Kecamatan Rambatan, Kabupaten Tanah Datar, Provinsi Sumatera Barat.

Seluruh data dikelola melalui **satu sumber data (*Single Source of Truth*)** berbasis CSV UTF-8 untuk menghasilkan dua keluaran terpadu:
1. **Peta Cetak A0 Landscape (300 DPI, ArcGIS Pro):** Menampilkan **UMKM unggulan/produktif** (`tampil_di_a0 = Ya`) beserta 5 kelompok tempat penting nagari agar bersih dan terbaca dari jarak 1–2 meter di ruang Kantor Wali Nagari.
2. **Website Peta Digital Permanen (WebGIS Statis):** Terhubung lewat **QR Code** di sudut Peta A0, memuat **seluruh UMKM aktif** di 8 jorong (termasuk warung harian & jasa), 5 kelompok tempat penting nagari, 6 mode tampilan peta gratis tanpa API key, pencarian & filter real-time, statistik dinamis, alat ukur jarak, serta navigasi langsung ke **Google Maps**.

> **Status Data Saat Ini:** Fase 1 (Pra-KKN) — memuat data sampel awal (`status_data = Sampel Awal`: **23 UMKM** [16 unggulan A0, 7 khusus WebGIS] & **16 tempat penting nagari** [15 tampil A0, 1 disembunyikan di A0]). Website otomatis menampilkan banner *"Mode Pratinjau — Data Awal/Sampel, Menunggu Verifikasi Survei KKN"* sampai seluruh data diverifikasi di lapangan pada Fase 2.

---

## Dokumentasi Lengkap

- **[prd.md](prd.md)** — Dokumen kebutuhan produk (*Product Requirements Document*) lengkap.
- **[docs/panduan-survei-lapangan.md](docs/panduan-survei-lapangan.md)** — Cara ambil koordinat di HP, isi CSV di Excel/Google Sheets (UTF-8 & titik desimal), kriteria `tampil_di_a0`, dan cara menjalankan skrip validator/konverter.
- **[docs/panduan-arcgis-pro-a0.md](docs/panduan-arcgis-pro-a0.md)** — Setup proyek UTM Zone 47S (`EPSG:32747`), impor CSV, *Definition Query*, tabel kode warna hex (100% sinkron dengan `assets/js/config.js`), layout A0 1189 × 841 mm, *Release Gate* QR Code, dan ekspor PDF 300 DPI.
- **[vendor/MANIFEST.md](vendor/MANIFEST.md)** — Daftar versi, URL sumber, checksum SHA-256, dan urutan muat pustaka lokal.

---

## Struktur Direktori Proyek

```text
Peta KKN/
├── index.html                           # Halaman utama WebGIS (100% path relatif, nol CDN)
├── prd.md                               # Product Requirements Document
├── README.md                            # Ringkasan proyek, cara pakai, deploy & serah-terima
├── assets/
│   ├── css/
│   │   └── style.css                    # Gaya responsif desktop (panel samping) & mobile (bottom sheet)
│   └── js/
│       ├── config.js                    # Palet warna hex, ikon SVG, 8 jorong, 6 mode basemap
│       ├── map.js                       # Inisialisasi Leaflet, 6 basemap, 6 plugin Opsi B, cluster
│       ├── ui.js                        # Pencarian, filter, daftar, statistik, kartu detail, banner
│       └── app.js                       # Orkestrasi pemuatan GeoJSON (HTTP + fallback bundle-data.js)
├── data/
│   ├── master/                          # SUMBER DATA UTAMA (edit di sini!)
│   │   ├── umkm.csv                     # Master UMKM (23 baris sampel Fase 1)
│   │   └── landmarks.csv                # Master 5 kelompok tempat penting (16 baris sampel Fase 1)
│   └── geojson/                         # Hasil otomatis skrip (jangan edit umkm/landmarks/bundle manual)
│       ├── umkm.geojson
│       ├── landmarks.geojson
│       ├── simawang-boundary.geojson    # Batas nagari, 8 label jorong, danau/sungai, jalan utama
│       ├── simawang-contours.geojson    # Garis kontur 250–600 m (interval 50 m)
│       └── bundle-data.js               # window.SIMAWANG_DATA untuk pratinjau langsung via file://
├── docs/
│   ├── panduan-survei-lapangan.md
│   └── panduan-arcgis-pro-a0.md
├── scripts/
│   └── build-geojson.ps1                # Validator & konverter CSV → GeoJSON (PowerShell 5.1)
└── vendor/                              # Pustaka Leaflet 1.9.4 & 6 plugin Opsi B (lokal/offline)
    ├── MANIFEST.md
    ├── leaflet/
    ├── markercluster/
    ├── leaflet-providers/
    ├── locatecontrol/
    ├── fullscreen/
    ├── minimap/
    └── polylinemeasure/
```

---

## Pustaka & 6 Plugin Leaflet (Opsi B — Tersimpan Lokal di `vendor/`)

Website dibangun murni dengan HTML/CSS/JS tanpa *build step* (`node`/`npm`) dan **tanpa ketergantungan CDN saat runtime** agar tetap hidup permanen pasca-KKN. Seluruh berkas tersimpan lokal di folder `vendor/` (rincian checksum ada di [vendor/MANIFEST.md](vendor/MANIFEST.md)):

| # | Folder | Pustaka / Plugin | Versi | Fungsi Utama |
|---|---|---|---|---|
| 0 | `vendor/leaflet/` | `leaflet` | `1.9.4` | Mesin peta interaktif inti (+ gambar pin & kontrol lokal) |
| 1 | `vendor/markercluster/` | `leaflet.markercluster` | `1.5.3` | Pengelompokan titik UMKM otomatis & animasi pecah klaster (*spiderfy*) |
| 2 | `vendor/leaflet-providers/` | `leaflet-providers` | `4.0.0` | Penyedia 5 basemap HTTPS gratis tanpa API key |
| 3 | `vendor/locatecontrol/` | `leaflet.locatecontrol` | `0.91.0` | Tombol geolokasi GPS **"Lokasi Saya"** (ikon SVG inline, tanpa FontAwesome) |
| 4 | `vendor/fullscreen/` | `leaflet-fullscreen` | `1.0.2` | Tombol layar penuh untuk presentasi/monitor kantor |
| 5 | `vendor/minimap/` | `leaflet-minimap` | `3.6.1` | Inset peta mini di sudut kanan bawah (aktif desktop `≥ 1024 px`, tersembunyi di HP) |
| 6 | `vendor/polylinemeasure/` | `leaflet.polylinemeasure` | `3.0.0` | Alat ukur jarak metrik (meter/km) untuk kebutuhan teknis |

**6 Mode Tampilan Peta (PRD Bagian 7.2):**
1. **Jalan** — `OpenStreetMap.Mapnik`
2. **Satelit** — `Esri.WorldImagery` (+ overlay label referensi)
3. **Topografi** — `Esri.WorldTopoMap`
4. **Minimalis** — `Esri.WorldGrayCanvas` *(gratis tanpa API key)*
5. **Lokal** — Kanvas tematik bersih `#F6F4EE` + vektor `simawang-boundary.geojson` (nol panggilan tile eksternal)
6. **Kontur** — `OpenTopoMap` + overlay kontur `simawang-contours.geojson` (`250`–`600` m)

---

## Pratinjau Lokal di Windows

### Opsi 1 — Paling Cepat (Double-Click `index.html`)
Klik ganda file **`index.html`** langsung dari File Explorer. Aplikasi otomatis mendeteksi protokol `file://` dan membaca data terpadu dari **`data/geojson/bundle-data.js`** (`window.SIMAWANG_DATA`), sehingga semua titik, filter, statistik, dan mode **Lokal** langsung berfungsi tanpa server.

### Opsi 2 — Static HTTP Server Lokal (PowerShell)
Gunakan opsi ini jika ingin menguji pemuatan `fetch()` terhadap file `.geojson` secara langsung seperti di server produksi:

```powershell
# Jalankan di folder utama proyek ("Peta KKN")
$root = (Get-Location).Path
$prefix = 'http://localhost:8080/'
$mime = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.geojson' = 'application/geo+json; charset=utf-8'
  '.png'  = 'image/png'
  '.svg'  = 'image/svg+xml'
}
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)
$listener.Start()
Write-Host "Server aktif di $prefix (tekan Ctrl+C untuk berhenti)"
try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $rel = $ctx.Request.Url.AbsolutePath.TrimStart('/')
    if ([string]::IsNullOrEmpty($rel)) { $rel = 'index.html' }
    $file = Join-Path $root ($rel -replace '/', '\')
    if (Test-Path $file -PathType Leaf) {
      $ext = [System.IO.Path]::GetExtension($file).ToLower()
      $ctx.Response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
      $bytes = [System.IO.File]::ReadAllBytes($file)
      $ctx.Response.ContentLength64 = $bytes.Length
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $ctx.Response.StatusCode = 404
    }
    $ctx.Response.Close()
  }
} finally {
  $listener.Stop()
}
```

Lalu buka **`http://localhost:8080/index.html`** di browser. *(Tekan `Ctrl + C` di PowerShell untuk menghentikan server.)*

---

## Alur Pembaruan Data (Fase 1 → Fase 2 KKN)

1. Lakukan survei lapangan di 8 jorong sesuai **[docs/panduan-survei-lapangan.md](docs/panduan-survei-lapangan.md)** (koordinat WGS 84 / `EPSG:4326`, minimal 5 desimal).
2. Perbarui **`data/master/umkm.csv`** dan **`data/master/landmarks.csv`** (simpan **UTF-8**, pemisah koma `,`, titik desimal `.`).
3. Tetapkan `tampil_di_a0 = Ya` untuk UMKM unggulan/produktif (tampil di A0 + WebGIS) dan `Tidak` untuk usaha harian/jasa (WebGIS saja).
4. Ubah seluruh `status_data` menjadi **`Terverifikasi KKN`**.
5. Jalankan skrip validasi & konversi (murni Windows PowerShell 5.1):
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/build-geojson.ps1
   ```
   Pastikan muncul **`VALIDASI BERHASIL`** (`exit code 0`). Skrip otomatis memperbarui `umkm.geojson`, `landmarks.geojson`, dan `bundle-data.js`.
6. Buka ulang `index.html` dan pastikan **banner "Mode Pratinjau..." sudah hilang**.
7. *(Opsional)* Perbarui file batas nagari/jorong RBI BIG di `data/geojson/simawang-boundary.geojson` dan kontur DEMNAS di `data/geojson/simawang-contours.geojson`, lalu jalankan ulang `scripts/build-geojson.ps1` agar `bundle-data.js` ikut terbarui.
8. Deploy ke hosting permanen → uji di HP → baru generate QR Code & cetak A0 mengikuti **[docs/panduan-arcgis-pro-a0.md](docs/panduan-arcgis-pro-a0.md)**.

---

## Deploy Gratis Permanen (GitHub Pages & Cloudflare Pages)

Seluruh aset di proyek ini memakai **path relatif** (tanpa awalan `/`), sehingga berjalan mulus baik di **sub-path** (contoh: `https://username.github.io/peta-umkm-simawang/`) maupun di **root domain**.

### Opsi A — GitHub Pages (Paling Umum & Permanen)
1. Buat repositori publik baru di GitHub, misalnya **`peta-umkm-simawang`**.
2. Unggah isi folder proyek (`index.html`, `assets/`, `data/`, `vendor/`). Pastikan `index.html` berada tepat di root repositori *(folder `docs/` & `scripts/` ikut disimpan sebagai arsip)*.
3. Buka **Settings → Pages**.
4. Pada bagian **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / `/ (root)` → klik **Save**.
5. Tunggu ±1–2 menit hingga URL aktif muncul (format: `https://<username>.github.io/peta-umkm-simawang/`).

### Opsi B — Cloudflare Pages (Cepat & Bandwidth Tanpa Batas)
1. Masuk ke dashboard Cloudflare → **Workers & Pages → Create → Pages**.
2. Pilih **Upload assets** (drag-and-drop folder proyek) **atau** hubungkan repositori GitHub.
3. Jika dihubungkan ke GitHub, kosongkan **Build command** dan set **Build output directory** ke `/` *(karena murni statis, tidak butuh build tool)*.
4. Klik **Deploy** → catat URL permanen `https://<nama-proyek>.pages.dev/`.

### Catatan Penting: Release Gate QR Code
**Jangan generate QR Code atau mencetak Peta A0 sebelum:**
- Validasi `scripts/build-geojson.ps1` menghasilkan **0 error** & seluruh data berstatus `Terverifikasi KKN`.
- Website sudah **aktif di URL permanen** (GitHub Pages / Cloudflare Pages) dan diuji lancar di **HP** (banner pratinjau sudah hilang).
- QR Code digenerate dari URL final tersebut, ditempel di layout ArcGIS Pro minimal **80 × 80 mm**, lalu **diuji pindai dengan kamera Android & iOS** sebelum cetak penuh A0.

---

## Checklist Paket Serah-Terima Resmi ke Kantor Wali Nagari Simawang

- [ ] **1 unit Peta Fisik A0 (1189 × 841 mm, 300 DPI)** — Albatros/Luster laminasi doff berbingkai *(atau alternatif Stiker Vinyl/Albatros pada Papan PVC/Impraboard)*, siap pasang di dinding kantor.
- [ ] **Tautan Website Peta UMKM Permanen** (aktif di GitHub Pages / Cloudflare Pages, bebas biaya langganan tahunan).
- [ ] **File QR Code Resolusi Tinggi** (vektor SVG & PNG 300+ DPI) yang telah teruji pindai Android & iOS.
- [ ] **File Master PDF A0 (300 DPI, font embedded)** siap cetak ulang (+ cadangan TIFF/PNG 300 DPI).
- [ ] **Arsip Data Master** (`data/master/umkm.csv` / `.xlsx`, `data/master/landmarks.csv` / `.xlsx`, dan folder `data/geojson/`).
- [ ] **Salinan Kode Sumber & Dokumentasi** (termasuk `docs/panduan-survei-lapangan.md`, `docs/panduan-arcgis-pro-a0.md`, dan `scripts/build-geojson.ps1`) agar mudah diperbarui di masa mendatang.
