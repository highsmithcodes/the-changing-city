import json
import urllib.parse
import urllib.request

sources = {
    "Colorado OSM": "https://gis.colorado.gov/public/rest/services/OIT/Colorado_State_Basemap/MapServer/0",
    "Denver layer 1": "https://services6.arcgis.com/SMX5BErCXLM7eDtY/ArcGIS/rest/services/Denver_Building_Footprints_WFL1/FeatureServer/1",
    "Denver layer 2": "https://services6.arcgis.com/SMX5BErCXLM7eDtY/ArcGIS/rest/services/Denver_Building_Footprints_WFL1/FeatureServer/2",
}

permits = [
    ("2752 N CLAY ST", -105.02014604538333, 39.75711347601997),
    ("1705 17TH ST", -104.99926361130817, 39.75366904873778),
    ("7475 E MLK JR BLVD", -104.90026223247135, 39.761337686207256),
]


def query(url, params):
    encoded = urllib.parse.urlencode(params)
    with urllib.request.urlopen(f"{url}/query?{encoded}") as response:
        return json.load(response)


for address, lon, lat in permits:
    print(f"\n{'=' * 65}")
    print(address)

    for source_name, service in sources.items():
        # Approximately 30m around the permit point
        radius = 0.0003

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
            "returnGeometry": "false",
            "resultRecordCount": 20,
            "f": "json",
        }

        try:
            result = query(service, params)
            features = result.get("features", [])

            print(f"\n{source_name}: {len(features)} footprints")

            for feature in features[:10]:
                print(json.dumps(feature["attributes"], indent=2))

        except Exception as error:
            print(f"\n{source_name}: ERROR - {error}")
