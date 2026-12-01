
import { Metadata } from "next";
import ContentPage from "../components/ContentPage";

export const metadata: Metadata = {
    title: "Data Methodology",
    description:
        "Learn how TheChangingCity processes building footprints and construction permits to explore urban development.",
};

export default function MethodologyPage() {
    return (
        <ContentPage
            title="Methodology"
            description="How we turn public datasets into an interactive view of urban development."
        >
            <section>
                <h2>Overview</h2>
                <p>
                    TheChangingCity combines building footprints, construction permit
                    records, and geographic information to explore how cities develop
                    over time.
                </p>
                <p>
                    Our process involves collecting source data, standardizing records,
                    matching permits to buildings, and presenting the resulting
                    information through interactive maps.
                </p>
            </section>

            <section>
                <h2>Data Collection</h2>
                <p>
                    Building footprint data and construction permit records are obtained
                    from their respective public data services. Source records are
                    imported into PostgreSQL with PostGIS for geographic processing.
                </p>
            </section>

            <section>
                <h2>Permit Processing</h2>
                <p>
                    Permit records are standardized and evaluated using available
                    attributes, including permit number, address, issue date,
                    classification, contractor, and reported valuation.
                </p>
                <p>
                    The initial Denver analysis focuses on permits classified as
                    New Building. Other permit classifications may be incorporated
                    as the project evolves.
                </p>
            </section>

            <section>
                <h2>Matching Permits to Buildings</h2>
                <p>
                    Construction permits and building footprints are separate datasets.
                    We use address information and geographic relationships to associate
                    permits with building footprints.
                </p>
                <ul>
                    <li><strong>High confidence:</strong> Strong address and spatial agreement.</li>
                    <li><strong>Medium confidence:</strong> A unique address-based match with less spatial evidence.</li>
                    <li><strong>Needs review:</strong> Ambiguous or incomplete matches.</li>
                </ul>
                <p>
                    A permit may not correspond to a single building, and a building
                    may have multiple associated permits. Matches are estimates, not
                    official confirmations.
                </p>
            </section>

            <section>
                <h2>Building Classification</h2>
                <p>
                    Building occupancy attributes are used to group footprints into
                    broad categories such as residential, commercial, industrial,
                    and mixed use where the source information supports that distinction.
                </p>
            </section>

            <section>
                <h2>Visualization</h2>
                <p>
                    Building footprints are rendered as geographic features. Users can
                    explore development by year, filter by building category, and inspect
                    individual buildings and their associated permit information.
                </p>
                <p>
                    Displayed years and classifications are based on available source
                    records and derived matches. Missing information should not be
                    interpreted as an absence of development.
                </p>
            </section>

            <section>
                <h2>Limitations</h2>
                <ul>
                    <li>Not every construction permit can be matched to a building.</li>
                    <li>Permit dates may not represent the actual start or completion of construction.</li>
                    <li>Reported permit valuations are not verified final construction costs.</li>
                    <li>Building footprints and attributes may be incomplete or outdated.</li>
                    <li>Automated matching can produce incorrect associations.</li>
                </ul>
            </section>
        </ContentPage>
    );
}
