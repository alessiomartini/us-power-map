# US Power Map

Static site that shows the current state of the US power market (ISO/RTO map, trading hubs, later prices, load and weather) to help spot trading opportunities. Data only: no explanations, no forecasts.

## Run

```
python scripts/build_data.py      # downloads/simplifies ISO boundaries into data/iso_boundaries.json
python -m http.server 8765        # then open http://localhost:8765
```

No build step; d3@7.9.0 and topojson-client@3.1.0 come from the CDN. See `ROADMAP.md` for status.
