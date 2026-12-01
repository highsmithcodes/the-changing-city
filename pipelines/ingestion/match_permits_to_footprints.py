import json
from collections import Counter, defaultdict
from datetime import UTC, datetime
from pathlib import Path

from shapely.geometry import Point, shape
from shapely.strtree import STRtree

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = PROJECT_ROOT / "web" / "public" / "data"

PERMITS_FILE = DATA_DIR / "raw_permits.json"
FOOTPRINTS_FILE = DATA_DIR / "colorado_building_footprints.geojson"

BUILDINGS_OUTPUT = DATA_DIR / "buildings.geojson"
MATCHES_OUTPUT = DATA_DIR / "development_matches.json"
REVIEW_OUTPUT = DATA_DIR / "match_review.json"
UNMATCHED_OUTPUT = DATA_DIR / "unmatched_permits.json"


def normalize_address(address):
    """Normalize common street suffixes and directional prefixes."""

    if not address:
        return ""

    replacements = {
        "STREET": "ST",
        "AVENUE": "AVE",
        "BOULEVARD": "BLVD",
        "ROAD": "RD",
        "DRIVE": "DR",
        "EAST": "E",
        "WEST": "W",
        "NORTH": "N",
        "SOUTH": "S",
    }

    address = address.upper()

    for original, replacement in replacements.items():
        address = address.replace(original, replacement)

    return "".join(character for character in address if character.isalnum())


def get_year(timestamp):
    """Convert Unix milliseconds to a UTC calendar year."""

    if not timestamp:
        return None

    return datetime.fromtimestamp(
        timestamp / 1000,
        tz=UTC,
    ).year


def load_json(path):
    with path.open() as file:
        return json.load(file)


def load_permits():
    data = load_json(PERMITS_FILE)

    if isinstance(data, dict):
        return data.get("features", [])

    return data


def load_footprints():
    data = load_json(FOOTPRINTS_FILE)
    return data["features"]


def build_permit_records(permits):
    """
    Preserve every valid New Building permit.

    Do not collapse permits by address.
    """

    records = []

    for permit in permits:
        attributes = permit.get("attributes", {})

        if attributes.get("CLASS") != "New Building":
            continue

        address = attributes.get("ADDRESS")
        timestamp = attributes.get("DATE_ISSUED")
        permit_number = attributes.get("PERMIT_NUM")

        normalized_address = normalize_address(address)
        year = get_year(timestamp)
        geometry = permit.get("geometry")

        if not normalized_address or not year or not permit_number:
            continue

        if not geometry or geometry.get("x") is None or geometry.get("y") is None:
            continue

        records.append(
            {
                "permitNumber": permit_number,
                "permitObjectId": attributes.get("OBJECTID"),
                "address": address,
                "normalizedAddress": normalized_address,
                "year": year,
                "contractor": attributes.get("CONTRACTOR_NAME"),
                "valuation": attributes.get("VALUATION"),
                "geometry": geometry,
            }
        )

    return records


def build_footprint_index(footprints):
    """
    Build spatial and address indexes.

    Only valid geometries are included in the indexes.
    All original footprints are preserved in the output.
    """

    geometries = []
    geometry_indexes = []
    address_lookup = defaultdict(list)

    for index, feature in enumerate(footprints):
        properties = feature.get("properties", {})
        geometry_data = feature.get("geometry")

        if not geometry_data:
            continue

        try:
            polygon = shape(geometry_data)

            if polygon.is_empty or not polygon.is_valid:
                continue

        except Exception:
            continue

        geometries.append(polygon)
        geometry_indexes.append(index)

        address = normalize_address(properties.get("PROP_ADDR"))

        if address:
            address_lookup[address].append(index)

    tree = STRtree(geometries) if geometries else None

    return {
        "tree": tree,
        "geometries": geometries,
        "geometry_indexes": geometry_indexes,
        "address_lookup": address_lookup,
    }


def create_match(
    permit,
    footprint,
    footprint_index,
    method,
    confidence,
):
    """Create a permit-to-building relationship."""

    properties = footprint.get("properties", {})

    return {
        "permitNumber": permit["permitNumber"],
        "permitObjectId": permit["permitObjectId"],
        "buildingId": properties.get("BUILD_ID"),
        "footprintObjectId": properties.get("OBJECTID"),
        "footprintIndex": footprint_index,
        "permitAddress": permit["address"],
        "buildingAddress": properties.get("PROP_ADDR"),
        "year": permit["year"],
        "contractor": permit["contractor"],
        "valuation": permit["valuation"],
        "matchMethod": method,
        "confidence": confidence,
    }


def find_spatial_candidates(permit, index):
    """Find every footprint containing the permit point."""

    tree = index["tree"]

    if tree is None:
        return []

    geometry_data = permit["geometry"]

    try:
        point = Point(
            float(geometry_data["x"]),
            float(geometry_data["y"]),
        )

        candidate_indexes = tree.query(
            point,
            predicate="intersects",
        )

    except Exception:
        return []

    candidates = []

    for candidate_index in candidate_indexes:
        candidate_index = int(candidate_index)

        polygon = index["geometries"][candidate_index]
        footprint_index = index["geometry_indexes"][candidate_index]

        candidates.append(
            {
                "footprintIndex": footprint_index,
                "area": polygon.area,
            }
        )

    return sorted(
        candidates,
        key=lambda candidate: candidate["area"],
    )


def match_permit(permit, index, footprints):
    """
    Match hierarchy:

    1. Spatial candidate with matching normalized address:
       High confidence, provided exactly one candidate agrees.

    2. Spatial candidate with mismatching address:
       Send to manual review.

    3. Exactly one footprint with matching address:
       Medium confidence address fallback.

    4. Multiple address candidates without a reliable spatial match:
       Send to manual review.

    5. No reliable candidate:
       Unmatched.
    """

    spatial_candidates = find_spatial_candidates(
        permit,
        index,
    )

    matching_spatial_candidates = []
    mismatching_spatial_candidates = []

    for candidate in spatial_candidates:
        footprint_index = candidate["footprintIndex"]
        footprint = footprints[footprint_index]

        building_address = normalize_address(
            footprint.get("properties", {}).get("PROP_ADDR")
        )

        if building_address == permit["normalizedAddress"]:
            matching_spatial_candidates.append(candidate)
        else:
            mismatching_spatial_candidates.append(candidate)

    # A unique spatial candidate with an agreeing address.
    if len(matching_spatial_candidates) == 1:
        candidate = matching_spatial_candidates[0]
        footprint_index = candidate["footprintIndex"]

        return {
            "status": "matched",
            "match": create_match(
                permit,
                footprints[footprint_index],
                footprint_index,
                "spatial_address_agreement",
                "high",
            ),
        }

    # Multiple spatial candidates agree with the permit address.
    if len(matching_spatial_candidates) > 1:
        return {
            "status": "review",
            "reason": "multiple_spatial_address_matches",
            "permit": permit,
            "candidates": [
                create_match(
                    permit,
                    footprints[candidate["footprintIndex"]],
                    candidate["footprintIndex"],
                    "spatial_address_agreement",
                    "unverified",
                )
                for candidate in matching_spatial_candidates
            ],
        }

    # Spatial candidates exist, but their addresses disagree.
    # Do not silently accept one.
    if mismatching_spatial_candidates:
        return {
            "status": "review",
            "reason": "spatial_address_mismatch",
            "permit": permit,
            "candidates": [
                create_match(
                    permit,
                    footprints[candidate["footprintIndex"]],
                    candidate["footprintIndex"],
                    "spatial",
                    "unverified",
                )
                for candidate in mismatching_spatial_candidates
            ],
        }

    # No spatial candidate. Try an exact, unique address match.
    address_candidates = index["address_lookup"].get(
        permit["normalizedAddress"],
        [],
    )

    if len(address_candidates) == 1:
        footprint_index = address_candidates[0]

        return {
            "status": "matched",
            "match": create_match(
                permit,
                footprints[footprint_index],
                footprint_index,
                "address",
                "medium",
            ),
        }

    # Multiple footprints share the address.
    if len(address_candidates) > 1:
        return {
            "status": "review",
            "reason": "ambiguous_address",
            "permit": permit,
            "candidates": [
                create_match(
                    permit,
                    footprints[footprint_index],
                    footprint_index,
                    "address",
                    "unverified",
                )
                for footprint_index in address_candidates
            ],
        }

    return {
        "status": "unmatched",
        "permit": permit,
    }


def main():
    print("Loading data...")

    permits = load_permits()
    footprints = load_footprints()

    print(f"Permits loaded: {len(permits):,}")
    print(f"Footprints loaded: {len(footprints):,}")

    permit_records = build_permit_records(permits)

    print(f"New Building permits retained: {len(permit_records):,}")

    print("\nBuilding footprint indexes...")

    footprint_index = build_footprint_index(footprints)

    print(f"Valid spatial footprints: {len(footprint_index['geometry_indexes']):,}")

    print("\nMatching permits...")

    matches = []
    review_records = []
    unmatched_permits = []

    for permit in permit_records:
        result = match_permit(
            permit,
            footprint_index,
            footprints,
        )

        if result["status"] == "matched":
            matches.append(result["match"])

        elif result["status"] == "review":
            review_records.append(
                {
                    "reason": result["reason"],
                    "permit": result["permit"],
                    "candidates": result["candidates"],
                }
            )

        else:
            unmatched_permits.append(result["permit"])

    # Preserve every original building footprint.
    BUILDINGS_OUTPUT.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    with BUILDINGS_OUTPUT.open("w") as file:
        json.dump(
            {
                "type": "FeatureCollection",
                "features": footprints,
            },
            file,
        )

    # Trusted relationships only.
    with MATCHES_OUTPUT.open("w") as file:
        json.dump(
            {
                "matches": matches,
            },
            file,
        )

    # Candidates that need manual investigation.
    with REVIEW_OUTPUT.open("w") as file:
        json.dump(
            {
                "review": review_records,
            },
            file,
        )

    # Permits without a reliable candidate.
    with UNMATCHED_OUTPUT.open("w") as file:
        json.dump(
            {
                "permits": unmatched_permits,
            },
            file,
        )

    match_methods = Counter(match["matchMethod"] for match in matches)

    confidence_counts = Counter(match["confidence"] for match in matches)

    review_reasons = Counter(record["reason"] for record in review_records)

    print("\n--- Matching Summary ---")
    print(f"New Building permits: {len(permit_records):,}")
    print(f"Trusted matches:      {len(matches):,}")
    print(f"Needs review:         {len(review_records):,}")
    print(f"Unmatched permits:    {len(unmatched_permits):,}")
    print(f"Building footprints:  {len(footprints):,}")

    print("\nMatch methods:")
    print(match_methods)

    print("\nConfidence:")
    print(confidence_counts)

    print("\nReview reasons:")
    print(review_reasons)

    print("\nSaved outputs:")
    print(BUILDINGS_OUTPUT)
    print(MATCHES_OUTPUT)
    print(REVIEW_OUTPUT)
    print(UNMATCHED_OUTPUT)


if __name__ == "__main__":
    main()
