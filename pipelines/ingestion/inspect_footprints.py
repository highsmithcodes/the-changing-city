import json
from collections import Counter
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]

FILE = PROJECT_ROOT / "web" / "public" / "data" / "colorado_building_footprints.geojson"


def main():
    with FILE.open(encoding="utf-8") as file:
        data = json.load(file)

    features = data["features"]

    print(f"\nTotal footprints: {len(features):,}")

    if not features:
        return

    print("\nAvailable fields:")

    fields = features[0]["properties"].keys()

    for field in fields:
        print(f"  - {field}")

    print("\nData quality:")

    for field in ["PROP_ADDR", "HEIGHT", "SQFEET", "OCC_CLS", "SOURCE"]:
        populated = sum(
            feature["properties"].get(field) is not None for feature in features
        )

        percentage = populated / len(features) * 100

        print(f"  {field}: {populated:,}/{len(features):,} ({percentage:.1f}%)")

    print("\nSources:")

    sources = Counter(
        feature["properties"].get("SOURCE", "Unknown") for feature in features
    )

    for source, count in sources.most_common():
        print(f"  {source}: {count:,}")

    print("\nSample buildings:")

    for feature in features[:5]:
        properties = feature["properties"]

        print(
            {
                "address": properties.get("PROP_ADDR"),
                "height": properties.get("HEIGHT"),
                "sqfeet": properties.get("SQFEET"),
                "occupancy": properties.get("OCC_CLS"),
                "source": properties.get("SOURCE"),
            }
        )


if __name__ == "__main__":
    main()
