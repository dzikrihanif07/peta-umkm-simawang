# Product Requirements Document (PRD)
# Peta UMKM & Fasilitas Utama Nagari Simawang (Hybrid Kartografi A0 + WebGIS Interaktif Permanen)

- **Tanggal:** 30 Desember 2026
- **Lokasi Proyek:** Nagari Simawang, Kecamatan Rambatan, Kabupaten Tanah Datar, Provinsi Sumatera Barat
- **Pemrakarsa / Pelaksana:** Program Kerja KKN — Mahasiswa Teknik Sipil (Universitas Andalas)
- **Pemohon & Pengguna Utama:** Wali Nagari & Perangkat Pemerintahan Nagari Simawang
- **Status Dokumen:** Draf Final (Menunggu Review & Persetujuan)

---

## 1. Latar Belakang & Tujuan (Intent & Why)

Wali Nagari Simawang meminta pembuatan **Peta UMKM Nagari Simawang berukuran cetak A0** yang akan dipasang di dalam **Kantor Wali Nagari** untuk kebutuhan operasional dan referensi pemerintahan nagari. Nagari Simawang memiliki wilayah yang luas (±40–54 km², ketinggian ±250–650 mdpl, membentang dari tepian timur Danau Singkarak dan aliran Batang Ombilin hingga kawasan perbukitan) yang terbagi ke dalam **8 jorong**:

1. Jorong Ombilin
2. Jorong Pincuran Gadang
3. Jorong Batulimbak (Batu Limbak)
4. Jorong Padang Data
5. Jorong Koto Gadang
6. Jorong Baduih
7. Jorong Darek
8. Jorong Piliang Bendang

**Batas Administrasi Wilayah:**
- **Utara:** Nagari Balimbing (Kec. Rambatan)
- **Selatan:** Nagari Kacang (Kab. Solok / kawasan Danau Singkarak)
- **Barat:** Nagari III Koto (Kec. Rambatan)
- **Timur:** Nagari Bukit Kandung

Saat ini, belum tersedia peta maupun basis data spasial UMKM yang terdokumentasi rapi di Nagari Simawang—mayoritas UMKM rumahan khas lokal (seperti kuliner **Pangek Sasau / Pangek Simawang**, olahan **Ikan Bilih** dan perikanan darat, hasil tani/kebun, hingga toko/jasa di 8 jorong) belum terindeks secara menyeluruh.

Karena peta cetak A0 bersifat statis dan terbatas ruang bacanya, proyek ini menggabungkan dua output yang saling melengkapi dari **satu sumber data**:
1. **Peta Cetak A0 (Dipasang Indoor di Kantor Wali Nagari):** Fokus menonjolkan **UMKM unggulan/produktif** bersama **tempat-tempat penting nagari** agar bersih, berstandar kartografi Teknik Sipil, dan mudah dibaca dari jarak 1–2 meter.
2. **Website Peta Digital Permanen (WebGIS):** Terhubung lewat **QR Code** di sudut Peta A0, menampung **seluruh UMKM aktif** di 8 jorong (termasuk warung/toko harian & jasa) beserta 5 kelompok fasilitas penting nagari, 6 pilihan tampilan peta, serta navigasi langsung ke **Google Maps**.

---

## 2. Goals, Non-Goals, dan Anti-Goals

### Goals (Target Keberhasilan)
1. **Satu Sumber Data (Single Source of Truth):** Seluruh data survei KKN dicatat dalam satu set tabel master (Excel/CSV) yang secara otomatis menjadi bahan input **ArcGIS Pro** (untuk Peta A0) sekaligus **Website WebGIS** (via konversi ke GeoJSON) tanpa input ganda.
2. **Peta Cetak A0 Presisi & Komunikatif:** Menghasilkan file master cetak A0 300 DPI berstandar kartografi Teknik Sipil (proyeksi UTM Zone 47S, grid, skala, arah utara, inset area padat, dan legenda tegas) yang layak dipajang bertahun-tahun di Kantor Wali Nagari.
3. **WebGIS Permanen yang Ringan & Responsif:** Cepat dibuka lewat HP saat memindai QR Code di dinding kantor maupun dari komputer kantor, memuat seluruh UMKM aktif, pencarian/filter cepat, 6 mode peta, dan tombol langsung ke Google Maps.
4. **Siap Pakai Pas KKN (2 Fase):** Kerangka teknis, prototipe web, template survei, dan panduan ArcGIS Pro sudah matang di Fase 1 (Pra-KKN), sehingga di Fase 2 (Hari KKN) tinggal memasukkan data lapangan asli, deploy permanen, dan cetak.
5. **Paket Serah-Terima Lengkap:** Nagari menerima output fisik A0, link website permanen + QR Code, file PDF master A0 siap cetak ulang, dan arsip data (Excel/CSV + GeoJSON).

### Non-Goals (Bukan Bagian dari Proyek Ini)
1. **Bukan CMS / Panel Admin Edit Mandiri:** Website bersifat peta digital permanen (statis). Tidak ada fitur login admin, formulir tambah/edit UMKM oleh perangkat nagari, atau database server untuk tahap ini.
2. **Bukan Katalog Foto / E-Commerce:** Tidak memuat foto usaha/produk, harga barang, fitur pemesanan, nomor WA/kontak pribadi pemilik, maupun data administrasi sensitif (nama pemilik, NIB, PIRT, sertifikat halal).
3. **Bukan Peta Batas Yuridis Agraria:** Garis batas nagari/jorong berfungsi sebagai referensi visual administratif, bukan penetapan hukum batas tanah/persil.

### Anti-Goals (Hal yang Membuat Proyek Dianggap Gagal)
1. **QR Code Mati Setelah KKN:** Terjadi jika website memakai hosting/domain berbayar yang kadaluarsa atau QR Code dicetak ke kertas A0 sebelum URL final aktif.
2. **Peta A0 Penuh Sesak & Tidak Terbaca:** Terjadi jika semua warung kecil dipaksakan masuk ke kertas A0, atau titik yang berdekatan di koridor Pasar Ombilin saling tumpang tindih tanpa peta inset.
3. **Titik UMKM Tenggelam oleh Landmark atau Latar Ramai:** Simbol tempat penting nagari dan elemen basemap tidak boleh mengalahkan kontras warna simbol UMKM.
4. **Data Sampel Internet Disalahartikan sebagai Data Resmi:** Prototipe Fase 1 wajib menampilkan penanda jelas bahwa data masih bersifat awal/sampel, dan data sampel tidak boleh tercetak ke Peta A0 final.
5. **Kualitas Cetak Buram atau Silau:** Dihindari dengan melarang cetak di bawah 300 DPI maupun bahan spanduk flexi biasa untuk pajangan indoor kantor.

---

## 3. Kendala & Asumsi (Constraints)

1. **Ketersediaan Data Lapangan:** Data UMKM dan koordinat belum dimiliki Kantor Wali Nagari saat ini. Fase 1 menggunakan data hasil penelusuran internet + titik sampel sementara; data lapangan lengkap beserta koordinat GPS akan diserahkan pada hari KKN.
2. **Lingkungan GIS:** Penyusunan dan ekspor Peta Cetak A0 dilakukan menggunakan **ArcGIS Pro** (sedang dipasang di laptop pembuat).
3. **Kemandirian Web & Nol Biaya Berjalan:** Nagari Simawang belum memiliki website desa mandiri yang aktif secara seragam. Website harus murni statis (vanilla HTML/CSS/JS tanpa ketergantungan build tool `node`/`npm`), dapat di-hosting gratis permanen (**GitHub Pages** atau **Cloudflare Pages**), serta seluruh mode petanya memakai sumber tile/layer gratis tanpa kunci API yang dapat kadaluarsa.
4. **Anggaran Cetak A0 Fleksibel:** Bahan dan finishing fisik A0 baru diputuskan menyesuaikan anggaran KKN. Desain layout A0 harus tetap aman (margin cukup) baik untuk bingkai pigura maupun papan PVC/Impraboard.
5. **Ketersediaan Batas Poligon 8 Jorong:** Portal geospasial publik (RBI BIG) umumnya menyediakan batas poligon hingga tingkat desa/nagari, sedangkan batas detail per jorong tersimpan di Kantor Wali Nagari / Bappeda / BPS Tanah Datar. Diperlukan strategi fallback jika shapefile batas jorong belum tersedia saat produksi.

---

## 4. Pendekatan yang Dipertimbangkan (Approaches)

Sebelum menyusun PRD ini, tiga pendekatan telah dievaluasi:

| Pendekatan | Ringkasan | Trade-off | Status |
|---|---|---|---|
| **Opsi 1 — Hybrid Kartografi Resmi (ArcGIS Pro) + WebGIS Permanen Satu Sumber Data** | Satu tabel data master memproduksi dua output terkoordinasi: Peta A0 tematik presisi di ArcGIS Pro (khusus UMKM unggulan) + Website WebGIS statis gratis permanen (seluruh UMKM aktif) terhubung lewat QR Code. | (+) Kualitas cetak A0 300 DPI paling tajam & menonjolkan keilmuan Teknik Sipil; rapi untuk puluhan hingga ratusan titik; nol biaya hosting tahunan. (-) Memerlukan langkah layout/ekspor akhir di ArcGIS Pro. | **DIPILIH** |
| **Opsi 2 — Peta Poster Direktori/Infografis + Web Pendamping** | Peta A0 bergaya poster (~50% peta sederhana tanpa grid teknis + ~50% daftar bernomor seluruh UMKM & foto produk). | (+) Pengunjung bisa membaca daftar usaha langsung di dinding. (-) Sangat rawan sesak bila jumlah UMKM di 8 jorong banyak; menyempitkan peta wilayah; sisi kartografi Teknik Sipil lemah. | Ditolak |
| **Opsi 3 — Web-First (Satu Sistem Web + Ekspor Cetak A0 dari Browser)** | Tidak memakai software GIS; website sekaligus memiliki halaman cetak untuk ekspor PDF A0 langsung dari browser. | (+) Paling cepat saat update data. (-) Kualitas cetak A0 300 DPI, tata letak label anti-tabrakan, dan presisi kartografi (grid/skala/inset) jauh di bawah ArcGIS Pro. | Ditolak |

**Alasan Pemilihan Opsi 1:** Paling sesuai dengan kebutuhan pajangan resmi jangka panjang di Kantor Wali Nagari, menjaga kualitas kartografi Teknik Sipil di ukuran A0, aman menghadapi skala jumlah UMKM di 8 jorong yang baru diketahui saat survei, dan tetap ekonomis serta permanen di sisi website.

---

## 5. Arsitektur Data & Skema Master (Single Source of Truth)

Semua titik lokasi disimpan dalam **dua tabel master CSV (UTF-8)** (dapat diedit lewat Microsoft Excel / Google Sheets menggunakan template yang disediakan) dan dikonversi lewat satu skrip otomatis menjadi file GeoJSON untuk Website serta tetap siap diimpor langsung ke ArcGIS Pro.

### 5.1. Cakupan & Pembagian Tampilan (Keputusan Pembuat)
- **Peta Cetak A0:** Menampilkan **hanya UMKM unggulan/produktif** (`tampil_di_a0 = Ya`) — seperti kuliner khas (Pangek Sasau), olahan perikanan/danau (Ikan Bilih), rumah makan, toko oleh-oleh, kerajinan/produksi, hasil tani/kebun olahan, dan penginapan/wisata (tanpa warung kelontong harian) — ditambah **5 kelompok tempat penting nagari**.
- **Website WebGIS:** Menampilkan **seluruh UMKM aktif** di 8 jorong (baik `tampil_di_a0 = Ya` maupun `Tidak`, termasuk warung/toko harian & jasa) ditambah **5 kelompok tempat penting nagari**.

### 5.2. Skema Tabel Master UMKM (`data/master/umkm.csv`)
Menggunakan **Paket Inti Tanpa Foto + Koneksi Google Maps** (diputuskan pembuat):

| Kolom | Wajib | Format / Nilai Baku | Keterangan |
|---|---|---|---|
| `id` | Ya | `UMKM-001`, `UMKM-002`, ... | Kode unik pengenal usaha |
| `nama_usaha` | Ya | Teks | Nama resmi/umum usaha |
| `kategori` | Ya | Salah satu dari 6 kategori baku *(lihat 5.4)* | Menentukan warna simbol di A0 & filter di Website |
| `tampil_di_a0` | Ya | `Ya` atau `Tidak` | `Ya` = UMKM Unggulan/Produktif (muncul di A0 & diberi lencana Unggulan di Web); `Tidak` = UMKM Umum (hanya di Web) |
| `jorong` | Ya | Salah satu dari 8 nama baku jorong | `Ombilin`, `Pincuran Gadang`, `Batulimbak`, `Padang Data`, `Koto Gadang`, `Baduih`, `Darek`, `Piliang Bendang` |
| `produk_utama` | Ya | Teks ringkas | Contoh: `Pangek Sasau, Ikan Bilih Balado` |
| `alamat_patokan` | Ya | Teks ringkas | Patokan lokasi yang dikenal warga, misal `Jl. Padang Panjang–Solok Km 24, dekat Pasar Ombilin` |
| `latitude` | Ya | Desimal WGS 84 (min. 5 digit desimal) | Rentang valid Nagari Simawang: `-0.65` s.d. `-0.45` *(Keputusan Teknis AI)* |
| `longitude` | Ya | Desimal WGS 84 (min. 5 digit desimal) | Rentang valid Nagari Simawang: `100.45` s.d. `100.70` *(Keputusan Teknis AI)* |
| `google_maps_url` | Opsional | URL `https://...` atau kosong | Jika kosong, sistem otomatis membuat link `https://www.google.com/maps/search/?api=1&query={latitude},{longitude}` |
| `status_data` | Ya | `Sampel Awal` atau `Terverifikasi KKN` | Penanda pembeda data internet Fase 1 vs. data survei asli Fase 2 |

### 5.3. Skema Tabel Master Tempat Penting Nagari (`data/master/landmarks.csv`)
Mencakup **5 Kelompok Utama** (diputuskan pembuat):

| Kolom | Wajib | Format / Nilai Baku | Keterangan |
|---|---|---|---|
| `id` | Ya | `LM-001`, `LM-002`, ... | Kode unik tempat penting |
| `nama_tempat` | Ya | Teks | Nama tempat, misal `Kantor Wali Nagari Simawang`, `Situs Menhir Simawang` |
| `kelompok` | Ya | Salah satu dari 5 kelompok baku | `Pemerintahan`, `Ibadah`, `Ekonomi`, `Sejarah & Budaya`, `Layanan Dasar` |
| `jorong` | Ya | Salah satu dari 8 nama baku jorong | Lokasi jorong |
| `keterangan_singkat` | Ya | Teks ringkas | Fungsi/peran singkat, misal `Pusat pemerintahan nagari`, `Cagar budaya nasional` |
| `alamat_patokan` | Ya | Teks ringkas | Patokan jalan/area |
| `latitude` | Ya | Desimal WGS 84 | Rentang valid wilayah Simawang |
| `longitude` | Ya | Desimal WGS 84 | Rentang valid wilayah Simawang |
| `google_maps_url` | Opsional | URL atau kosong | Auto-generate dari koordinat jika kosong |
| `tampil_di_a0` | Ya | `Ya` atau `Tidak` (default `Ya`) | Memungkinkan penyaringan jika ada fasilitas terlalu rapat di A0 *(Keputusan Teknis AI)* |
| `status_data` | Ya | `Sampel Awal` atau `Terverifikasi KKN` | Penanda status verifikasi lapangan |

### 5.4. Kategori Baku UMKM & 5 Kelompok Tempat Penting
- **6 Kategori UMKM** *(Usulan Teknis AI — dapat disesuaikan jika di lapangan muncul kategori dominan lain)*:
  1. `Kuliner & Rumah Makan` (Pangek Sasau, rumah makan tepi danau, kedai makan)
  2. `Olahan Perikanan & Tani` (Ikan Bilih goreng/kering, olahan sasau/mujair/nila, hasil kebun/sawah)
  3. `Toko & Oleh-Oleh` (toko oleh-oleh khas, minimarket, warung harian/kelontong)
  4. `Kerajinan & Produksi` (kerajinan lokal, produksi rumahan, konveksi/mebel)
  5. `Penginapan & Wisata` (homestay, jasa perahu/wisata danau)
  6. `Jasa & Lainnya` (bengkel, jahit, jasa umum — terutama tampil di Website)
- **5 Kelompok Tempat Penting Nagari** *(Diputuskan Pembuat)*:
  1. `Pemerintahan` — Kantor Wali Nagari, Kantor Jorong, KAN/BPRN
  2. `Ibadah` — Masjid utama tiap jorong (misal Masjid Raya Simawang/Jami' 1910, Masjid Raya Jihad, Masjid Amaliyah, Masjid Nurul Yaqin, Mushalla utama)
  3. `Ekonomi` — Pasar Ombilin / pasar nagari
  4. `Sejarah & Budaya` — Situs Megalit/Menhir Simawang (Cagar Budaya Nasional), Prasasti Ombilin, Makam Siti Jamilah, Kincia Kamba Tigo
  5. `Layanan Dasar` — Sekolah (SD/SMP/SMA/Madrasah) & fasilitas kesehatan (Puskesmas/Pustu/Poskesri)

### 5.5. Data Awal Internet (Fase 1) & Aturan Validasi
- **Data Awal Fase 1:** Menggunakan hasil penelusuran internet yang tersedia (antara lain RM & Restoran Angin Santai, RM Surya Indah, Sentra Oleh-Oleh Pasar Ombilin, contoh klaster Pangek Sasau & Ikan Bilih, serta landmark seperti Kantor Wali Nagari Simawang, Pasar Ombilin, Masjid Raya Simawang/Jami', Masjid Raya Jihad, Masjid Amaliyah, Masjid Nurul Yaqin, Mushalla Luak Payo, Situs Menhir Simawang, Prasasti Ombilin, Makam Siti Jamilah, Kincia Kamba Tigo). Seluruh entri yang koordinatnya belum diukur langsung di lapangan **wajib** diberi `status_data = Sampel Awal`.
- **Standar Pengambilan Koordinat Lapangan *(Keputusan Teknis AI)*:** Saat KKN, koordinat diambil langsung di depan lokasi usaha menggunakan HP (Google Maps / GPS Essentials / SW Maps) dalam format **Decimal Degrees WGS 84 (`EPSG:4326`)** minimal 5 angka di belakang koma (akurasi ±1–5 m).
- **Skrip Validasi & Konversi Otomatis:** Skrip di proyek harus mengecek sebelum menghasilkan GeoJSON: (a) tidak ada `id` ganda, (b) nilai `kategori`, `kelompok`, `jorong`, `tampil_di_a0`, dan `status_data` cocok persis dengan daftar baku, (c) koordinat berada di dalam kotak batas wilayah Nagari Simawang, dan (d) otomatis mengisi `google_maps_url` jika kosong.

---

## 6. Spesifikasi Peta Cetak A0 (ArcGIS Pro)

### 6.1. Parameter Kartografi & Teknis
- **Software:** **ArcGIS Pro** *(Diputuskan Pembuat)*.
- **Ukuran & Orientasi Kertas:** **A0 Landscape — 1189 mm × 841 mm** *(Usulan Teknis AI — dapat diubah ke Portrait 841 × 1189 mm jika dinding pemasangan di Kantor Wali Nagari lebih cocok vertikal)*.
- **Margin Aman Cetak (*Safe Zone*):** Minimal **25–30 mm** di keempat sisi luar kertas agar tidak terpotong bibir bingkai pigura maupun tepi papan PVC *(Keputusan Teknis AI)*.
- **Sistem Koordinat & Proyeksi:** Impor titik CSV via *XY Table To Point* (`GCS WGS 1984 / EPSG:4326`), proyeksi layout peta menggunakan **WGS 84 / UTM Zone 47S (`EPSG:32747`)** sesuai posisi geografis Tanah Datar (~0°33' LS, 100°34' BT) *(Keputusan Teknis AI)*.
- **Resolusi Ekspor:** **PDF 300 DPI** (teks & garis vektor tajam, font di-embed) + cadangan TIFF/PNG 300 DPI.
- **Filter Data A0:** Pasang *Definition Query* `tampil_di_a0 = 'Ya'` pada layer UMKM agar hanya UMKM unggulan/produktif yang muncul di Peta A0.

### 6.2. Gaya Visual & Layering Basemap
- **Gaya Latar:** **Peta Vektor Tematik Bersih** *(Diputuskan Pembuat)* — latar terang/netral, poligon administrasi berwarna pastel lembut atau garis batas tegas, jaringan jalan berhierarki (jalan lintas/utama lebih tebal daripada jalan jorong/lokal), badan air Danau Singkarak dan Sungai Batang Ombilin berwarna biru lembut, serta garis kontur tipis (interval 25–50 m dari DEMNAS) agar kontur perbukitan terbaca tanpa mengganggu teks.
- **Hierarki Simbol:**
  - **Layer Utama (UMKM Unggulan):** Warna cerah/kontras tinggi per kategori, ukuran simbol cukup besar & tegas, disertai halo teks putih agar terbaca dari jarak 1–2 meter.
  - **Layer Pendukung (5 Kelompok Tempat Penting):** Warna lebih tenang/gelap netral (misal abu-abu tua/biru tua/cokelat tua) dengan bentuk simbol berbeda dan ukuran ~75–80% dari simbol UMKM agar berfungsi sebagai patokan orientasi tanpa menyaingi titik UMKM.
- **Strategi Data Batas 8 Jorong *(Keputusan Teknis AI)*:**
  - *Jalur Utama:* Gunakan batas luar Nagari Simawang dari RBI BIG (Ina-Geoportal) dan batas detail 8 jorong resmi dari Kantor Wali Nagari Simawang / Bappeda / BPS Tanah Datar.
  - *Fallback:* Jika shapefile batas poligon detail per jorong tidak tersedia, tampilkan batas luar Nagari Simawang secara akurat disertai label tipografi jelas di pusat masing-masing 8 jorong, sementara statistik tetap dihitung akurat per jorong dari atribut data.

### 6.3. Komposisi Tata Letak A0 (Landscape)

```text
+-------------------------------------------------------+---------------------------+
|                                                       | [1] KOP & JUDUL PETA      |
|                                                       |     Logo + Judul Resmi    |
|                                                       +---------------------------+
|                                                       | [2] ARAH UTARA & SKALA    |
|                                                       |     UTM 47S / WGS 84      |
|                 PETA UTAMA                            +---------------------------+
|           NAGARI SIMAWANG (8 JORONG)                  | [3] LEGENDA               |
|                                                       |  - UMKM Unggulan (warna)  |
|   - Batas Nagari & 8 Jorong                           |  - 5 Kelompok Landmark    |
|   - Jalan Utama/Lokal, Danau Singkarak, Btg. Ombilin  |  - Unsur Geografis        |
|   - Titik UMKM Unggulan (tampil_di_a0 = Ya)           +------------+--------------+
|   - Titik 5 Kelompok Tempat Penting Nagari            | [4a] INSET | [4b] INSET   |
|   - Garis Kontur Tipis & Grid Koordinat di Tepi       | ZOOM AREA  | LOKASI DI    |
|   - Kotak Penunjuk Area Inset Ombilin                 | OMBILIN    | TANAH DATAR  |
|                                                       +------------+--------------+
|                                                       | [5] STATISTIK RINGKAS     |
|                                                       |     Per Jorong & Kategori |
|                                                       +------------+--------------+
|                                                       | [6] QR     | [7] SUMBER & |
|                                                       | CODE BESAR | PENYUSUN KKN |
+-------------------------------------------------------+------------+--------------+
          (~65-70% lebar bidang cetak)                     (~30-35% lebar cetak)
```

- **Inset Zoom-In Area Padat (`[4a]`):** Fokus pada koridor terpadat UMKM (khususnya **Jorong Ombilin / Pasar Ombilin & tepian Jl. Padang Panjang–Solok / Danau Singkarak**; dapat disesuaikan bila survei KKN menemukan koridor padat tambahan).
- **QR Code (`[6]`):** Ukuran cetak minimal **80 × 80 mm** (format vektor SVG/PNG 300+ DPI) dengan keterangan tegas: *"Pindai untuk Peta Digital Interaktif, Seluruh UMKM Nagari Simawang & Navigasi Google Maps"*.
- **Blok Statistik (`[5]`):** Mencantumkan jumlah UMKM Unggulan yang tampil di A0 **serta** catatan jumlah total seluruh UMKM aktif yang dapat diakses lewat Website.

### 6.4. Spesifikasi Output Fisik Cetak A0 (Ditentukan Sesuai Anggaran KKN)
- **Rekomendasi Utama:** Cetak A0 300 DPI bahan **Albatros / Luster laminasi doff** (anti-silau lampu ruang kantor, teks kecil tajam) dipasang dalam **bingkai pigura minimalis (kaca/akrilik bening)**.
- **Alternatif Hemat Anggaran:** Cetak **Stiker Vinyl / Albatros laminasi doff** ditempel rapi pada **Papan PVC / Impraboard** (kaku, ringan dipasang di dinding kantor tanpa kaca).
- **Tidak Disarankan:** Spanduk/banner flexi standar (tinta kurang tajam untuk teks kecil dan kurang resmi untuk pajangan tetap kantor).

---

## 7. Spesifikasi Website Peta Digital Permanen (WebGIS)

### 7.1. Struktur Antarmuka (Map-First + Panel Samping)
Website dibangun sebagai **satu halaman aplikasi peta interaktif (Single-Page Map-First)** yang responsif:
- **Tampilan Desktop (Kantor Wali Nagari):** Panel samping (dapat dilipat/buka) di sisi kiri/kanan + kanvas peta memenuhi sisa layar.
- **Tampilan Mobile (Scan QR Code di dinding A0):** Peta layar penuh + bilah pencarian & tombol filter cepat di atas + laci bawah (*bottom sheet*) yang dapat digeser untuk daftar UMKM, statistik, dan kartu detail lokasi.

### 7.2. Menu 6 Mode Tampilan Peta (Wajib — Diputuskan Pembuat)
Pengguna dapat mengganti mode tampilan peta kapan saja melalui pemilih peta (*basemap switcher*), seluruhnya tanpa kunci API berbayar:

| No | Nama Mode | Fungsi Visual | Sumber / Implementasi (`leaflet-providers` & GeoJSON Lokal) |
|---|---|---|---|
| 1 | **Jalan** | Menampilkan jaringan jalan, gang, dan nama tempat secara detail | `OpenStreetMap.Mapnik` |
| 2 | **Satelit** | Menampilkan citra foto udara/satelit wilayah Simawang & Danau Singkarak | `Esri.WorldImagery` (+ label referensi opsional) |
| 3 | **Topografi** | Menampilkan relief permukaan, perbukitan, lembah, dan elevasi umum | `Esri.WorldTopoMap` |
| 4 | **Minimalis** | Latar netral super bersih agar titik kategori UMKM paling menonjol | `Esri.WorldGrayCanvas` *(menggantikan CartoDB Positron yang kini mewajibkan API key — Keputusan Teknis AI)* |
| 5 | **Lokal** | Kanvas tematik lokal yang menonjolkan identitas Nagari Simawang (batas nagari, penanda 8 jorong, aliran Batang Ombilin, tepian Danau Singkarak, dan jaringan utama dari GeoJSON lokal) | Kanvas bersih + layer vektor lokal Nagari Simawang |
| 6 | **Kontur** | Menampilkan garis kontur ketinggian lereng/bukit (250–650 mdpl) | `OpenTopoMap` + dukungan overlay layer kontur GeoJSON lokal (ekstrak DEMNAS/ArcGIS Pro) |

### 7.3. Fitur Interaktif Wajib
1. **Layer UMKM Lengkap:** Menampilkan semua titik UMKM aktif di 8 jorong dengan warna/ikon konsisten sesuai 6 kategori. UMKM dengan `tampil_di_a0 = Ya` memiliki lencana **"UMKM Unggulan"**. Mendukung pengelompokan titik (*clustering*) otomatis saat zoom-out agar tetap rapi jika jumlah UMKM ratusan.
2. **Layer Tempat Penting Nagari:** Menampilkan 5 kelompok landmark dengan ikon sekunder yang mudah dibedakan dari UMKM, dilengkapi tombol nyala/mati (*toggle*).
3. **Pencarian Real-Time:** Mencari berdasarkan `nama_usaha`, `produk_utama`, `alamat_patokan`, maupun nama tempat penting.
4. **Filter Kombinasi:**
   - Filter **Jorong** (Semua / salah satu dari 8 jorong — opsional memfokuskan peta ke jorong terpilih).
   - Filter **Kategori UMKM** (Semua / 6 kategori baku).
   - Toggle **"Hanya UMKM Unggulan (Peta A0)"**.
   - Toggle **"Tampilkan Tempat Penting Nagari"**.
5. **Kartu Detail Lokasi & Koneksi Google Maps:** Saat titik UMKM atau landmark diklik, tampilkan:
   - Nama usaha/tempat & kategori/kelompok (+ lencana **UMKM Unggulan** jika `tampil_di_a0 = Ya`).
   - Jorong, produk utama (atau keterangan singkat untuk landmark), alamat/patokan, dan koordinat ringkas.
   - Tombol utama **"Buka di Google Maps"** (membuka lokasi & navigasi rute langsung di Google Maps).
6. **Panel Statistik & Daftar Ringkas:**
   - Ringkasan angka otomatis (Total UMKM, UMKM Unggulan, distribusi per Jorong & per Kategori) yang selalu menyesuaikan data GeoJSON dan filter aktif.
   - Daftar lokasi terfilter; mengklik item dalam daftar akan mengarahkan peta (*fly-to*) dan membuka kartu detail titik tersebut.
7. **Kontrol Navigasi & Alat Bantu Peta:**
   - Tombol zoom, tombol **"Reset ke Nagari Simawang"**, dan skala grafis metrik (`L.control.scale`, tanpa satuan imperial).
   - Tombol GPS **"Lokasi Saya"** (`leaflet.locatecontrol`) agar pengunjung yang memindai QR Code lewat HP dan tim survei KKN dapat melihat posisi mereka secara langsung di peta.
   - Tombol **Layar Penuh** (`Leaflet.fullscreen`) untuk tampilan presentasi/monitor di Kantor Wali Nagari.
   - **Inset MiniMap** (`Leaflet-MiniMap`) di sudut peta pada tampilan desktop (selaras dengan Inset Lokasi di Peta A0; otomatis disembunyikan pada layar HP agar ruang peta tetap lega).
   - **Alat Ukur Jarak** (`Leaflet.PolylineMeasure`, satuan meter/km) untuk mengukur jarak antar-titik atau sepanjang jalur di peta.
   - Indikator status data: banner sopan *"Mode Pratinjau — Data Awal/Sampel, Menunggu Verifikasi Survei KKN"* yang otomatis muncul selama masih ada data berstatus `Sampel Awal` dan otomatis hilang saat seluruh data berstatus `Terverifikasi KKN`.

### 7.4. Arsitektur Pustaka & Plugin Leaflet (Diputuskan Pembuat — Opsi B)

Tiga paket plugin dari [Plugins - Leaflet](https://leafletjs.com/plugins.html) telah dievaluasi untuk WebGIS ini:

| Opsi Paket Plugin | Cakupan | Trade-off | Status |
|---|---|---|---|
| **Opsi A — Paket Ringkas & Cepat** | 4 plugin inti: `Leaflet.markercluster`, `leaflet-providers`, `leaflet.locatecontrol`, `Leaflet.fullscreen`. | (+) Paling ringan di HP & minim kontrol di layar. (-) Tanpa inset peta desktop dan tanpa alat ukur jarak. | Ditolak |
| **Opsi B — Paket Lengkap + Kartografi & Ukur** | 4 plugin inti di atas **+** `Leaflet-MiniMap` (desktop) **+** `Leaflet.PolylineMeasure`. | (+) Memenuhi 100% fitur PRD, selaras dengan Inset Lokasi Peta A0, serta menonjolkan utilitas ukur jarak Teknik Sipil di desktop; tetap aman di HP karena MiniMap disembunyikan di layar kecil. (-) Aset JS/CSS sedikit lebih besar & kontrol peta lebih banyak. | **DIPILIH** |
| **Opsi C — Ultra-Minimalis** | Hanya `Leaflet.markercluster`; URL basemap ditulis manual. | (+) Paling sedikit pustaka eksternal. (-) Kehilangan fitur GPS "Lokasi Saya" untuk pengguna QR Code HP & perawatan tile provider manual. | Ditolak |

**Rincian Pemasangan (Pustaka Inti + 6 Plugin di atas Leaflet 1.9.4):**
1. **`Leaflet.markercluster`** — pengelompokan titik UMKM otomatis saat *zoom-out* dengan animasi pecah klaster (*spiderfy*) di area padat seperti Pasar Ombilin.
2. **`leaflet-providers`** — definisi resmi 5 basemap gratis tanpa API key (`OpenStreetMap.Mapnik`, `Esri.WorldImagery`, `Esri.WorldTopoMap`, `Esri.WorldGrayCanvas`, `OpenTopoMap`).
3. **`leaflet.locatecontrol`** — kontrol geolokasi GPS **"Lokasi Saya"**.
4. **`Leaflet.fullscreen`** — tombol layar penuh berbasis Fullscreen API browser.
5. **`Leaflet-MiniMap`** — inset peta mini sinkron di sudut kanan bawah (aktif di desktop `>= 1024px`, tersembunyi di mobile).
6. **`Leaflet.PolylineMeasure`** — alat ukur jarak metrik (`unit: 'kilometres'`, menampilkan m/km, berlabel Bahasa Indonesia).

**Keputusan Teknis AI (Komponen Tanpa Plugin & Aset Statis):**
- **Tanpa plugin untuk pencarian, panel/bottom-sheet, reset view, dan ikon:** Pencarian multi-kolom (`nama_usaha`, `produk_utama`, `alamat_patokan`, landmark) + filter terpadu + *bottom sheet* mobile dibangun langsung dengan HTML/CSS/JS murni; tombol Reset ke Nagari Simawang memakai custom `L.Control`; ikon 6 kategori UMKM & 5 kelompok landmark memakai SVG inline `L.divIcon` (tanpa font ikon besar, warna hex selaras persis dengan ArcGIS Pro).
- **Penyimpanan aset lokal (`vendor/`):** Seluruh file CSS/JS Leaflet 1.9.4 dan 6 plugin diunduh dan disimpan langsung sebagai berkas statis di folder `vendor/` dalam repositori proyek (bukan bergantung pada CDN pihak ketiga saat runtime) agar WebGIS tetap hidup permanen bertahun-tahun pasca-KKN di GitHub Pages / Cloudflare Pages.

### 7.5. Hosting Permanen & Release Gate QR Code
- **Arsitektur Hosting:** Statis murni (tidak butuh server/database), siap di-deploy gratis permanen ke **GitHub Pages** atau **Cloudflare Pages** (aset menggunakan jalur relatif agar jalan mulus di sub-path seperti `username.github.io/peta-umkm-simawang/` maupun root domain).
- **Release Gate Wajib Sebelum Cetak A0:**
  1. Seluruh data lapangan KKN telah divalidasi (nol error, semua `status_data = Terverifikasi KKN`).
  2. Website telah di-deploy ke **URL final permanen** dan diverifikasi dapat diakses cepat lewat HP.
  3. **QR Code baru digenerate dan dimasukkan ke layout ArcGIS Pro setelah langkah 1 & 2 selesai**, lalu diuji pindai langsung dengan kamera HP (Android & iOS) sebelum file PDF A0 dikirim ke percetakan.

---

## 8. Tahapan Pengerjaan & Paket Serah-Terima (2 Fase)

### Fase 1 — Pra-KKN (Dibangun Langsung Setelah PRD Disetujui)
1. **Template Data Master & Skrip Konversi:** File `umkm.csv` dan `landmarks.csv` (terisi data awal hasil internet dengan tanda `Sampel Awal`) + skrip validasi & konverter otomatis ke GeoJSON + panduan singkat pengisian data lapangan.
2. **Prototipe Website WebGIS Penuh:** Implementasi lengkap seluruh fitur Bagian 7 (termasuk 6 mode peta, filter jorong/kategori/unggulan/landmark, statistik, daftar, tombol Google Maps, responsif HP & desktop, dan banner pratinjau data sampel).
3. **Panduan Teknis Layout A0 di ArcGIS Pro:** Dokumen langkah demi langkah (impor CSV ke UTM Zone 47S, Definition Query `tampil_di_a0 = 'Ya'`, kode warna & hierarki simbol yang selaras dengan Website, komposisi Landscape A0 + margin 25–30 mm + inset Ombilin, dan checklist ekspor PDF 300 DPI).

### Fase 2 — Hari KKN & Serah-Terima Resmi
1. Pengumpulan data & titik koordinat UMKM serta 5 kelompok landmark di 8 jorong oleh pembuat/tim KKN.
2. Pembaruan `umkm.csv` dan `landmarks.csv` dengan data lapangan asli (`status_data = Terverifikasi KKN`) dan eksekusi skrip validasi/konversi.
3. Deploy Website WebGIS permanen (GitHub Pages / Cloudflare Pages) & verifikasi di perangkat HP.
4. Generate QR Code final dari URL aktif → masukkan ke layout ArcGIS Pro → verifikasi cetak uji (*proof*) → cetak fisik A0 300 DPI sesuai anggaran KKN.
5. **Penyerahan Resmi ke Kantor Wali Nagari Simawang:**
   - 1 unit **Peta Fisik A0** siap pasang di dinding kantor.
   - **Tautan Website Peta UMKM Permanen** + file QR Code resolusi tinggi.
   - **File Master PDF A0 (300 DPI)** siap cetak ulang.
   - **Arsip Data Master** (`umkm.csv`/`.xlsx`, `landmarks.csv`/`.xlsx`, dan GeoJSON).

---

## 9. Bagian yang Diserahkan ke Builder (Left to the Builder)

Hal-hal teknis implementasi berikut diserahkan kepada tim/agen pengembang saat menyusun rencana teknis dan membangun Fase 1:
- Pemilihan kode warna hex spesifik, ikon SVG inline untuk 6 kategori UMKM & 5 kelompok landmark, serta tipografi antarmuka web (dengan syarat: warna UMKM jauh lebih kontras daripada landmark, ramah buta warna sebisa mungkin, dan palet warna didokumentasikan agar bisa disamakan persis di ArcGIS Pro).
- Pemilihan bahasa skrip validator & konverter CSV → GeoJSON berdasarkan runtime yang tersedia di lingkungan kerja (**Python 3 bawaan ArcGIS Pro** di `arcgispro-py3` atau **PowerShell 5.1**, tanpa ketergantungan `node`/`npm`).
- Penempatan posisi sudut tiap kontrol Leaflet (`topleft`/`topright`/`bottomleft`/`bottomright`) agar 6 plugin + kontrol zoom/skala/reset tidak saling bertabrakan di layar desktop maupun mobile.
- Struktur direktori kode internal dan perancangan geometri poligon batas awal Nagari Simawang untuk mode peta **Lokal** pada Fase 1 (dapat memakai batas poligon publik OpenStreetMap/BIG atau poligon pendekatan berlabel sampel hingga shapefile RBI BIG final dimasukkan di Fase 2).
