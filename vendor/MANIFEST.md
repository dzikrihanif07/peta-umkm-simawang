# Vendor Manifest — Leaflet 1.9.4 + Opsi B Plugins

All runtime libraries, stylesheets, and UI image assets required by `prd.md` Section 7.4 (Opsi B) are stored locally under `vendor/` so the WebGIS runs permanently on GitHub Pages / Cloudflare Pages without external CDN dependencies for scripts, styles, or control icons.

- **Downloaded:** 2026-12-30
- **Source Registry:** jsDelivr npm CDN (`https://cdn.jsdelivr.net/npm/...`)
- **Total Files:** 23 assets (excluding this manifest)

## Packages & Exact Versions

| # | Folder | Package | Version | Global / Leaflet API | Source URL Base |
|---|---|---|---|---|---|
| 0 | `vendor/leaflet/` | `leaflet` | `1.9.4` | `window.L` | `https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/` |
| 1 | `vendor/markercluster/` | `leaflet.markercluster` | `1.5.3` | `L.markerClusterGroup(...)` | `https://cdn.jsdelivr.net/npm/leaflet.markercluster@1.5.3/dist/` |
| 2 | `vendor/leaflet-providers/` | `leaflet-providers` | `4.0.0` | `L.tileLayer.provider(...)` | `https://cdn.jsdelivr.net/npm/leaflet-providers@4.0.0/` |
| 3 | `vendor/locatecontrol/` | `leaflet.locatecontrol` | `0.91.0` | `L.control.locate(...)` | `https://cdn.jsdelivr.net/npm/leaflet.locatecontrol@0.91.0/dist/` |
| 4 | `vendor/fullscreen/` | `leaflet-fullscreen` | `1.0.2` | `L.control.fullscreen(...)` / `L.Control.Fullscreen` | `https://cdn.jsdelivr.net/npm/leaflet-fullscreen@1.0.2/dist/` |
| 5 | `vendor/minimap/` | `leaflet-minimap` | `3.6.1` | `new L.Control.MiniMap(...)` / `L.control.minimap(...)` | `https://cdn.jsdelivr.net/npm/leaflet-minimap@3.6.1/dist/` |
| 6 | `vendor/polylinemeasure/` | `leaflet.polylinemeasure` | `3.0.0` | `L.control.polylineMeasure(...)` | `https://cdn.jsdelivr.net/npm/leaflet.polylinemeasure@3.0.0/` |

> **Compatibility notes:**
> - `leaflet.markercluster@1.5.3` is pinned for Leaflet 1.x compatibility (avoiding the 2.0.0 Leaflet 2 transition release).
> - `leaflet.locatecontrol@0.91.0` declares peer dependency `leaflet: ^1.9.0 || ^2.0.0-beta.1`, uses `L.Control.extend`, binds `window.L.control.locate`, and embeds icons as inline `data:image/svg+xml` CSS masks (no FontAwesome or external font required).
> - `leaflet-providers@4.0.0` uses HTTPS tile endpoints with no API key required for all 5 PRD basemaps:
>   - `OpenStreetMap.Mapnik` (`maxZoom: 19`) — `https://tile.openstreetmap.org/{z}/{x}/{y}.png`
>   - `Esri.WorldImagery` — `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}`
>   - `Esri.WorldTopoMap` — `https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}`
>   - `Esri.WorldGrayCanvas` (`maxZoom: 16`) — `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}`
>   - `OpenTopoMap` (`maxZoom: 17`) — `https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png`

## Local Files & Checksums

| Local Relative Path | Size (bytes) | SHA-256 (prefix) | Source URL |
|---|---:|---|---|
| `vendor/leaflet/leaflet.js` | 147552 | `db49d009c841` | `https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js` |
| `vendor/leaflet/leaflet.css` | 14806 | `a78371028241` | `https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css` |
| `vendor/leaflet/images/marker-icon.png` | 1466 | `574c3a5cca85` | `https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon.png` |
| `vendor/leaflet/images/marker-icon-2x.png` | 2464 | `00179c4c1ee8` | `https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon-2x.png` |
| `vendor/leaflet/images/marker-shadow.png` | 618 | `264f5c640339` | `https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-shadow.png` |
| `vendor/leaflet/images/layers.png` | 696 | `1dbbe9d028e2` | `https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/layers.png` |
| `vendor/leaflet/images/layers-2x.png` | 1259 | `066daca850d8` | `https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/layers-2x.png` |
| `vendor/markercluster/leaflet.markercluster.js` | 34136 | `1e4e1d22972a` | `https://cdn.jsdelivr.net/npm/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js` |
| `vendor/markercluster/MarkerCluster.css` | 872 | `614dea0a98ff` | `https://cdn.jsdelivr.net/npm/leaflet.markercluster@1.5.3/dist/MarkerCluster.css` |
| `vendor/markercluster/MarkerCluster.Default.css` | 1287 | `61258232d98d` | `https://cdn.jsdelivr.net/npm/leaflet.markercluster@1.5.3/dist/MarkerCluster.Default.css` |
| `vendor/leaflet-providers/leaflet-providers.js` | 35445 | `c21566af9334` | `https://cdn.jsdelivr.net/npm/leaflet-providers@4.0.0/leaflet-providers.js` |
| `vendor/locatecontrol/L.Control.Locate.min.js` | 15357 | `13a57a2baf7a` | `https://cdn.jsdelivr.net/npm/leaflet.locatecontrol@0.91.0/dist/L.Control.Locate.min.js` |
| `vendor/locatecontrol/L.Control.Locate.min.css` | 3476 | `83a8cbd2deee` | `https://cdn.jsdelivr.net/npm/leaflet.locatecontrol@0.91.0/dist/L.Control.Locate.min.css` |
| `vendor/fullscreen/Leaflet.fullscreen.min.js` | 3654 | `4503756e612a` | `https://cdn.jsdelivr.net/npm/leaflet-fullscreen@1.0.2/dist/Leaflet.fullscreen.min.js` |
| `vendor/fullscreen/leaflet.fullscreen.css` | 994 | `6136e10c6107` | `https://cdn.jsdelivr.net/npm/leaflet-fullscreen@1.0.2/dist/leaflet.fullscreen.css` |
| `vendor/fullscreen/fullscreen.png` | 299 | `c83b73f9d863` | `https://cdn.jsdelivr.net/npm/leaflet-fullscreen@1.0.2/dist/fullscreen.png` |
| `vendor/fullscreen/fullscreen@2x.png` | 420 | `1d58b682e64e` | `https://cdn.jsdelivr.net/npm/leaflet-fullscreen@1.0.2/dist/fullscreen@2x.png` |
| `vendor/minimap/Control.MiniMap.min.js` | 8565 | `1dbfdfd4531a` | `https://cdn.jsdelivr.net/npm/leaflet-minimap@3.6.1/dist/Control.MiniMap.min.js` |
| `vendor/minimap/Control.MiniMap.min.css` | 1665 | `a7469be69d05` | `https://cdn.jsdelivr.net/npm/leaflet-minimap@3.6.1/dist/Control.MiniMap.min.css` |
| `vendor/minimap/images/toggle.svg` | 1765 | `a98885c370d6` | `https://cdn.jsdelivr.net/npm/leaflet-minimap@3.6.1/dist/images/toggle.svg` |
| `vendor/minimap/images/toggle.png` | 219 | `7528e6cda967` | `https://cdn.jsdelivr.net/npm/leaflet-minimap@3.6.1/dist/images/toggle.png` |
| `vendor/polylinemeasure/Leaflet.PolylineMeasure.js` | 81437 | `cf59545754d8` | `https://cdn.jsdelivr.net/npm/leaflet.polylinemeasure@3.0.0/Leaflet.PolylineMeasure.js` |
| `vendor/polylinemeasure/Leaflet.PolylineMeasure.css` | 1044 | `d2ecdc26ae91` | `https://cdn.jsdelivr.net/npm/leaflet.polylinemeasure@3.0.0/Leaflet.PolylineMeasure.css` |

## Required `<link>` / `<script>` Load Order

All paths are relative to the repository root (`index.html`), so hosting works on both root domains and sub-paths (e.g., GitHub Pages).

### Stylesheets (`<head>`)

```html
<link rel="stylesheet" href="vendor/leaflet/leaflet.css" />
<link rel="stylesheet" href="vendor/markercluster/MarkerCluster.css" />
<link rel="stylesheet" href="vendor/markercluster/MarkerCluster.Default.css" />
<link rel="stylesheet" href="vendor/locatecontrol/L.Control.Locate.min.css" />
<link rel="stylesheet" href="vendor/fullscreen/leaflet.fullscreen.css" />
<link rel="stylesheet" href="vendor/minimap/Control.MiniMap.min.css" />
<link rel="stylesheet" href="vendor/polylinemeasure/Leaflet.PolylineMeasure.css" />
```

### Scripts (before `</body>`, before application JS)

```html
<script src="vendor/leaflet/leaflet.js"></script>
<script src="vendor/markercluster/leaflet.markercluster.js"></script>
<script src="vendor/leaflet-providers/leaflet-providers.js"></script>
<script src="vendor/locatecontrol/L.Control.Locate.min.js"></script>
<script src="vendor/fullscreen/Leaflet.fullscreen.min.js"></script>
<script src="vendor/minimap/Control.MiniMap.min.js"></script>
<script src="vendor/polylinemeasure/Leaflet.PolylineMeasure.js"></script>
```

## Offline & Integrity Verification

Verified locally with zero errors:
- All 23 downloaded files are non-empty; PNG magic bytes (`89 50 4E 47`) validated; SVG contains `<svg`; JS/CSS files contain no HTML error/404 pages.
- All local CSS `url(...)` references resolve to existing files in `vendor/`:
  - `leaflet.css`: `images/layers.png`, `images/layers-2x.png`, `images/marker-icon.png` (plus IE legacy `#default#VML`).
  - `leaflet.fullscreen.css`: `fullscreen.png`, `fullscreen@2x.png`.
  - `Control.MiniMap.min.css`: `images/toggle.svg`, `images/toggle.png`.
  - `L.Control.Locate.min.css`: 0 external `url()` references (uses inline `data:image/svg+xml` masks; `http://www.w3.org/2000/svg` strings are XML namespaces only).
  - `MarkerCluster.css`, `MarkerCluster.Default.css`, `Leaflet.PolylineMeasure.css`: 0 `url()` references.
- Non-provider JS files contain zero external asset/font/CDN URLs (only two reference doc comment URLs inside `Leaflet.PolylineMeasure.js` and SVG XML namespaces in `L.Control.Locate.min.js`).
- All 6 plugin JS files are classic browser UMD/global scripts compatible with `<script>` loading after `leaflet.js` (not ESM-only).
