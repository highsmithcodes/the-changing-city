import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

URL = (
    "https://services1.arcgis.com/zdB7qR0BtYrg0Xpl/arcgis/rest/services/"
    "ODC_DEV_COMMERCIALCONSTPERMIT_P/FeatureServer/317/query"
)

BATCH_SIZE = 2000
OUTPUT = Path("ingestion/data/raw/raw_permits.json")


def fetch_batch(offset):
    params = {
        "where": "1=1",
        "outFields": "*",
        "returnGeometry": "true",
        "outSR": "4326",
        "resultOffset": offset,
        "resultRecordCount": BATCH_SIZE,
        "orderByFields": "OBJECTID",
        "f": "json",
    }

    url = f"{URL}?{urlencode(params)}"

    with urlopen(url) as response:
        return json.load(response)


def main():
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)

    all_features = []
    offset = 0

    while True:
        data = fetch_batch(offset)

        if "error" in data:
            print("freaking error")

        features = data.get("features", [])
        if not features:
            break

        all_features.extend(features)
        offset += len(features)

        print(f"Downloaded {len(all_features):,} permits so far")

        if len(features) < BATCH_SIZE:
            break

        OUTPUT.parent.mkdir(parents=True, exist_ok=True)

        output = {
            "source": URL,
            "record_count": len(all_features),
            "features": all_features,
        }

        with OUTPUT.open("w", encoding="utf-8") as file:
            json.dump(output, file, indent=2)

        print(f"Finished: {len(all_features):,} permits saved")
        print(f"File: {OUTPUT}")


if __name__ == "__main__":
    main()
