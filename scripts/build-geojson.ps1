<#
.SYNOPSIS
    Validasi dan konversi CSV master (UMKM & Tempat Penting Nagari Simawang) menjadi GeoJSON dan bundle-data.js.

.DESCRIPTION
    Skrip murni Windows PowerShell 5.1 (tanpa dependensi Node.js / Python).
    Membaca data/master/umkm.csv dan data/master/landmarks.csv (UTF-8),
    melakukan validasi ketat sesuai PRD Bagian 5, auto-generate google_maps_url
    bila kosong, lalu menulis file UTF-8 (tanpa BOM):
      - data/geojson/umkm.geojson
      - data/geojson/landmarks.geojson
      - data/geojson/bundle-data.js (window.SIMAWANG_DATA untuk fallback file://)

.PARAMETER UmkmCsv
    Path opsional ke file CSV UMKM (default: <repo>/data/master/umkm.csv).

.PARAMETER LandmarksCsv
    Path opsional ke file CSV tempat penting/landmark (default: <repo>/data/master/landmarks.csv).

.PARAMETER BoundaryGeoJson
    Path opsional ke file GeoJSON batas Nagari Simawang (default: <repo>/data/geojson/simawang-boundary.geojson).

.PARAMETER ContoursGeoJson
    Path opsional ke file GeoJSON kontur elevasi (default: <repo>/data/geojson/simawang-contours.geojson).

.PARAMETER OutputDir
    Path opsional ke direktori output GeoJSON & bundle-data.js (default: <repo>/data/geojson).

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File scripts/build-geojson.ps1
#>
[CmdletBinding()]
param(
    [string]$UmkmCsv,
    [string]$LandmarksCsv,
    [string]$BoundaryGeoJson,
    [string]$ContoursGeoJson,
    [string]$OutputDir
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$ScriptDir = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
$RepoRoot = Split-Path -Parent $ScriptDir

if ([string]::IsNullOrWhiteSpace($UmkmCsv)) {
    $UmkmCsv = Join-Path $RepoRoot 'data\master\umkm.csv'
}
if ([string]::IsNullOrWhiteSpace($LandmarksCsv)) {
    $LandmarksCsv = Join-Path $RepoRoot 'data\master\landmarks.csv'
}
$BoundaryGeoJson = if ([string]::IsNullOrWhiteSpace($BoundaryGeoJson)) { Join-Path $RepoRoot 'data\geojson\simawang-boundary.geojson' } else { $BoundaryGeoJson }
$ContoursGeoJson = if ([string]::IsNullOrWhiteSpace($ContoursGeoJson)) { Join-Path $RepoRoot 'data\geojson\simawang-contours.geojson' } else { $ContoursGeoJson }
$AtlasGeoJson = Join-Path $RepoRoot 'data\geojson\rambatan-atlas.geojson'
if ([string]::IsNullOrWhiteSpace($OutputDir)) {
    $OutputDir = Join-Path $RepoRoot 'data\geojson'
}

$InvariantCulture = [System.Globalization.CultureInfo]::InvariantCulture
$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)

# Daftar nilai baku sesuai PRD Bagian 5
$ValidJorong = @(
    'Ombilin',
    'Pincuran Gadang',
    'Batulimbak',
    'Padang Data',
    'Koto Gadang',
    'Baduih',
    'Darek',
    'Piliang Bendang'
)

$ValidKategoriUmkm = @(
    'Kuliner & Rumah Makan',
    'Olahan Perikanan & Tani',
    'Toko & Oleh-Oleh',
    'Kerajinan & Produksi',
    'Penginapan & Wisata',
    'Jasa & Lainnya'
)

$ValidKelompokLandmark = @(
    'Pemerintahan',
    'Ibadah',
    'Ekonomi',
    'Sejarah & Budaya',
    'Layanan Dasar'
)

$ValidYaTidak = @('Ya', 'Tidak')
$ValidStatusData = @('Sampel Awal', 'Terverifikasi KKN')

# Batas koordinat Nagari Simawang (WGS 84) sesuai PRD Bagian 5.2
$MinLat = -0.65
$MaxLat = -0.45
$MinLon = 100.45
$MaxLon = 100.70

$UmkmRequiredHeaders = @(
    'id', 'nama_usaha', 'kategori', 'tampil_di_a0', 'jorong',
    'produk_utama', 'alamat_patokan', 'latitude', 'longitude',
    'google_maps_url', 'status_data'
)

$LandmarkRequiredHeaders = @(
    'id', 'nama_tempat', 'kelompok', 'jorong', 'keterangan_singkat',
    'alamat_patokan', 'latitude', 'longitude', 'google_maps_url',
    'tampil_di_a0', 'status_data'
)

$Errors = New-Object System.Collections.Generic.List[string]
$Warnings = New-Object System.Collections.Generic.List[string]

function Test-ExactMatch {
    param(
        [string]$Value,
        [string[]]$AllowedValues
    )
    foreach ($allowed in $AllowedValues) {
        if ([string]::Equals($Value, $allowed, [System.StringComparison]::Ordinal)) {
            return $true
        }
    }
    return $false
}

function Get-DecimalPlaces {
    param([string]$NumberText)
    $trimmed = $NumberText.Trim()
    $dotIdx = $trimmed.IndexOf('.')
    if ($dotIdx -lt 0) { return 0 }
    return ($trimmed.Length - $dotIdx - 1)
}

function Read-CsvHeaders {
    param([string]$FilePath)
    $reader = New-Object System.IO.StreamReader($FilePath, [System.Text.Encoding]::UTF8, $true)
    try {
        while (-not $reader.EndOfStream) {
            $line = $reader.ReadLine()
            if (-not [string]::IsNullOrWhiteSpace($line)) {
                # Hapus BOM jika ada di karakter pertama
                if ($line.Length -gt 0 -and [int]$line[0] -eq 0xFEFF) {
                    $line = $line.Substring(1)
                }
                return @($line -split ',' | ForEach-Object { $_.Trim().Trim('"') })
            }
        }
        return @()
    } finally {
        $reader.Close()
    }
}

function Read-CsvRows {
    param(
        [string]$FilePath,
        [string]$Label,
        [string[]]$RequiredHeaders
    )
    if (-not (Test-Path -LiteralPath $FilePath -PathType Leaf)) {
        $Errors.Add("[$Label] File tidak ditemukan: $FilePath")
        return @()
    }

    $headers = @(Read-CsvHeaders -FilePath $FilePath)
    $missingHeaders = @()
    foreach ($req in $RequiredHeaders) {
        if (-not (Test-ExactMatch -Value $req -AllowedValues $headers)) {
            $missingHeaders += $req
        }
    }
    if ($missingHeaders.Count -gt 0) {
        $Errors.Add("[$Label] Kolom wajib hilang atau tidak sesuai di '$FilePath': $($missingHeaders -join ', ')")
        return @()
    }

    # Import-Csv PS 5.1 dengan UTF-8 eksplisit
    $rows = @(Import-Csv -LiteralPath $FilePath -Encoding UTF8)
    if ($rows.Count -eq 0) {
        $Errors.Add("[$Label] File CSV kosong (tidak ada baris data): $FilePath")
    }
    return $rows
}

function Validate-Coordinate {
    param(
        [string]$RawLat,
        [string]$RawLon,
        [string]$Context,
        [ref]$LatOut,
        [ref]$LonOut
    )
    $ok = $true
    $latVal = 0.0
    $lonVal = 0.0
    $numStyle = [System.Globalization.NumberStyles]::Float

    if ([string]::IsNullOrWhiteSpace($RawLat)) {
        $Errors.Add("$Context : 'latitude' wajib diisi.")
        $ok = $false
    } elseif (-not [double]::TryParse($RawLat.Trim(), $numStyle, $InvariantCulture, [ref]$latVal)) {
        $Errors.Add("$Context : 'latitude' bukan angka desimal valid (gunakan titik '.' sebagai pemisah desimal): '$RawLat'.")
        $ok = $false
    } else {
        if ($latVal -lt $MinLat -or $latVal -gt $MaxLat) {
            $Errors.Add("$Context : 'latitude' ($RawLat) berada di luar batas Nagari Simawang [$MinLat s.d. $MaxLat].")
            $ok = $false
        }
        $latDecimals = Get-DecimalPlaces -NumberText $RawLat
        if ($latDecimals -lt 5) {
            $Warnings.Add("$Context : 'latitude' ($RawLat) memiliki kurang dari 5 angka desimal ($latDecimals digit). Disarankan min. 5 digit.")
        }
    }

    if ([string]::IsNullOrWhiteSpace($RawLon)) {
        $Errors.Add("$Context : 'longitude' wajib diisi.")
        $ok = $false
    } elseif (-not [double]::TryParse($RawLon.Trim(), $numStyle, $InvariantCulture, [ref]$lonVal)) {
        $Errors.Add("$Context : 'longitude' bukan angka desimal valid (gunakan titik '.' sebagai pemisah desimal): '$RawLon'.")
        $ok = $false
    } else {
        if ($lonVal -lt $MinLon -or $lonVal -gt $MaxLon) {
            $Errors.Add("$Context : 'longitude' ($RawLon) berada di luar batas Nagari Simawang [$MinLon s.d. $MaxLon].")
            $ok = $false
        }
        $lonDecimals = Get-DecimalPlaces -NumberText $RawLon
        if ($lonDecimals -lt 5) {
            $Warnings.Add("$Context : 'longitude' ($RawLon) memiliki kurang dari 5 angka desimal ($lonDecimals digit). Disarankan min. 5 digit.")
        }
    }

    $LatOut.Value = $latVal
    $LonOut.Value = $lonVal
    return $ok
}

function Resolve-GoogleMapsUrl {
    param(
        [string]$RawUrl,
        [string]$LatText,
        [string]$LonText,
        [string]$Context
    )
    $trimmed = if ($null -eq $RawUrl) { '' } else { $RawUrl.Trim() }
    if ([string]::IsNullOrEmpty($trimmed)) {
        return "https://www.google.com/maps/search/?api=1&query=$LatText,$LonText"
    }
    if (-not ($trimmed.StartsWith('https://', [System.StringComparison]::OrdinalIgnoreCase) -or
              $trimmed.StartsWith('http://', [System.StringComparison]::OrdinalIgnoreCase))) {
        $Errors.Add("$Context : 'google_maps_url' harus diawali 'https://' atau 'http://' (atau dikosongkan untuk auto-generate): '$trimmed'.")
    }
    return $trimmed
}

function ConvertTo-CleanJson {
    param(
        [Parameter(Mandatory = $true)]$Object,
        [int]$Depth = 15,
        [switch]$Compress
    )
    if ($Compress) {
        $json = $Object | ConvertTo-Json -Depth $Depth -Compress
    } else {
        $json = $Object | ConvertTo-Json -Depth $Depth
    }
    # Kembalikan escape karakter umum dari PS 5.1 agar URL & tanda kutip mudah dibaca
    $json = $json.Replace('\u0026', '&').Replace('\u0027', "'")
    return $json
}

function Get-PropValue {
    param($Row, [string]$Name)
    $prop = $Row.PSObject.Properties[$Name]
    if ($null -eq $prop -or $null -eq $prop.Value) { return '' }
    return ([string]$prop.Value).Trim()
}

Write-Host '=== Validasi & Konversi Data Spasial Nagari Simawang ===' -ForegroundColor Cyan
Write-Host "UMKM CSV      : $UmkmCsv"
Write-Host "Landmarks CSV : $LandmarksCsv"
Write-Host "Output Dir    : $OutputDir"
Write-Host ''

# 1. Baca & validasi UMKM
$umkmRows = @(Read-CsvRows -FilePath $UmkmCsv -Label 'UMKM' -RequiredHeaders $UmkmRequiredHeaders)
$umkmIds = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
$umkmFeatures = New-Object System.Collections.Generic.List[object]
$umkmAutoUrlCount = 0

for ($i = 0; $i -lt $umkmRows.Count; $i++) {
    $row = $umkmRows[$i]
    $rowNum = $i + 2 # termasuk baris header
    $id = Get-PropValue $row 'id'
    $ctx = "[UMKM baris $rowNum$(if ($id) { " / $id" })]"

    $namaUsaha = Get-PropValue $row 'nama_usaha'
    $kategori = Get-PropValue $row 'kategori'
    $tampilDiA0 = Get-PropValue $row 'tampil_di_a0'
    $jorong = Get-PropValue $row 'jorong'
    $produkUtama = Get-PropValue $row 'produk_utama'
    $alamatPatokan = Get-PropValue $row 'alamat_patokan'
    $rawLat = Get-PropValue $row 'latitude'
    $rawLon = Get-PropValue $row 'longitude'
    $rawGmaps = Get-PropValue $row 'google_maps_url'
    $statusData = Get-PropValue $row 'status_data'

    # Cek kolom wajib tidak kosong
    $requiredCheck = [ordered]@{
        'id'             = $id
        'nama_usaha'     = $namaUsaha
        'kategori'       = $kategori
        'tampil_di_a0'   = $tampilDiA0
        'jorong'         = $jorong
        'produk_utama'   = $produkUtama
        'alamat_patokan' = $alamatPatokan
        'status_data'    = $statusData
    }
    foreach ($entry in $requiredCheck.GetEnumerator()) {
        if ([string]::IsNullOrWhiteSpace($entry.Value)) {
            $Errors.Add("$ctx : Kolom wajib '$($entry.Key)' kosong.")
        }
    }

    # Cek duplikat ID
    if (-not [string]::IsNullOrWhiteSpace($id)) {
        if (-not $umkmIds.Add($id)) {
            $Errors.Add("$ctx : ID duplikat ditemukan: '$id'.")
        }
    }

    # Cek nilai baku
    if (-not [string]::IsNullOrWhiteSpace($kategori) -and -not (Test-ExactMatch -Value $kategori -AllowedValues $ValidKategoriUmkm)) {
        $Errors.Add("$ctx : 'kategori' tidak baku: '$kategori'. Nilai sah: $($ValidKategoriUmkm -join ' | ')")
    }
    if (-not [string]::IsNullOrWhiteSpace($jorong) -and -not (Test-ExactMatch -Value $jorong -AllowedValues $ValidJorong)) {
        $Errors.Add("$ctx : 'jorong' tidak baku: '$jorong'. Nilai sah: $($ValidJorong -join ' | ')")
    }
    if (-not [string]::IsNullOrWhiteSpace($tampilDiA0) -and -not (Test-ExactMatch -Value $tampilDiA0 -AllowedValues $ValidYaTidak)) {
        $Errors.Add("$ctx : 'tampil_di_a0' tidak baku: '$tampilDiA0'. Nilai sah: Ya | Tidak")
    }
    if (-not [string]::IsNullOrWhiteSpace($statusData) -and -not (Test-ExactMatch -Value $statusData -AllowedValues $ValidStatusData)) {
        $Errors.Add("$ctx : 'status_data' tidak baku: '$statusData'. Nilai sah: Sampel Awal | Terverifikasi KKN")
    }

    # Validasi koordinat
    $latVal = 0.0
    $lonVal = 0.0
    $coordOk = Validate-Coordinate -RawLat $rawLat -RawLon $rawLon -Context $ctx -LatOut ([ref]$latVal) -LonOut ([ref]$lonVal)

    $latStr = if ($coordOk) { $rawLat } else { '' }
    $lonStr = if ($coordOk) { $rawLon } else { '' }
    $gmapsUrl = Resolve-GoogleMapsUrl -RawUrl $rawGmaps -LatText $latStr -LonText $lonStr -Context $ctx
    if ([string]::IsNullOrWhiteSpace($rawGmaps) -and $coordOk) {
        $umkmAutoUrlCount++
    }

    if ($coordOk) {
        $feature = [ordered]@{
            type       = 'Feature'
            properties = [ordered]@{
                id              = $id
                nama_usaha      = $namaUsaha
                kategori        = $kategori
                tampil_di_a0    = $tampilDiA0
                jorong          = $jorong
                produk_utama    = $produkUtama
                alamat_patokan  = $alamatPatokan
                latitude        = [double]::Parse($latVal.ToString('G17', $InvariantCulture), $InvariantCulture)
                longitude       = [double]::Parse($lonVal.ToString('G17', $InvariantCulture), $InvariantCulture)
                google_maps_url = $gmapsUrl
                status_data     = $statusData
            }
            geometry   = [ordered]@{
                type        = 'Point'
                coordinates = @($lonVal, $latVal)
            }
        }
        $umkmFeatures.Add($feature)
    }
}

# 2. Baca & validasi Landmarks
$landmarkRows = @(Read-CsvRows -FilePath $LandmarksCsv -Label 'LANDMARK' -RequiredHeaders $LandmarkRequiredHeaders)
$landmarkIds = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
$landmarkFeatures = New-Object System.Collections.Generic.List[object]
$landmarkAutoUrlCount = 0

for ($i = 0; $i -lt $landmarkRows.Count; $i++) {
    $row = $landmarkRows[$i]
    $rowNum = $i + 2
    $id = Get-PropValue $row 'id'
    $ctx = "[LANDMARK baris $rowNum$(if ($id) { " / $id" })]"

    $namaTempat = Get-PropValue $row 'nama_tempat'
    $kelompok = Get-PropValue $row 'kelompok'
    $jorong = Get-PropValue $row 'jorong'
    $keterangan = Get-PropValue $row 'keterangan_singkat'
    $alamatPatokan = Get-PropValue $row 'alamat_patokan'
    $rawLat = Get-PropValue $row 'latitude'
    $rawLon = Get-PropValue $row 'longitude'
    $rawGmaps = Get-PropValue $row 'google_maps_url'
    $tampilDiA0 = Get-PropValue $row 'tampil_di_a0'
    $statusData = Get-PropValue $row 'status_data'

    $requiredCheck = [ordered]@{
        'id'                 = $id
        'nama_tempat'        = $namaTempat
        'kelompok'           = $kelompok
        'jorong'             = $jorong
        'keterangan_singkat' = $keterangan
        'alamat_patokan'     = $alamatPatokan
        'tampil_di_a0'       = $tampilDiA0
        'status_data'        = $statusData
    }
    foreach ($entry in $requiredCheck.GetEnumerator()) {
        if ([string]::IsNullOrWhiteSpace($entry.Value)) {
            $Errors.Add("$ctx : Kolom wajib '$($entry.Key)' kosong.")
        }
    }

    if (-not [string]::IsNullOrWhiteSpace($id)) {
        if (-not $landmarkIds.Add($id)) {
            $Errors.Add("$ctx : ID duplikat ditemukan: '$id'.")
        }
    }

    if (-not [string]::IsNullOrWhiteSpace($kelompok) -and -not (Test-ExactMatch -Value $kelompok -AllowedValues $ValidKelompokLandmark)) {
        $Errors.Add("$ctx : 'kelompok' tidak baku: '$kelompok'. Nilai sah: $($ValidKelompokLandmark -join ' | ')")
    }
    if (-not [string]::IsNullOrWhiteSpace($jorong) -and -not (Test-ExactMatch -Value $jorong -AllowedValues $ValidJorong)) {
        $Errors.Add("$ctx : 'jorong' tidak baku: '$jorong'. Nilai sah: $($ValidJorong -join ' | ')")
    }
    if (-not [string]::IsNullOrWhiteSpace($tampilDiA0) -and -not (Test-ExactMatch -Value $tampilDiA0 -AllowedValues $ValidYaTidak)) {
        $Errors.Add("$ctx : 'tampil_di_a0' tidak baku: '$tampilDiA0'. Nilai sah: Ya | Tidak")
    }
    if (-not [string]::IsNullOrWhiteSpace($statusData) -and -not (Test-ExactMatch -Value $statusData -AllowedValues $ValidStatusData)) {
        $Errors.Add("$ctx : 'status_data' tidak baku: '$statusData'. Nilai sah: Sampel Awal | Terverifikasi KKN")
    }

    $latVal = 0.0
    $lonVal = 0.0
    $coordOk = Validate-Coordinate -RawLat $rawLat -RawLon $rawLon -Context $ctx -LatOut ([ref]$latVal) -LonOut ([ref]$lonVal)

    $latStr = if ($coordOk) { $rawLat } else { '' }
    $lonStr = if ($coordOk) { $rawLon } else { '' }
    $gmapsUrl = Resolve-GoogleMapsUrl -RawUrl $rawGmaps -LatText $latStr -LonText $lonStr -Context $ctx
    if ([string]::IsNullOrWhiteSpace($rawGmaps) -and $coordOk) {
        $landmarkAutoUrlCount++
    }

    if ($coordOk) {
        $feature = [ordered]@{
            type       = 'Feature'
            properties = [ordered]@{
                id                 = $id
                nama_tempat        = $namaTempat
                kelompok           = $kelompok
                jorong             = $jorong
                keterangan_singkat = $keterangan
                alamat_patokan     = $alamatPatokan
                latitude           = [double]::Parse($latVal.ToString('G17', $InvariantCulture), $InvariantCulture)
                longitude          = [double]::Parse($lonVal.ToString('G17', $InvariantCulture), $InvariantCulture)
                google_maps_url    = $gmapsUrl
                tampil_di_a0       = $tampilDiA0
                status_data        = $statusData
            }
            geometry   = [ordered]@{
                type        = 'Point'
                coordinates = @($lonVal, $latVal)
            }
        }
        $landmarkFeatures.Add($feature)
    }
}

# 3. Validasi keberadaan & struktur JSON layer lokal pendukung (boundary & contours)
$boundaryObj = $null
if (Test-Path -LiteralPath $BoundaryGeoJson -PathType Leaf) {
    try {
        $boundaryRaw = [System.IO.File]::ReadAllText($BoundaryGeoJson, [System.Text.Encoding]::UTF8)
        $boundaryObj = $boundaryRaw | ConvertFrom-Json
    } catch {
        $Errors.Add("[BOUNDARY] Gagal mem-parsing JSON '$BoundaryGeoJson': $($_.Exception.Message)")
    }
} else {
    $Errors.Add("[BOUNDARY] File tidak ditemukan: $BoundaryGeoJson")
}

$contoursObj = $null
if (Test-Path -LiteralPath $ContoursGeoJson -PathType Leaf) {
    try {
        $contoursRaw = [System.IO.File]::ReadAllText($ContoursGeoJson, [System.Text.Encoding]::UTF8)
        $contoursObj = $contoursRaw | ConvertFrom-Json
    } catch {
        $Errors.Add("[CONTOURS] Gagal mem-parsing JSON '$ContoursGeoJson': $($_.Exception.Message)")
    }
} else {
    $Errors.Add("[CONTOURS] File tidak ditemukan: $ContoursGeoJson")
}

# Tampilkan peringatan (non-fatal)
if ($Warnings.Count -gt 0) {
    Write-Host "PERINGATAN ($($Warnings.Count)):" -ForegroundColor Yellow
    foreach ($w in $Warnings) {
        Write-Host "  [WARN] $w" -ForegroundColor Yellow
    }
    Write-Host ''
}

# Jika ada error, hentikan dengan exit code 1 tanpa menimpa file output
if ($Errors.Count -gt 0) {
    Write-Host "VALIDASI GAGAL ($($Errors.Count) kesalahan ditemukan):" -ForegroundColor Red
    foreach ($e in $Errors) {
        Write-Host "  [ERROR] $e" -ForegroundColor Red
    }
    Write-Host ''
    Write-Host 'Proses dibatalkan. Tidak ada file GeoJSON atau bundle-data.js yang diperbarui.' -ForegroundColor Red
    exit 1
}

# 4. Susun FeatureCollection GeoJSON
$umkmGeoJsonObj = [ordered]@{
    type     = 'FeatureCollection'
    name     = 'umkm'
    features = @($umkmFeatures.ToArray())
}

$landmarkGeoJsonObj = [ordered]@{
    type     = 'FeatureCollection'
    name     = 'landmarks'
    features = @($landmarkFeatures.ToArray())
}

# Pastikan direktori output tersedia
if (-not (Test-Path -LiteralPath $OutputDir -PathType Container)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

$umkmOutPath = Join-Path $OutputDir 'umkm.geojson'
$landmarkOutPath = Join-Path $OutputDir 'landmarks.geojson'
$bundleOutPath = Join-Path $OutputDir 'bundle-data.js'

$umkmJsonText = ConvertTo-CleanJson -Object $umkmGeoJsonObj -Depth 15
$landmarkJsonText = ConvertTo-CleanJson -Object $landmarkGeoJsonObj -Depth 15

[System.IO.File]::WriteAllText($umkmOutPath, $umkmJsonText + "`n", $Utf8NoBom)
[System.IO.File]::WriteAllText($landmarkOutPath, $landmarkJsonText + "`n", $Utf8NoBom)

$atlasObj = $null
if (Test-Path -LiteralPath $AtlasGeoJson -PathType Leaf) {
    $atlasObj = ([System.IO.File]::ReadAllText($AtlasGeoJson, [System.Text.Encoding]::UTF8)) | ConvertFrom-Json
}

# Susun bundle-data.js agar index.html bekerja via file:// maupun HTTP
$bundleObj = [ordered]@{
    umkm      = $umkmGeoJsonObj
    landmarks = $landmarkGeoJsonObj
    boundary  = $boundaryObj
    contours  = $contoursObj
    atlas     = $atlasObj
}
$bundleJsonText = ConvertTo-CleanJson -Object $bundleObj -Depth 20 -Compress
$bundleJsContent = "// Dibuat otomatis oleh scripts/build-geojson.ps1 — jangan diedit manual.`n" +
                   "// Digunakan sebagai data terpadu untuk dukungan file:// maupun fallback offline.`n" +
                   "window.SIMAWANG_DATA = $bundleJsonText;`n"

[System.IO.File]::WriteAllText($bundleOutPath, $bundleJsContent, $Utf8NoBom)

# Ringkasan keberhasilan
$umkmUnggulanCount = @($umkmFeatures | Where-Object { $_.properties.tampil_di_a0 -eq 'Ya' }).Count
$landmarkA0Count = @($landmarkFeatures | Where-Object { $_.properties.tampil_di_a0 -eq 'Ya' }).Count
$boundaryCount = @($boundaryObj.features).Count
$contoursCount = @($contoursObj.features).Count

Write-Host 'VALIDASI BERHASIL — Semua data memenuhi skema PRD Bagian 5.' -ForegroundColor Green
Write-Host "  UMKM      : $($umkmFeatures.Count) fitur ($umkmUnggulanCount unggulan A0, $umkmAutoUrlCount URL auto-generated)"
Write-Host "  Landmark  : $($landmarkFeatures.Count) fitur ($landmarkA0Count tampil A0, $landmarkAutoUrlCount URL auto-generated)"
Write-Host "  Boundary  : $boundaryCount fitur"
Write-Host "  Contours  : $contoursCount fitur"
Write-Host ''
Write-Host 'File output (UTF-8 tanpa BOM):' -ForegroundColor Cyan
Write-Host "  - $umkmOutPath"
Write-Host "  - $landmarkOutPath"
Write-Host "  - $bundleOutPath"
exit 0
