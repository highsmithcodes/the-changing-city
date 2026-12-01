
import { Metadata } from "next";
import ContentPage from "../components/ContentPage";

export const metadata: Metadata = {
    title: "Data Sources & Licensing",
    description:
        "Explore the geographic datasets, construction permit records, map services, and licensing information behind TheChangingCity.",
};

export default function DataSourcesPage() {
    return (
        <ContentPage
            title="Data Sources"
            description="The datasets, services, and attribution behind TheChangingCity."
        >
            <section>
                <h2>Colorado Building Footprints</h2>
                <p>
                    Building footprint data is provided through the Colorado State
                    Basemap, published by the Colorado Office of Information Technology.
                    The dataset contains building geometry and associated attributes
                    used to visualize the built environment.
                </p>
                <p>
                    Source:{" "}
                    <a href="https://gis.colorado.gov/public/rest/services/OIT/Colorado_State_Basemap/MapServer/0" target="_blank" rel="noreferrer">
                        Colorado State Basemap – Building Footprints
                    </a>
                </p>
                <p>
                    The source dataset contains records associated with multiple
                    providers, including NGA and ORNL. Attribute-level provenance and
                    redistribution terms are still being reviewed.
                </p>
            </section>

            <section>
                <h2>Denver Construction Permits</h2>
                <p>
                    Denver construction permit records are sourced from the City and
                    County of Denver Open Data Catalog. These records provide information
                    about permitted construction activity, including permit dates,
                    classifications, addresses, reported valuations, and contractors
                    where available.
                </p>
                <p>
                    Source:{" "}
                    <a href="https://www.denvergov.org/opendata" target="_blank" rel="noreferrer">
                        Denver Open Data Catalog
                    </a>
                </p>
                <p>
                    The applicable Denver Open Data Catalog datasets identify
                    Creative Commons Attribution 3.0 licensing. Attribution is provided
                    to the City and County of Denver.
                </p>
                <p>
                    Permit valuations represent reported permit data. They should not
                    be interpreted as verified final construction costs or property values.
                </p>
            </section>

            <section>
                <h2>OpenStreetMap</h2>
                <p>
                    The Colorado State Basemap building footprint service identifies
                    OpenStreetMap as a source of building data. OpenStreetMap data is
                    made available under the Open Database License (ODbL).
                </p>
                <p>
                    <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
                        OpenStreetMap Copyright and License
                    </a>
                    {" · "}
                    <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer">
                        Open Database License
                    </a>
                </p>
            </section>

            <section>
                <h2>Derived Data</h2>
                <p>
                    TheChangingCity processes source datasets and creates derived
                    information, including permit-to-building matches, development
                    classifications, and geographic summaries.
                </p>
                <p>
                    These results are computational interpretations of source data.
                    They may contain errors or incomplete matches.
                </p>
            </section>

            <section>
                <h2>Mapping and Imagery Services</h2>
                <ul>
                    <li>
                        <a href="https://maplibre.org/" target="_blank" rel="noreferrer">MapLibre</a>
                        {" "}is used to render interactive maps.
                    </li>
                    <li>
                        <a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a>
                        {" "}provides map styles.
                    </li>
                    <li>
                        <a href="https://www.mapillary.com/" target="_blank" rel="noreferrer">Mapillary</a>
                        {" "}provides street-level imagery where available.
                    </li>
                </ul>
            </section>

            <section>
                <h2>Data Limitations</h2>
                <p>
                    Public datasets can be incomplete, outdated, inconsistent, or
                    inaccurate. Source coverage, update schedules, licensing, and
                    attribution requirements may differ between datasets.
                </p>
                <p>
                    See our <a href="/methodology">methodology</a> for details about
                    how source data is processed and interpreted.
                </p>
            </section>
        </ContentPage>
    );
}
