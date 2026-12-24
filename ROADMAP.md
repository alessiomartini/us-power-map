# Roadmap

## MVP
- [x] Chunk 1: market map (ISO/RTO shapes, hubs, interconnections, ISO click panel placeholder)
- [ ] Chunk 2: EIA hub and gas prices, snapshot table, spread matrix
- [ ] Chunk 3: ISO panels with EIA-930 load, mix, wind/solar share, interchange, plus Open-Meteo temperature
- [ ] Publish on GitHub Pages

## Phase 2: ERCOT nodal
- [ ] Check ERCOT terms of service
- [ ] Hub and load-zone LMPs
- [ ] Day-ahead minus real-time spread
- [ ] West-Houston spread

## Ideas
- [ ] DC ties between interconnections as map markers (locations not sourced yet)
- [ ] Replace the approximate Western/Eastern seam with a sourced boundary
- [ ] Switch to the official EIA/HIFLD "RTO Regions" layer if it becomes public again

## Decisions and things tried

- 2026-11-29: paused after chunk 1. Ask the Grid (askthegrid.com) already offers a live map of 25 North American grids with nodes, hubs, prices and forecasts, so this map would be a copy. The work moved to the ERCOT analysis notebooks in `notebooks-ercot-power-market`.
- The "RTO Regions" FeatureServer (services7.arcgis.com/FGr1D95XCGALKXqM) returns "Token Required" (499), as does the service root. Used the public HIFLD "Control Areas" layer instead (7 ISO/RTO features picked by name).
- Source polygons have inconsistent winding, so d3 geoPath filled the complement; the map projects rings itself and fills even-odd.
- Source overlaps (ERCOT/SPP edge) are visible; shapes are simplified (maxAllowableOffset 0.03 degrees).

## Log

- 2026-12-24: note widget 2.1: only the Feedback button stays on the page, the links to the personal site are inside its panel; more room under the footer so the button does not cover it
- 2026-11-29: paused; work continues in notebooks-ercot-power-market.
- 2026-11-29: chunk 1 built (map, hubs, seam, sources footer, feedback widget).
