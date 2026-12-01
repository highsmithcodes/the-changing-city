import json
import urllib.parse
import urllib.request
from pathlib import Path

sources = {
    "colorado_osm": "https://gis.colorado.gov/public/rest/services/OIT/Colorado_State_Basemap/MapServer/0",
    "denver": "https://services6.arcgis.com/SMX5BErCXLM7eDtY/ArcGIS/rest/services/Denver_Building_Footprints_WFL1/FeatureServer/1",
}

permits = [
    ("2752 N CLAY ST", -105.02014604538333, 39.75711347601997),
    ("1705 17TH ST", -104.99926361130817, 39.75366904873778),
    ("7475 E MLK JR BLVD", -104.90026223247135, 39.761337686207256),
]

features = []

for source_name, service in sources.items():
    for address, lon, lat in permits:
        params = {
            "where": "1=1",
            "geometry": json.dumps(
                {
                    "x": lon,
                    "y": lat,
                    "spatialReference": {"wkid": 4326},
                }
            ),
            "geometryType": "esriGeometryPoint",
            "inSR": 4326,
            "outSR": 4326,
            "spatialRel": "esriSpatialRelIntersects",
            "outFields": "*",
            "returnGeometry": "true",
            "f": "geojson",
        }

        url = f"{service}/query?{urllib.parse.urlencode(params)}"

        try:
            with urllib.request.urlopen(url) as response:
                result = json.load(response)

            for feature in result.get("features", []):
                feature["properties"]["source"] = source_name
                feature["properties"]["permit_address"] = address
                features.append(feature)

            print(f"{source_name} / {address}: {len(result.get('features', []))}")

        except Exception as error:
            print(f"ERROR {source_name} / {address}: {error}")

output = {
    "type": "FeatureCollection",
    "features": features,
}

output_path = Path("web/public/data/footprint_sample.geojson")
output_path.parent.mkdir(parents=True, exist_ok=True)
output_path.write_text(json.dumps(output))

print(f"\nSaved {len(features)} footprints to {output_path}")
