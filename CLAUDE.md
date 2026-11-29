# CLAUDE.md

- Static site (GitHub Pages), no build step; only `scripts/build_data.py` (stdlib only) runs offline and writes committed JSON in `data/`.
- Everything in English (site, code, comments, docs).
- Data only: the site shows the current state, no explanatory text and no forecasts.
- MVP data sources: EIA and Open-Meteo only. Do not redistribute ISO data (ERCOT, PJM, ...) until its terms of service are checked.
- Every dataset carries `source {name,url,license,downloaded}`; missing data = "not available".
- Pinned CDN versions: d3@7.9.0, topojson-client@3.1.0, us-atlas@3.0.1.
- Feedback widget: `js/notes-widget.js` is an identical copy of `site-notes/widget/notes-widget.js` (slug `us-power-map`, listed in the site-notes Worker `SITES`).
- ISO shapes: the EIA/HIFLD "RTO Regions" layer needs an ArcGIS token, so `build_data.py` uses the public HIFLD "Control Areas" layer; polygon winding is unreliable, so the map draws rings with even-odd fill.
