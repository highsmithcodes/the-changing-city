import json
import time
from pathlib import Path

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

# Colorado State Basemap - Building Footprints
BASE_URL = (
    "https://gis.colorado.gov/public/rest/services/"
    "OIT/Colorado_State_Basemap/MapServer/0/query"
)

BATCH_SIZE = 1000
TIMEOUT = 120
MAX_FEATURES = 5000

# Save directly into the Next.js public data directory.
PROJECT_ROOT = Path(__file__).resolve().parents[2]

OUTPUT_DIR = PROJECT_ROOT / "web" / "public" / "data"
OUTPUT_FILE = OUTPUT_DIR / "colorado_building_footprints.geojson"


def create_session():
    """Create an HTTP session with automatic retries."""

    session = requests.Session()

    retries = Retry(
        total=5,
        backoff_factor=2,
        status_forcelist=[429, 500, 502, 503, 504],
        allowed_methods=["GET"],
    )

    adapter = HTTPAdapter(max_retries=retries)

    session.mount("https://", adapter)
    session.mount("http://", adapter)

    return session


def fetch_page(session, offset):
    """Fetch one page of building footprints."""

    params = {
        "where": "1=1",
        "outFields": "*",
        "returnGeometry": "true",
        "outSR": "4326",
        "f": "geojson",
        "geometry": "-105.12,39.65,-104.85,39.85",
        "geometryType": "esriGeometryEnvelope",
        "inSR": "4326",
        "spatialRel": "esriSpatialRelIntersects",
        "resultOffset": offset,
        "resultRecordCount": BATCH_SIZE,
        "orderByFields": "OBJECTID ASC",
    }

    response = session.get(
        BASE_URL,
        params=params,
        timeout=TIMEOUT,
    )

    response.raise_for_status()

    data = response.json()

    if "error" in data:
        raise RuntimeError(f"ArcGIS API error: {data['error']}")

    if data.get("type") != "FeatureCollection":
        raise RuntimeError(f"Unexpected response format: {data.keys()}")

    return data


def download_footprints():
    """Download all building footprints using pagination."""

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    session = create_session()

    all_features = []
    seen_ids = set()

    offset = 0
    page = 1

    print("Starting Colorado building footprint download...")
    print(f"Output: {OUTPUT_FILE}")
    print(f"Batch size: {BATCH_SIZE:,}")
    print()

    while True:
        print(f"Fetching page {page} (offset: {offset:,})...")

        data = fetch_page(session, offset)

        features = data.get("features", [])
        exceeded_limit = data.get(
            "exceededTransferLimit",
            False,
        )

        # Prevent duplicate features if the API returns overlapping pages.
        new_features = []

        for feature in features:
            properties = feature.get("properties", {})
            object_id = properties.get("OBJECTID")

            if object_id is not None:
                if object_id in seen_ids:
                    continue

                seen_ids.add(object_id)

            new_features.append(feature)

        all_features.extend(new_features)

        print(
            f"  Received: {len(features):,} "
            f"| New: {len(new_features):,} "
            f"| Total: {len(all_features):,}"
        )

        # No more records.
        if not exceeded_limit and len(features) < BATCH_SIZE:
            break

        # Normally advance by the number of records returned.
        # If the server reports more records but returns an empty page,
        # advance by the requested batch size to avoid an infinite loop.
        offset += len(features) if features else BATCH_SIZE

        page += 1

        time.sleep(0.1)

    session.close()

    collection = {
        "type": "FeatureCollection",
        "features": all_features,
    }

    print()
    print("Download complete.")
    print(f"Total features: {len(all_features):,}")

    print("Saving GeoJSON...")

    with OUTPUT_FILE.open("w", encoding="utf-8") as file:
        json.dump(collection, file, separators=(",", ":"))

    file_size_mb = OUTPUT_FILE.stat().st_size / (1024 * 1024)

    print(f"Saved: {OUTPUT_FILE}")
    print(f"File size: {file_size_mb:.2f} MB")


if __name__ == "__main__":
    download_footprints()
