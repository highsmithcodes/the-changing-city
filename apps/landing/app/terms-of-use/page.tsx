
import { Metadata } from "next";
import ContentPage from "../components/ContentPage";

export const metadata: Metadata = {
    title: "Terms of Use",
    description:
        "Review the terms and conditions for using TheChangingCity, including data accuracy, third-party sources, and acceptable use.",
};

export default function TermsOfUsePage() {
    return (
        <ContentPage
            title="Terms of Use"
            description="The terms and conditions governing your use of TheChangingCity."
        >
            <p className="text-xs">
                Last updated: November 17, 2026
            </p>

            <section>
                <h2>1. Acceptance of Terms</h2>
                <p>
                    By accessing or using TheChangingCity, you agree to these Terms
                    of Use. If you do not agree, please discontinue use of the platform.
                </p>
            </section>

            <section>
                <h2>2. About TheChangingCity</h2>
                <p>
                    TheChangingCity is an independent project that provides interactive
                    visualizations of buildings, construction permits, and urban
                    development using publicly available and third-party data.
                </p>
                <p>
                    TheChangingCity is not affiliated with, endorsed by, or operated
                    by the City and County of Denver, the State of Colorado, or any
                    other government agency.
                </p>
            </section>

            <section>
                <h2>3. Free Access</h2>
                <p>
                    The platform is currently provided free of charge. We do not
                    currently offer paid subscriptions, premium features, or paid
                    access to the platform.
                </p>
                <p>
                    We reserve the right to modify, suspend, or discontinue features
                    or services as the project evolves.
                </p>
            </section>

            <section>
                <h2>4. Informational Purposes Only</h2>
                <p>
                    All maps, visualizations, classifications, statistics, and
                    associated information are provided for general informational
                    and exploratory purposes only.
                </p>
                <p>
                    The platform is not an official government record, permitting
                    system, property valuation service, surveying tool, or source
                    of professional advice.
                </p>
                <p>
                    Information should not be relied upon as the sole basis for
                    financial, commercial, investment, construction, legal, or
                    property-related decisions.
                </p>
            </section>

            <section>
                <h2>5. Data Accuracy and Limitations</h2>
                <p>
                    Information is derived from public datasets and automated
                    processing. Source data may be incomplete, outdated, inaccurate,
                    or inconsistent.
                </p>
                <p>
                    Permit-to-building associations, development classifications,
                    geographic summaries, and other derived information are estimates
                    and may contain errors.
                </p>
                <p>
                    Reported permit valuations are not verified final construction
                    costs, market values, or appraisals.
                </p>
                <p>
                    We do not guarantee the accuracy, completeness, timeliness,
                    availability, or suitability of any information presented.
                </p>
            </section>

            <section>
                <h2>6. Acceptable Use</h2>
                <p>
                    You agree not to:
                </p>
                <ul>
                    <li>Use the platform for unlawful purposes.</li>
                    <li>Attempt to disrupt, damage, or compromise the platform.</li>
                    <li>Attempt to gain unauthorized access to systems or data.</li>
                    <li>Interfere with the availability or performance of the service.</li>
                    <li>Bypass technical restrictions or access controls.</li>
                    <li>Use automated requests in a manner that places unreasonable
                        load on the platform or its providers.</li>
                </ul>
                <p>
                    We may restrict access when necessary to protect the platform,
                    its infrastructure, or other users.
                </p>
            </section>

            <section>
                <h2>7. Third-Party Data and Services</h2>
                <p>
                    The platform incorporates data, imagery, maps, and services
                    provided by third parties. Those materials remain subject to
                    their respective licenses, attribution requirements, and terms.
                </p>
                <p>
                    Your use of third-party materials through the platform does not
                    grant ownership of those materials or rights beyond those
                    provided by their respective licenses.
                </p>
                <p>
                    Additional information is available on our{" "}
                    <a href="/data-sources">Data Sources</a> page.
                </p>
            </section>

            <section>
                <h2>8. Intellectual Property</h2>
                <p>
                    The platform's original software, design, branding, and
                    original content are owned by or licensed to TheChangingCity,
                    except where otherwise indicated.
                </p>
                <p>
                    Third-party datasets, map resources, imagery, and other
                    materials are not claimed as our exclusive property.
                </p>
                <p>
                    Nothing in these terms overrides the rights or obligations
                    established by applicable third-party licenses.
                </p>
            </section>

            <section>
                <h2>9. Availability and Changes</h2>
                <p>
                    We make reasonable efforts to keep the platform available,
                    but do not guarantee uninterrupted access or error-free operation.
                </p>
                <p>
                    Features, datasets, geographic coverage, and functionality
                    may change or be removed without notice.
                </p>
            </section>

            <section>
                <h2>10. Disclaimer of Warranties</h2>
                <p>
                    To the maximum extent permitted by applicable law, the platform
                    and its content are provided on an "as is" and "as available"
                    basis, without warranties of any kind, whether express or implied.
                </p>
                <p>
                    This includes implied warranties of merchantability, fitness
                    for a particular purpose, and non-infringement, to the extent
                    permitted by law.
                </p>
            </section>

            <section>
                <h2>11. Limitation of Liability</h2>
                <p>
                    To the maximum extent permitted by applicable law, TheChangingCity
                    and its contributors shall not be liable for indirect, incidental,
                    special, consequential, or punitive damages, or for losses arising
                    from reliance on information presented through the platform.
                </p>
                <p>
                    Nothing in these terms excludes liability that cannot legally
                    be excluded or limited.
                </p>
            </section>

            <section>
                <h2>12. Changes to These Terms</h2>
                <p>
                    We may revise these terms as the platform evolves. Updated terms
                    will be published on this page with a revised date. Continued
                    use of the platform after changes take effect constitutes
                    acceptance of the revised terms, to the extent permitted by law.
                </p>
            </section>
        </ContentPage>
    );
}
