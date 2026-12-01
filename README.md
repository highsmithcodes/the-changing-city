<div align="center">

![MyChangingCity Logo](/apps/denver/public/thechangingcity.png)

</div>

# TheChangingCity

**Explore how cities grow, one building at a time.**

TheChangingCity combines building footprints and construction permit records to visualize how cities develop over time. Starting with Denver, Colorado, the project aims to make local development data easier to explore and understand.

## ✨ Features

- Interactive 3D building map.
- Explore construction permits and development history.
- Filter development by year and project type.
- Connect permit records to individual buildings.
- Transparent data sources and matching methodology.
- Free public access.

## 🗺️ Data & Methodology

The Denver explorer combines two primary datasets:

- **Building footprints:** Colorado State Basemap, approximately 301,439 footprints.
- **Construction permits:** City and County of Denver Open Data Catalog, approximately 42,000 records.

Data is processed using Python and stored in PostgreSQL with PostGIS.

Permit records are associated with building footprints using address normalization and spatial matching. Matches are assigned confidence and review statuses. Only trusted matches are currently used in public-facing development analysis.

These associations are estimates, not verified construction histories.

## 🛠️ Technology

| Component | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Mapping | MapLibre GL, OpenFreeMap |
| State management | Zustand, TanStack Query |
| Database | PostgreSQL(Supabase), PostGIS |
| Data processing | Python |
| Package management | pnpm |
| Hosting | Vercel |

## 🚀 Deployment

The project is developed locally using PostgreSQL/PostGIS and a pnpm workspace.

Production deployment is planned with:
- Vercel for the web applications.
- Managed PostgreSQL with PostGIS.
- GitHub for source control.
- Automated data ingestion as a future improvement.

See the repository README for installation and development instructions.

## 📚 Data & Licensing

TheChangingCity is an independent project and is not affiliated with the City and County of Denver or Colorado state government.

Third-party datasets and services retain their respective licenses and terms:

- Denver permit records: CC BY 3.0.
- OpenStreetMap data: ODbL 1.0, where applicable.
- Colorado State Basemap: subject to source-specific terms, including an unresolved restriction concerning resale.
- Mapillary imagery: subject to Mapillary's applicable API and imagery terms.

The project provides a free public visualization and does not offer bulk downloads of source building-footprint data.

## ⚠️ Limitations

- Not every permit can be matched to a building.
- Permit dates do not necessarily represent construction start or completion.
- Reported permit valuations are not verified final construction costs.
- Building attributes are inherited from source datasets.
- Historical records may be incomplete or outdated.

Matching rules and source data will evolve as the project improves.

## 📄 License

Original application code is licensed under the MIT License. Third-party datasets, imagery, and services are excluded and remain subject to their respective terms.

---

**TheChangingCity**
*Explore how cities grow, one building at a time.*