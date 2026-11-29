"""Build data/iso_boundaries.json: the 7 US ISO/RTO boundaries as simplified GeoJSON.
Stdlib only. Run: python scripts/build_data.py

The EIA/HIFLD "RTO Regions" FeatureServer now requires an ArcGIS token (error 499), so this uses the public
HIFLD "Control Areas" (balancing authority) layer, which holds the same 7 ISO/RTO operators as single features."""
import datetime, json, urllib.parse, urllib.request
from pathlib import Path

LAYER = "https://services5.arcgis.com/HDRa0B57OVrv2E1q/arcgis/rest/services/Control_Areas/FeatureServer/0"
OUT = Path(__file__).resolve().parent.parent / "data" / "iso_boundaries.json"
ISO = {  # our id -> NAME as it appears in the layer
    "CAISO": "CALIFORNIA INDEPENDENT SYSTEM OPERATOR",
    "ERCOT": "ELECTRIC RELIABILITY COUNCIL OF TEXAS, INC.",
    "SPP": "SOUTHWEST POWER POOL",
    "MISO": "MIDCONTINENT INDEPENDENT TRANSMISSION SYSTEM OPERATOR, INC.",
    "PJM": "PJM INTERCONNECTION, LLC",
    "NYISO": "NEW YORK INDEPENDENT SYSTEM OPERATOR",
    "ISONE": "ISO NEW ENGLAND INC.",
}

def get(**params):
    url = LAYER + "/query?" + urllib.parse.urlencode(params)
    with urllib.request.urlopen(url, timeout=120) as r:
        return json.load(r)

feats = []
for iso, name in ISO.items():
    name_sql = name.rstrip(".").replace("'", "''")
    d = get(where=f"NAME LIKE '{name_sql}%'", outFields="NAME", f="geojson",
            maxAllowableOffset=0.03, geometryPrecision=3)
    assert len(d["features"]) == 1, (iso, len(d["features"]))
    f = d["features"][0]
    f["properties"] = {"iso": iso, "name": f["properties"]["NAME"].rstrip(".")}
    feats.append(f)

doc = {
    "source": {
        "name": "HIFLD Control Areas (balancing authorities), public ArcGIS copy; ISO/RTO features only, simplified",
        "url": LAYER.rsplit("/0", 1)[0],
        "license": "Public domain (HIFLD open data, derived from FERC 714 / EIA 861 / Census TIGER)",
        "downloaded": datetime.date.today().isoformat(),
    },
    "type": "FeatureCollection",
    "features": feats,
}
OUT.write_text(json.dumps(doc, separators=(",", ":")), encoding="utf-8")
print(f"{OUT}: {OUT.stat().st_size/1024:.0f} KB, {len(feats)} features")
