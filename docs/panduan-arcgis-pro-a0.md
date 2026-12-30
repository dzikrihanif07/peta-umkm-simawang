# Panduan Kartografi & Tata Letak Peta Cetak A0 (ArcGIS Pro)
**Peta UMKM & Fasilitas Utama Nagari Simawang — Kec. Rambatan, Kab. Tanah Datar**

Dokumen ini memandu proses pembuatan Peta Cetak **A0 Landscape (1189 × 841 mm)** di **ArcGIS Pro** dari data master yang sama dengan Website WebGIS (`data/master/umkm.csv` dan `data/master/landmarks.csv`), lengkap dengan palet warna yang **100% sinkron** dengan `assets/js/config.js`, strategi batas 8 jorong, *Release Gate* QR Code, serta rekomendasi cetak fisik.

> **Penting:** Jangan mencetak data berstatus `Sampel Awal` ke Peta A0 final. Pastikan seluruh survei Fase 2 telah lolos validasi `scripts/build-geojson.ps1` (0 error) dan semua data berstatus `Terverifikasi KKN`.

---

## 1. Setup Proyek & Sistem Proyeksi di ArcGIS Pro

1. Buka **ArcGIS Pro** → **New → Map**.
2. Beri nama proyek, misalnya `Peta_UMKM_Simawang_A0`, simpan di folder kerja di luar `data/geojson/` agar rapi (mis. `arcgis/Peta_UMKM_Simawang_A0/`).
3. Atur **Sistem Koordinat Map (`Map Frame`)** ke **WGS 84 / UTM Zone 47S (`EPSG:32747`)** sesuai posisi geografis Kab. Tanah Datar (±0°33' LS, 100°34' BT):
   - Di panel **Contents**, klik kanan **Map** → **Properties → Coordinate Systems**.
   - Pada kolom pencarian ketik **`32747`** → pilih **Projected Coordinate System → UTM → WGS 1984 → Southern Hemisphere → `WGS 1984 UTM Zone 47S`** → klik **OK**.
4. Proyeksi UTM Zone 47S wajib dipakai di layout agar skala metrik (cm ke meter/km) dan grid koordinat di tepi peta presisi sesuai standar kartografi Teknik Sipil.

---

## 2. Impor Data CSV Master (*XY Table To Point*)

Impor kedua tabel master langsung dari folder `data/master/`:

1. Buka tab **Map → Add Data → Data**, tambahkan:
   - `data/master/umkm.csv`
   - `data/master/landmarks.csv`
2. Klik kanan **`umkm.csv`** di panel Contents → **Display XY Data** *(atau buka Geoprocessing → **XY Table To Point**)*.
3. Isi parameter:
   - **Input Table:** `umkm.csv`
   - **Output Feature Class:** `umkm_simawang_pt` (di dalam file geodatabase proyek `.gdb`)
   - **X Field:** `longitude` *(bujur, ~100.5x)*
   - **Y Field:** `latitude` *(lintang, negatif ~-0.5x)*
   - **Coordinate System:** **`GCS_WGS_1984` (`EPSG:4326`)**
4. Klik **Run**. ArcGIS Pro otomatis memproyeksikan titik dari WGS 84 ke tampilan UTM Zone 47S.
5. Ulangi langkah 2–4 untuk **`landmarks.csv`** → beri nama output `landmarks_simawang_pt`.

> **Tip Pembaruan Data:** Jika ada koreksi CSV dari lapangan, jalankan ulang *XY Table To Point* ke nama feature class yang sama (*overwrite*) atau gunakan *Join / Replace Data Source* agar simbologi & label tidak perlu diatur ulang dari awal.

---

## 3. Memasang *Definition Query* (Filter Khusus Peta A0)

Peta A0 hanya menampilkan **UMKM unggulan/produktif** (dan landmark terpilih) agar bersih, lega, dan terbaca dari jarak 1–2 meter.

1. Klik kanan layer **`umkm_simawang_pt`** → **Properties → Definition Query**.
2. Klik **New definition query**, masukkan ekspresi SQL:
   ```sql
   tampil_di_a0 = 'Ya'
   ```
   *(Opsional jika memakai data survei final: tambahkan `AND status_data = 'Terverifikasi KKN'` sebagai pengaman ganda.)*
3. Klik **Apply → OK**.
4. Ulangi langkah 1–3 pada layer **`landmarks_simawang_pt`** dengan query yang sama:
   ```sql
   tampil_di_a0 = 'Ya'
   ```

**Cek cepat jumlah fitur pada data awal Fase 1:**
- `umkm.csv`: total **23** UMKM → yang tampil di A0 (`tampil_di_a0 = 'Ya'`): **16** UMKM.
- `landmarks.csv`: total **16** landmark → yang tampil di A0 (`tampil_di_a0 = 'Ya'`): **15** landmark (`LM-008 Mushalla Luak Payo` diset `Tidak` sebagai contoh penyaringan).

---

## 4. Palet Warna Hex & Hierarki Simbol Kartografi (100% Identik dengan WebGIS)

Seluruh kode warna hex di bawah ini **wajib sama persis** dengan `assets/js/config.js` agar pengunjung yang memindai QR Code dari dinding Kantor Wali Nagari langsung mengenali kategori warna yang sama di HP mereka.

**Cara memasukkan kode Hex di ArcGIS Pro:**  
Buka **Symbology** → **Unique Values** (field `kategori` untuk UMKM, field `kelompok` untuk Landmark) → klik simbol → tab **Properties → Layers** → klik kotak warna → **Color Properties...** → tempel kode di kolom **HEX #**.

### 4.1. Layer Utama — 6 Kategori UMKM (`umkm_simawang_pt`)

- **Hierarki visual:** **UTAMA** (paling menonjol, kontras tinggi, ramah buta warna).
- **Bentuk dasar:** **Lingkaran** (*circle*), border/outline **Putih `#FFFFFF`**.
- **Ukuran acuan:** Di WebGIS **32 px** (border 2,5 px). Di kanvas cetak A0, gunakan ukuran visual dominan yang setara, misalnya **9–11 pt** pada Peta Utama dan **11–13 pt** pada Inset Ombilin (sesuaikan setelah uji *zoom 100%* / cetak *proof*).
- **Penanda UMKM Unggulan:** Pada WebGIS, `tampil_di_a0 = 'Ya'` diberi ring emas **`#F59E0B`** + ikon bintang emas kanan atas. Pada Peta A0 (karena seluruh titik UMKM yang tampil memang unggulan), Anda dapat memakai ring luar emas tipis **`#F59E0B`** atau cukup border putih tegas agar tampilan tetap rapi.

| Kategori Baku (`kategori`) | Kode Hex | Nama Warna | Bentuk Simbol | Ikon / Piktogram (Putih `#FFFFFF`) |
|---|---|---|---|---|
| `Kuliner & Rumah Makan` | **`#C2410C`** | Terracotta / Oranye Bata | Lingkaran | Sendok-garpu |
| `Olahan Perikanan & Tani` | **`#0E7490`** | Biru Toska Danau | Lingkaran | Ikan |
| `Toko & Oleh-Oleh` | **`#1D4ED8`** | Biru Kobalt | Lingkaran | Tas belanja |
| `Kerajinan & Produksi` | **`#7E22CE`** | Ungu Tenun / Kerajinan | Lingkaran | Berlian / kerajinan |
| `Penginapan & Wisata` | **`#047857`** | Hijau Zamrud | Lingkaran | Gunung / matahari wisata |
| `Jasa & Lainnya` | **`#BE185D`** | Magenta Tua | Lingkaran | Kunci pas / jasa |

> *Catatan label UMKM:* Pasang label `nama_usaha` (font sans-serif tegas, ukuran 8–10 pt) dengan **Halo putih (`#FFFFFF`, 1,2–1,5 pt)** dan aktifkan **Maplex Label Engine** (*Place point labels around point* dengan prioritas anti-tabrakan tinggi). Hindari label yang saling menumpuk di koridor Pasar Ombilin—manfaatkan Inset Zoom-In Ombilin.

### 4.2. Layer Pendukung — 5 Kelompok Tempat Penting Nagari (`landmarks_simawang_pt`)

- **Hierarki visual:** **SEKUNDER** (patokan orientasi yang tenang/netral, tidak mengalahkan titik UMKM).
- **Bentuk dasar:** **Kotak Membulat** (*rounded square*), border/outline **Putih `#FFFFFF`**.
- **Ukuran acuan:** **~75–80% dari ukuran simbol UMKM** (di WebGIS: **24 px** vs **32 px** = 75%, border putih 2 px). Pada Peta A0, jika titik UMKM 10 pt, gunakan ukuran **7,5–8 pt** untuk titik Landmark.

| Kelompok Baku (`kelompok`) | Kode Hex | Nama Warna | Bentuk Simbol | Ikon / Piktogram (Putih `#FFFFFF`) |
|---|---|---|---|---|
| `Pemerintahan` | **`#334155`** | Slate Tua | Kotak membulat | Gedung balai |
| `Ibadah` | **`#4A5D4E`** | Hijau Abu Tenang (Sage Slate) | Kotak membulat | Kubah masjid |
| `Ekonomi` | **`#5C5346`** | Cokelat Abu Tenang (Warm Taupe) | Kotak membulat | Kios pasar |
| `Sejarah & Budaya` | **`#6D4C41`** | Cokelat Tanah Tua (Muted Umber) | Kotak membulat | Monumen menhir |
| `Layanan Dasar` | **`#475569`** | Biru Abu Tenang (Muted Steel) | Kotak membulat | Palang layanan (+) |

---

## 5. Strategi Batas 8 Jorong & Gaya Basemap Vektor Tematik Bersih

### 5.1. Strategi Data Batas 8 Jorong

| Jalur | Sumber Data | Cara Penyajian di A0 |
|---|---|---|
| **Jalur Utama (Disarankan)** | Batas luar **Nagari Simawang** dari **RBI BIG (Ina-Geoportal)** + batas poligon detail **8 Jorong** resmi dari Kantor Wali Nagari Simawang / Bappeda / BPS Tanah Datar | Garis batas luar nagari tebal tegas (hitam/abu tua *dash-dot-dot*); batas jorong garis putus-putus halus; arsiran pastel sangat lembut berbeda per jorong (atau putih bersih dengan label jorong besar di tengah). |
| **Jalur Fallback (Jika Poligon Jorong Belum Tersedia)** | Batas luar **Nagari Simawang** dari RBI BIG (atau sementara dari `data/geojson/simawang-boundary.geojson` saat masih pratinjau) | Tampilkan batas luar nagari secara tegas + **label tipografi jelas di pusat masing-masing 8 jorong** (gunakan titik `type = "jorong_label"` sebagai acuan posisi). Statistik per jorong tetap dihitung akurat dari kolom `jorong` di CSV. |

*Catatan yuridis:* Cantumkan kalimat singkat di panel sumber: *"Batas administrasi berfungsi sebagai referensi visual, bukan penetapan yuridis batas tanah/persil."*

### 5.2. Gaya Basemap "Vektor Tematik Bersih" + Kontur DEMNAS

Jangan memakai citra satelit ramai atau basemap berwarna gelap untuk Peta A0. Terapkan gaya **Vektor Tematik Bersih**:
- **Latar kanvas area daratan Nagari Simawang:** Cerah netral / krem kertas hangat **`#F6F4EE`** (selaras dengan mode **Lokal** di WebGIS) atau pastel sangat lembut; wilayah nagari tetangga (Balimbing, Kacang, III Koto, Bukit Kandung) diberi warna abu sangat pucat dengan opacity tipis agar mata langsung fokus ke Nagari Simawang.
- **Badan air:** Poligon **Danau Singkarak** dan aliran **Sungai Batang Ombilin** berwarna biru muda lembut (mis. `#B9D9E8` dengan garis tepi biru sedikit lebih tua), dilengkapi label miring (*italic*).
- **Jaringan jalan berhierarki:**
  - Jalan lintas/utama (*Jl. Padang Panjang–Solok*): lebih tebal, isian putih/kuning lembut dengan casing abu halus.
  - Jalan nagari/jorong: tipis dan halus agar tidak memotong label UMKM.
- **Garis kontur tipis (DEMNAS):**
  - Unduh DEMNAS area Tanah Datar → buat kontur di ArcGIS Pro (**Contour** tool) pada interval **25 m atau 50 m** (untuk pratinjau Fase 1, tersedia `data/geojson/simawang-contours.geojson` interval 50 m dari `250`–`600` m).
  - Beri warna cokelat muda sangat transparan (opacity 35–45%, ketebalan 0,35–0,6 pt untuk minor & 0,9 pt untuk indeks) sehingga relief perbukitan tetap terbaca tanpa mengganggu teks.

---

## 6. Tata Letak Landscape A0 (1189 × 841 mm)

1. Buka tab **Insert → New Layout → Custom Page Size**:
   - **Width:** `1189 mm`
   - **Height:** `841 mm` *(Landscape A0; ubah ke Portrait 841 × 1189 mm hanya jika bidang dinding pemasangan lebih cocok vertikal)*
2. Buat panduan **Safe Margin** minimal **25–30 mm** di keempat sisi luar kertas (*Rulers & Guides* pada `25–30 mm` dari tepi) agar tidak terpotong bibir bingkai pigura maupun tepi papan PVC.
3. Bagi bidang cetak dalam garis bingkai menjadi dua kolom proporsional:
   - **Kolom Kiri (~65–70% lebar):** **Peta Utama Nagari Simawang**.
   - **Kolom Kanan (~30–35% lebar):** **Panel Informasi** (7 blok tersusun rapi).

```text
+-------------------------------------------------------+---------------------------+
|                                                       | [1] KOP & JUDUL PETA      |
|                                                       |     Logo + Judul Resmi    |
|                                                       +---------------------------+
|                                                       | [2] ARAH UTARA & SKALA    |
|                                                       |     UTM 47S / WGS 84      |
|                 PETA UTAMA                            +---------------------------+
|           NAGARI SIMAWANG (8 JORONG)                  | [3] LEGENDA               |
|                                                       |  - 6 Kategori UMKM        |
|   - Batas Nagari & 8 Jorong                           |  - 5 Kelompok Landmark    |
|   - Jalan Utama/Lokal, Danau Singkarak, Btg. Ombilin  |  - Unsur Geografis        |
|   - Titik UMKM Unggulan (tampil_di_a0 = 'Ya')         +------------+--------------+
|   - Titik 5 Kelompok Tempat Penting Nagari            | [4a] INSET | [4b] INSET   |
|   - Garis Kontur Tipis & Grid Koordinat di Tepi       | ZOOM AREA  | LOKASI DI    |
|   - Kotak Penunjuk Area Inset Ombilin                 | OMBILIN    | TANAH DATAR  |
|                                                       +------------+--------------+
|                                                       | [5] STATISTIK RINGKAS     |
|                                                       |     A0 vs Total Website   |
|                                                       +------------+--------------+
|                                                       | [6] QR     | [7] SUMBER & |
|                                                       | CODE >=80mm| PENYUSUN KKN |
+-------------------------------------------------------+------------+--------------+
          (~65-70% lebar bidang cetak)                     (~30-35% lebar cetak)
```

### Checklist Isi Setiap Blok Layout
- **Peta Utama:** Aktifkan **Measured Grid (UTM Zone 47S)** dan/atau **Graticule (WGS 84)** di tepi bingkai peta utama; pasang **Extent Indicator** (kotak penunjuk merah/hitam tipis) untuk menandai cakupan Inset Ombilin.
- **`[1]` Kop & Judul Peta:** Logo Universitas Andalas & Kab. Tanah Datar/Nagari (bila resmi), judul tegas *"PETA UMKM & FASILITAS UTAMA NAGARI SIMAWANG"*, subjudul *"Kecamatan Rambatan, Kabupaten Tanah Datar, Provinsi Sumatera Barat"*.
- **`[2]` Arah Utara & Skala:** Panah utara kartografi tegas, **Skala Grafis metrik** + teks skala numerik (mis. `1 : 12.500`), keterangan proyeksi *"WGS 84 / UTM Zone 47S (EPSG:32747)"*.
- **`[3]` Legenda:** Urutan dari atas ke bawah: 6 Kategori UMKM Unggulan (lingkaran, warna persis Bagian 4.1) → 5 Kelompok Tempat Penting Nagari (kotak membulat, warna persis Bagian 4.2) → unsur geografis (batas nagari/jorong, jalan utama/lokal, sungai/danau, kontur).
- **`[4a]` Inset Zoom-In Jorong / Pasar Ombilin:** Skala lebih besar (mis. `1 : 4.000`–`1 : 5.000`) untuk mengurai kepadatan titik di koridor Pasar Ombilin & tepian Jl. Padang Panjang–Solok / Danau Singkarak *(dapat digeser/ditambah jika survei KKN menemukan klaster padat lain)*.
- **`[4b]` Inset Lokasi di Kab. Tanah Datar:** Memperlihatkan posisi Nagari Simawang (di-highlight warna kontras) dalam peta Kecamatan Rambatan / Kabupaten Tanah Datar beserta batas nagari tetangga (Utara: Balimbing, Selatan: Kacang / Kab. Solok, Barat: III Koto, Timur: Bukit Kandung).
- **`[5]` Statistik Ringkas:** Wajib mencantumkan dua angka berdampingan agar transparan:
  - Jumlah **UMKM Unggulan yang tampil di Peta A0** (`tampil_di_a0 = 'Ya'`), **dan**
  - **Total seluruh UMKM aktif** yang dapat diakses lengkap di Website WebGIS (mis. pada data awal Fase 1: *"16 UMKM Unggulan di A0 • 23 Total UMKM Aktif di Website"*), dilengkapi ringkasan per jorong / kategori serta jumlah tempat penting nagari.
- **`[6]` QR Code Besar:** Ukuran cetak **minimal 80 × 80 mm** (format vektor SVG atau PNG 300+ DPI, *quiet zone*/tepi putih cukup lebar di sekeliling QR). Beri keterangan tegas:  
  > *"Pindai untuk Peta Digital Interaktif, Seluruh UMKM Nagari Simawang & Navigasi Google Maps"*
- **`[7]` Sumber Data & Penyusun:** Cantumkan sumber batas/DEMNAS/survei lapangan KKN, tanggal/tahun pembuatan, nama tim KKN Mahasiswa Teknik Sipil Universitas Andalas, dan penafian singkat batas visual.

---

## 7. Release Gate Wajib Sebelum Cetak (Anti-QR Mati)

**Jangan pernah menempel QR Code sementara atau mencetak A0 sebelum seluruh tahapan berikut selesai berurutan:**

1. **Validasi Data 0 Error:** Seluruh titik survei Fase 2 di `umkm.csv` dan `landmarks.csv` berstatus `Terverifikasi KKN`. Jalankan `powershell -ExecutionPolicy Bypass -File scripts/build-geojson.ps1` → harus `VALIDASI BERHASIL` (`exit code 0`).
2. **Deploy URL Permanen:** Unggah & terbitkan Website WebGIS ke **URL final permanen** (GitHub Pages atau Cloudflare Pages).
3. **Uji Akses di HP:** Buka URL final lewat jaringan seluler di HP, pastikan peta cepat dimuat, banner pratinjau *"Mode Pratinjau..."* sudah **hilang**, semua filter & tombol Google Maps berfungsi.
4. **Generate & Tempel QR Code Final:** Buat QR Code dari **URL final aktif** tersebut (format SVG/PNG resolusi tinggi, kontras hitam pekat di atas latar putih), masukkan ke blok `[6]` layout ArcGIS Pro minimal **80 × 80 mm**.
5. **Uji Pindai Android & iOS:** Pindai langsung QR Code di layar (pada skala cetak 100%) dan pada cetakan uji menggunakan kamera HP **Android** maupun **iOS** dari jarak ±0,5–1 meter.
6. **Cetak Uji (*Proof*):** Cetak dulu bagian kritis (skala kecil A3/A4 atau *crop 1:1* area Ombilin + legenda + QR Code) untuk memeriksa ketajaman font, kontras warna, margin 25–30 mm, dan pemindaian QR Code sebelum mencetak penuh ukuran A0.

---

## 8. Ekspor PDF 300 DPI & Rekomendasi Cetak Fisik

### 8.1. Pengaturan Ekspor di ArcGIS Pro
Buka tab **Share → Export Layout**:
- **File Type:** **`PDF`** *(file master utama)*
- **Resolution:** **`300 DPI`** *(jangan di bawah 300 DPI)*
- **Color Depth:** 24-bit True Color (RGB atau CMYK sesuai arahan mesin cetak percetakan; cek *soft-proof* bila diminta CMYK)
- **Compression:** Image Quality **Best / Adaptive**
- **Fonts:** Centang **`Embed fonts`** (wajib agar tipografi tidak berubah di komputer percetakan!)
- **Cadangan Ekspor:** Simpan juga satu salinan **TIFF atau PNG 300 DPI** tanpa kompresi merusak (*lossless*) sebagai cadangan bila RIP mesin cetak percetakan kesulitan merender transparansi PDF.

### 8.2. Rekomendasi Bahan & Finishing Cetak Fisik (Indoor Kantor Wali Nagari)

| Opsi | Spesifikasi Bahan | Kelebihan | Catatan |
|---|---|---|---|
| **Rekomendasi Utama** | Cetak **Albatros / Luster** 300 DPI + **laminasi doff**, dipasang dalam **bingkai pigura minimalis (kaca/akrilik bening)** | Teks kecil sangat tajam, anti-silau lampu ruang kantor, tampilan paling resmi & tahan bertahun-tahun | Pastikan margin aman 25–30 mm tidak tertutup bibir pigura |
| **Alternatif Hemat Anggaran** | Cetak **Stiker Vinyl / Albatros laminasi doff**, ditempel rata pada **Papan PVC / Impraboard** | Kaku, ringan dipasang tanpa kaca, tetap tajam & anti-silau, biaya bingkai jauh lebih hemat | Hindari sudut papan terbentur saat pengiriman/pemasangan |
| **TIDAK Disarankan** | Spanduk / banner **flexi** standar | Tinta buram untuk teks kecil & grid koordinat, permukaan mudah bergelombang/silau, kurang resmi untuk pajangan tetap kantor | Hindari meski lebih murah |
