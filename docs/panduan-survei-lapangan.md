# Panduan Survei Lapangan & Pengisian Data Master
**Peta UMKM & Fasilitas Utama Nagari Simawang (Fase 1 → Fase 2 KKN)**

Dokumen ini menjadi panduan praktis bagi tim survei KKN untuk mengambil titik koordinat di lapangan, mengisi dua file tabel master CSV (`data/master/umkm.csv` dan `data/master/landmarks.csv`), serta menjalankan skrip validasi & konversi otomatis ke format GeoJSON untuk WebGIS maupun impor ke ArcGIS Pro.

> **Prinsip Satu Sumber Data (*Single Source of Truth*):**  
> Seluruh data cukup diedit di **dua file CSV** di folder `data/master/`. Jangan mengedit file hasil konversi di `data/geojson/` (`umkm.geojson`, `landmarks.geojson`, `bundle-data.js`) secara manual karena akan tertimpa setiap kali skrip dijalankan.

---

## 1. Batasan Privasi & Data yang Dikumpulkan

Sesuai ruang lingkup proyek (PRD Bagian 2 & 5.2), proyek ini menggunakan **Paket Inti Tanpa Foto + Koneksi Google Maps**.

- **Yang DICATAT:** Nama usaha/tempat, kategori/kelompok, status tampil di A0, jorong, produk utama / keterangan singkat, alamat patokan yang dikenal warga, koordinat GPS, tautan Google Maps (opsional), dan status verifikasi.
- **Yang TIDAK DICATAT / DILARANG dimasukkan:** Foto usaha/produk, daftar harga, nomor WhatsApp/telepon pribadi pemilik, nama pemilik, NIK, NIB, PIRT, maupun sertifikat halal.

---

## 2. Cara Mengambil Titik Koordinat di HP

Semua titik **wajib** diambil langsung di depan lokasi usaha/fasilitas menggunakan format **Decimal Degrees WGS 84 (`EPSG:4326`)**, dengan **minimal 5 angka di belakang koma** (akurasi posisi sekitar ±1–5 meter).

**Format contoh yang benar:**
- `latitude`: `-0.56145` (selalu **negatif** karena Nagari Simawang berada di sebelah selatan khatulistiwa)
- `longitude`: `100.57285` (selalu **positif** sekitar `100.5x`–`100.6x`)
- **Rentang valid sistem (bounding box Nagari Simawang):**
  - `latitude`: `-0.65` s.d. `-0.45`
  - `longitude`: `100.45` s.d. `100.70`

**Tips akurasi di lapangan:**
- Tunggu 10–15 detik di area terbuka depan lokasi usaha agar sinyal GPS stabil (akurasi ideal ≤ 5 m).
- Gunakan tanda **titik (`.`)** sebagai pemisah desimal, bukan koma (`,`).
- Pastikan tidak tertukar antara `latitude` (lintang, angka negatif `-0.5...`) dan `longitude` (bujur, angka `100.5...`).

### Opsi A — Google Maps (Paling Praktis)
1. Aktifkan **Lokasi / GPS** di HP dengan mode akurasi tinggi.
2. Berdiri di depan pintu/gerbang lokasi usaha atau fasilitas.
3. Buka **Google Maps**, lalu tekan tombol **Lokasi Saya** (ikon titik biru) dan tunggu titik stabil.
4. **Tekan dan tahan** layar tepat di titik biru hingga muncul pin merah (*Dropped pin*).
5. Geser panel bawah pin ke atas untuk melihat koordinat desimal (contoh: `-0.56145, 100.57285`) — ketuk angka koordinat untuk menyalinnya.
6. *Opsional:* Jika ingin menyimpan tautan langsung ke kolom `google_maps_url`, ketuk **Bagikan (*Share*) → Salin tautan** (berformat `https://...`). Jika dikosongkan, skrip otomatis membuat tautan Google Maps dari koordinat.

### Opsi B — GPS Essentials (Akurasi Tinggi Tanpa Internet)
1. Buka aplikasi **GPS Essentials** → menu **Settings → Units → Position format**, pilih **Decimal Degrees (`d.ddddd°`)** dan datum **WGS 84**.
2. Buka menu **Waypoints** → berdiri di depan lokasi, tunggu nilai akurasi satelit (*Accuracy*) mengecil (idealnya ≤ 5 m).
3. Ketuk ikon **+ (Tambah Waypoint)** → beri nama sesuai kode sementara (mis. `UMKM-024 Pangek Budi`).
4. Catat nilai *Latitude* dan *Longitude* minimal 5 digit di belakang koma (atau ekspor GPX/KML untuk rekap di laptop).

### Opsi C — SW Maps (Rekomendasi untuk Survei Banyak Titik Sekaligus)
1. Buat proyek baru di **SW Maps** dengan CRS **WGS 84 (`EPSG:4326`)**.
2. Tambahkan layer titik (mis. `Survei_UMKM` dan `Survei_Landmark`) dengan atribut `nama`, `kategori`, `jorong`, dan `produk`.
3. Di setiap lokasi, tunggu indikator GNSS menunjukkan akurasi terbaik, lalu ketuk **Record** (bisa menggunakan *Point Averaging* selama beberapa detik untuk hasil lebih presisi).
4. Setelah survei selesai, gunakan fitur **Export → CSV / Shapefile** agar data langsung rapi tanpa ketik ulang satu per satu.

---

## 3. Cara Mengisi File CSV Master

Dua file master yang dikelola tim KKN:
- `data/master/umkm.csv` — data seluruh UMKM aktif di 8 jorong (contoh Fase 1 saat ini: **23 baris**, 16 unggulan A0 & 7 khusus WebGIS).
- `data/master/landmarks.csv` — data 5 kelompok tempat penting nagari (contoh Fase 1 saat ini: **16 baris**, 15 tampil A0 & 1 tidak tampil A0).

### 3.1. Struktur Kolom `data/master/umkm.csv`

Urutan header wajib (huruf kecil & underscore persis seperti berikut):
```text
id,nama_usaha,kategori,tampil_di_a0,jorong,produk_utama,alamat_patokan,latitude,longitude,google_maps_url,status_data
```

| Nama Kolom | Wajib | Format / Nilai Baku | Keterangan |
|---|---|---|---|
| `id` | Ya | Unik, mis. `UMKM-001`, `UMKM-002`, ... | Tidak boleh ada `id` ganda |
| `nama_usaha` | Ya | Teks | Nama usaha yang dikenal warga |
| `kategori` | Ya | 1 dari 6 kategori baku *(Bagian 3.3)* | Harus sama persis (peka huruf besar/kecil) |
| `tampil_di_a0` | Ya | `Ya` atau `Tidak` | `Ya` = tampil di Peta A0 & WebGIS; `Tidak` = WebGIS saja |
| `jorong` | Ya | 1 dari 8 jorong baku *(Bagian 3.3)* | Harus sama persis (peka huruf besar/kecil) |
| `produk_utama` | Ya | Teks ringkas | Contoh: `Pangek Sasau, Ikan Bilih Balado` |
| `alamat_patokan` | Ya | Teks ringkas | Patokan lokal, mis. `Dekat Jembatan Ombilin` |
| `latitude` | Ya | Desimal titik (`.`), min. 5 digit desimal | Rentang valid: `-0.65` s.d. `-0.45` |
| `longitude` | Ya | Desimal titik (`.`), min. 5 digit desimal | Rentang valid: `100.45` s.d. `100.70` |
| `google_maps_url` | Opsional | URL `http://` atau `https://`, atau **kosong** | Bila kosong, otomatis diisi `https://www.google.com/maps/search/?api=1&query={lat},{lon}` |
| `status_data` | Ya | `Sampel Awal` atau `Terverifikasi KKN` | Ganti ke `Terverifikasi KKN` setelah cek lapangan |

**Contoh baris valid `umkm.csv`:**
```csv
UMKM-001,RM & Restoran Angin Santai,Kuliner & Rumah Makan,Ya,Ombilin,"Pangek Sasau, Ikan Bilih Balado, Masakan Minang","Jl. Padang Panjang–Solok, tepi Danau Singkarak Ombilin",-0.56145,100.57285,,Sampel Awal
UMKM-002,RM Surya Indah,Kuliner & Rumah Makan,Ya,Ombilin,"Pangek Sasau Simawang, Gulai Ikan Danau","Jl. Padang Panjang–Solok, dekat Jembatan Ombilin",-0.56022,100.57395,"https://www.google.com/maps/search/?api=1&query=-0.56022,100.57395",Sampel Awal
UMKM-009,Warung Harian Mak Etek,Toko & Oleh-Oleh,Tidak,Pincuran Gadang,"Sembako, kebutuhan harian, gas elpiji",Simpang Tiga Jorong Pincuran Gadang,-0.54980,100.59610,,Sampel Awal
```

> **Perhatikan tanda kutip ganda (`"`):** Jika isi sel seperti `produk_utama` atau `alamat_patokan` mengandung tanda koma, Google Sheets / Excel akan otomatis membungkus teks tersebut dengan tanda kutip ganda saat diekspor ke CSV. Jika mengedit di Notepad/VS Code, bungkus sendiri dengan `"..."`.

### 3.2. Struktur Kolom `data/master/landmarks.csv`

Urutan header wajib:
```text
id,nama_tempat,kelompok,jorong,keterangan_singkat,alamat_patokan,latitude,longitude,google_maps_url,tampil_di_a0,status_data
```

| Nama Kolom | Wajib | Format / Nilai Baku | Keterangan |
|---|---|---|---|
| `id` | Ya | Unik, mis. `LM-001`, `LM-002`, ... | Tidak boleh ada `id` ganda |
| `nama_tempat` | Ya | Teks | Nama fasilitas/tempat penting nagari |
| `kelompok` | Ya | 1 dari 5 kelompok baku *(Bagian 3.3)* | Harus sama persis (peka huruf besar/kecil) |
| `jorong` | Ya | 1 dari 8 jorong baku *(Bagian 3.3)* | Harus sama persis (peka huruf besar/kecil) |
| `keterangan_singkat` | Ya | Teks ringkas | Fungsi/peran singkat fasilitas |
| `alamat_patokan` | Ya | Teks ringkas | Patokan lokasi yang mudah dikenali |
| `latitude` | Ya | Desimal titik (`.`), min. 5 digit desimal | Rentang valid: `-0.65` s.d. `-0.45` |
| `longitude` | Ya | Desimal titik (`.`), min. 5 digit desimal | Rentang valid: `100.45` s.d. `100.70` |
| `google_maps_url` | Opsional | URL `http://` atau `https://`, atau **kosong** | Bila kosong, otomatis diisi skrip dari koordinat |
| `tampil_di_a0` | Ya | `Ya` atau `Tidak` | Default `Ya`; isi `Tidak` jika area di A0 terlalu rapat |
| `status_data` | Ya | `Sampel Awal` atau `Terverifikasi KKN` | Ganti ke `Terverifikasi KKN` setelah cek lapangan |

**Contoh baris valid `landmarks.csv`:**
```csv
LM-001,Kantor Wali Nagari Simawang,Pemerintahan,Koto Gadang,Pusat administrasi dan pelayanan pemerintahan Nagari Simawang,"Jl. Utama Nagari Simawang, Jorong Koto Gadang",-0.56330,100.60480,"https://www.google.com/maps/search/?api=1&query=-0.56330,100.60480",Ya,Sampel Awal
LM-003,Pasar Ombilin,Ekonomi,Ombilin,Pusat ekonomi dan perdagangan tepian Danau Singkarak,"Jl. Padang Panjang–Solok, Jorong Ombilin",-0.55975,100.57480,"https://www.google.com/maps/search/?api=1&query=-0.55975,100.57480",Ya,Sampel Awal
LM-008,Mushalla Luak Payo,Ibadah,Pincuran Gadang,Mushalla utama dan tempat pengajian Jorong Pincuran Gadang,"Jorong Pincuran Gadang, dekat simpang surau",-0.54840,100.59450,,Tidak,Sampel Awal
```

### 3.3. Daftar Nilai Baku (Peka Huruf Besar/Kecil — *Case-Sensitive*)

Skrip validator menolak baris jika ejaan, spasi, atau huruf besar/kecil berbeda walau satu karakter.

**8 Jorong Baku (`jorong`):**
1. `Ombilin`
2. `Pincuran Gadang`
3. `Batulimbak` *(tanpa spasi, bukan `Batu Limbak`)*
4. `Padang Data`
5. `Koto Gadang`
6. `Baduih`
7. `Darek`
8. `Piliang Bendang`

**6 Kategori Baku UMKM (`kategori`):**
1. `Kuliner & Rumah Makan`
2. `Olahan Perikanan & Tani`
3. `Toko & Oleh-Oleh`
4. `Kerajinan & Produksi`
5. `Penginapan & Wisata`
6. `Jasa & Lainnya`

**5 Kelompok Baku Tempat Penting (`kelompok`):**
1. `Pemerintahan`
2. `Ibadah`
3. `Ekonomi`
4. `Sejarah & Budaya`
5. `Layanan Dasar`

**Nilai Baku Pilihan Lainnya:**
- `tampil_di_a0`: `Ya` atau `Tidak`
- `status_data`: `Sampel Awal` atau `Terverifikasi KKN`

---

## 4. Peringatan Penting: Locale Excel Indonesia & Encoding UTF-8

Kesalahan paling sering terjadi saat mengedit CSV di Microsoft Excel pada laptop Windows berbahasa Indonesia:
1. Excel mengganti pemisah kolom koma (`,`) menjadi **titik koma (`;`)**.
2. Excel mengganti tanda desimal titik (`.`) menjadi **koma (`,`)**, sehingga `-0.56145` berubah menjadi `-0,56145` atau dibaca sebagai teks ribuan.
3. Excel menyimpan dengan encoding lama (ANSI) sehingga karakter seperti tanda pisah `–` (*en-dash*) rusak menjadi ``.

### Cara Aman #1 — Gunakan Google Sheets (Paling Direkomendasikan)
1. Unggah `umkm.csv` / `landmarks.csv` ke Google Drive → buka dengan **Google Sheets**.
2. Buka menu **File → Settings → Locale** → pilih **United States** (agar pemisah desimal tetap **titik `.`**).
3. Pastikan kolom `latitude` dan `longitude` diformat sebagai **Plain Text** atau angka dengan titik desimal (minimal 5 desimal).
4. Setelah selesai mengedit, pilih **File → Download → Comma Separated Values (.csv)**. File dari Google Sheets otomatis ber-encoding **UTF-8** dan berpemisah **koma (`,`)**.
5. Timpa file di `data/master/`.

### Cara Aman #2 — Microsoft Excel
1. Jangan langsung *double-click* CSV jika Excel langsung merusak kolom/angka. Gunakan tab **Data → From Text/CSV**, pilih **File Origin: `65001: Unicode (UTF-8)`**, **Delimiter: `Comma`**.
2. Sebelum mengedit angka koordinat, atur di **File → Options → Advanced**: matikan *Use system separators*, lalu isi **Decimal separator: `.`** dan **Thousands separator: `,`**.
3. Saat menyimpan, pilih **Save As → `CSV UTF-8 (Comma delimited) (*.csv)`**.
4. **Cek cepat sebelum menjalankan skrip:** Klik kanan file CSV → **Open with → Notepad**. Pastikan baris pertama dipisahkan tanda **koma (`,`)**, bukan titik koma (`;`), dan koordinat memakai **titik (`.`)** seperti `-0.56145,100.57285`.

---

## 5. Kriteria Menentukan `tampil_di_a0` & `status_data`

### 5.1. Kriteria `tampil_di_a0 = Ya` vs `Tidak` (UMKM)

Tujuan pemisahan ini adalah menjaga **Peta Cetak A0** tetap bersih dan mudah dibaca dari jarak 1–2 meter di Kantor Wali Nagari, sementara **Website WebGIS** tetap menampung 100% UMKM aktif.

| Nilai `tampil_di_a0` | Kriteria Praktis | Contoh Usaha |
|---|---|---|
| **`Ya`** *(Tampil di A0 & WebGIS, diberi lencana **UMKM Unggulan** di Web)* | UMKM unggulan, khas lokal, bernilai tambah produksi, atau berorientasi pengunjung/wisata luar daerah | Kuliner khas (**Pangek Sasau**), rumah makan tepi danau, olahan **Ikan Bilih**, produksi keripik/rangginang/gula aren/kopi, toko oleh-oleh, kerajinan/anyaman/bordir/mebel, penginapan/homestay/wisata danau |
| **`Tidak`** *(Hanya tampil di WebGIS)* | Usaha kebutuhan harian warga sekitar atau jasa umum yang jumlahnya banyak dan mudah membuat peta A0 penuh sesak | Warung kelontong/sembako harian, kios pulsa/token listrik, bengkel motor, tambal ban, jahit/permak rumahan, pangkas rambut, servis elektronik |

Untuk **`landmarks.csv`**, sebagian besar tempat penting utama diisi `tampil_di_a0 = Ya`. Ubah ke `Tidak` hanya jika sebuah fasilitas sekunder berada terlalu rapat dengan fasilitas lain di peta A0 (misalnya mushalla kecil yang menempel pada titik lain di skala A0).

### 5.2. Mengubah `status_data` dari Fase 1 ke Fase 2

- **Fase 1 (`Sampel Awal`):** Digunakan pada seluruh data awal hasil penelusuran internet sebelum disurvei langsung di lapangan.
- **Fase 2 (`Terverifikasi KKN`):** Ubah menjadi `Terverifikasi KKN` **hanya** setelah titik koordinat dicek langsung di lapangan, nama usaha/produk dipastikan masih aktif, dan kategori/jorong sudah benar.
- **Hapus baris sampel fiktif/tidak ditemukan:** Jika ada titik Fase 1 yang ternyata tidak ada di lapangan, hapus baris tersebut sebelum rilis final (rapikan ulang penomoran `id` hanya jika belum dipublikasikan; jangan pernah mengubah `id` duplikat).

---

## 6. Menjalankan Skrip Validator & Konverter

Skrip `scripts/build-geojson.ps1` berjalan murni di **Windows PowerShell 5.1** (tidak memerlukan instalasi Node.js maupun Python).

### 6.1. Perintah Standar
Buka **PowerShell** atau **Terminal** di folder utama proyek (`Peta KKN`), lalu jalankan:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-geojson.ps1
```

Skrip dapat dijalankan dari folder kerja mana pun karena path internal diselesaikan otomatis relatif dari lokasi skrip (`$PSScriptRoot`).

**Parameter opsional (berguna saat uji coba dengan file CSV cadangan):**
- `-UmkmCsv <path>` — default: `data/master/umkm.csv`
- `-LandmarksCsv <path>` — default: `data/master/landmarks.csv`
- `-BoundaryGeoJson <path>` — default: `data/geojson/simawang-boundary.geojson`
- `-ContoursGeoJson <path>` — default: `data/geojson/simawang-contours.geojson`
- `-OutputDir <path>` — default: `data/geojson`

### 6.2. Cara Membaca Output Skrip

**1. Jika berhasil (`exit code 0`):**
```text
VALIDASI BERHASIL — Semua data memenuhi skema PRD Bagian 5.
  UMKM      : 23 fitur (16 unggulan A0, 16 URL auto-generated)
  Landmark  : 16 fitur (15 tampil A0, 12 URL auto-generated)
  Boundary  : 15 fitur
  Contours  : 8 fitur

File output (UTF-8 tanpa BOM):
  - ...\data\geojson\umkm.geojson
  - ...\data\geojson\landmarks.geojson
  - ...\data\geojson\bundle-data.js
```

**2. Jika muncul peringatan (`[WARN]` — tidak menggagalkan proses):**
- Biasanya berarti ada koordinat dengan **kurang dari 5 angka di belakang koma**. Perbaiki di lapangan/CSV bila memungkinkan agar posisi tetap akurat ≤ 5 meter.

**3. Jika validasi gagal (`[ERROR]` — `exit code 1`):**
Skrip menampilkan nomor baris & kolom yang bermasalah lalu **membatalkan penulisan output** sehingga file GeoJSON lama tetap aman tidak rusak.

| Contoh Pesan Error | Penyebab Umum | Cara Perbaikan |
|---|---|---|
| `Kolom wajib '...' kosong.` | Sel wajib terlewat atau hanya berisi spasi | Isi data sesuai baris survei |
| `ID duplikat ditemukan: 'UMKM-005'.` | Dua baris memakai kode `id` yang sama | Beri nomor unik berikutnya |
| `'kategori' tidak baku` / `'kelompok' tidak baku` | Typo, spasi berlebih, atau huruf besar/kecil berbeda | Salin persis dari daftar baku Bagian 3.3 |
| `'jorong' tidak baku` | Menulis `Batu Limbak` bukan `Batulimbak` | Gunakan `Batulimbak` (dan ejaan baku lainnya) |
| `'tampil_di_a0' tidak baku` | Menulis `ya`/`tidak` atau `TRUE`/`FALSE` | Ganti ke `Ya` atau `Tidak` |
| `'status_data' tidak baku` | Salah ejaan status verifikasi | Ganti ke `Sampel Awal` atau `Terverifikasi KKN` |
| Koordinat di luar rentang `[-0.65, -0.45]` / `[100.45, 100.70]` | `lat` & `lon` tertukar, lupa tanda minus `-`, atau memakai koma desimal | Perbaiki tanda & urutan (`latitude` negatif, `longitude` ~`100.5x`) |

### 6.3. Memastikan Banner Pratinjau Otomatis Hilang

Website WebGIS menampilkan banner:
> *"Mode Pratinjau — Data Awal/Sampel, Menunggu Verifikasi Survei KKN"*

Banner ini **muncul otomatis** selama masih ada **satu saja** fitur di `umkm.geojson` atau `landmarks.geojson` dengan `status_data = "Sampel Awal"`.

Untuk memastikannya **hilang otomatis** menjelang rilis final / cetak A0:
1. Pastikan seluruh baris di `data/master/umkm.csv` dan `data/master/landmarks.csv` sudah diubah menjadi `Terverifikasi KKN`.
2. Jalankan ulang `powershell -ExecutionPolicy Bypass -File scripts/build-geojson.ps1` sampai muncul `VALIDASI BERHASIL` (0 error).
3. Buka ulang `index.html` di browser (tekan `Ctrl + F5` untuk hard refresh) dan pastikan banner kuning/pratinjau **sudah tidak tampil** sebelum website di-deploy permanen dan QR Code dibuat.
