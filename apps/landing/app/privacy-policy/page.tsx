
import { Metadata } from "next";
import ContentPage from "../components/ContentPage";

export const metadata: Metadata = {
    title: "Privacy Policy",
    description:
        "Learn how TheChangingCity handles website analytics, technical information, and privacy. A free, privacy-conscious urban development project.",
};

export default function PrivacyPolicyPage() {
    return (
        <ContentPage
            title="Privacy Policy"
            description="How we handle information when you visit TheChangingCity."
        >
            <p className="text-xs">
                Last updated: November 17, 2026
            </p>

            <section>
                <h2>1. Overview</h2>
                <p>
                    TheChangingCity is a free, independent platform for exploring
                    buildings, construction activity, and urban development through
                    publicly available data.
                </p>
                <p>
                    We aim to collect as little visitor information as reasonably
                    possible. We do not sell personal information, operate advertising
                    networks, or offer paid user accounts.
                </p>
            </section>

            <section>
                <h2>2. Information We Collect</h2>
                <p>
                    When you visit the website, certain technical information may be
                    processed by our hosting and infrastructure providers. This can
                    include IP addresses, browser information, requested pages,
                    timestamps, and diagnostic information.
                </p>
                <p>
                    We may also receive information you voluntarily provide if you
                    contact us.
                </p>
            </section>

            <section>
                <h2>3. Website Analytics</h2>
                <p>
                    We use Umami Analytics to understand general website traffic and
                    improve the platform.
                </p>
                <p>
                    Umami is designed to operate without tracking cookies or
                    cross-site tracking. Analytics may include page views, referring
                    websites, browser and device information, and approximate geographic
                    location.
                </p>
                <p>
                    Umami processes visitor IP addresses and browser information to
                    generate anonymous session identifiers and location metrics.
                    IP addresses are not stored as fields in standard analytics session
                    records. Infrastructure providers may separately process or record
                    technical information as part of operating their services.
                </p>
                <p>
                    We do not intentionally use analytics to identify individual
                    visitors or track them across unrelated websites.
                </p>
                <p>
                    Learn more about{" "}
                    <a href="https://umami.is/" target="_blank" rel="noreferrer">
                        Umami Analytics
                    </a>.
                </p>
            </section>

            <section>
                <h2>4. Cookies and Local Storage</h2>
                <p>
                    We do not intentionally use advertising cookies or analytics
                    cookies. Our planned Umami analytics integration does not require
                    tracking cookies.
                </p>
                <p>
                    We do not currently use cookies for advertising, personalized
                    marketing, or cross-site tracking. Our hosting providers or
                    third-party services may use technically necessary mechanisms
                    as part of delivering their services.
                </p>
            </section>

            <section>
                <h2>5. Third-Party Services</h2>
                <p>
                    The platform relies on third-party services to provide maps,
                    geographic information, imagery, analytics, and website
                    infrastructure.
                </p>
                <ul>
                    <li>
                        <a href="https://openfreemap.org/" target="_blank" rel="noreferrer">
                            OpenFreeMap
                        </a>
                        {" "}provides map styles and related map resources.
                    </li>
                    <li>
                        <a href="https://mapillary.com/" target="_blank" rel="noreferrer">
                            Mapillary
                        </a>
                        {" "}provides street-level imagery where available.
                    </li>
                    <li>
                        <a href="https://umami.is/" target="_blank" rel="noreferrer">
                            Umami
                        </a>
                        {" "}provides website analytics.
                    </li>
                </ul>
                <p>
                    When your browser requests resources from these providers, they
                    may receive technical information such as your IP address and
                    browser request metadata. Their own privacy policies and terms
                    govern their services.
                </p>
            </section>

            <section>
                <h2>6. How We Use Information</h2>
                <p>Information may be used to:</p>
                <ul>
                    <li>Operate and maintain the website.</li>
                    <li>Understand general website usage and performance.</li>
                    <li>Diagnose errors and prevent abuse.</li>
                    <li>Respond to messages and requests.</li>
                    <li>Improve the platform and its features.</li>
                </ul>
            </section>

            <section>
                <h2>7. Data Sharing and Retention</h2>
                <p>
                    We do not sell visitor information or share it with advertisers.
                    Information may be processed by service providers when necessary
                    to operate the platform.
                </p>
                <p>
                    Technical logs and analytics records are retained according to
                    the retention policies and configuration of the services involved.
                    Retention periods may differ between providers.
                </p>
            </section>

            <section>
                <h2>8. Your Privacy Rights</h2>
                <p>
                    Depending on where you live, you may have rights concerning
                    personal information, including rights to access, correct, or
                    request deletion of information.
                </p>
                <p>
                    Applicable rights depend on your location and the circumstances
                    of the processing.
                </p>
            </section>

            <section>
                <h2>9. Changes to This Policy</h2>
                <p>
                    We may update this policy as the platform, its infrastructure,
                    or applicable requirements change. Updates will be published
                    on this page with a revised date.
                </p>
            </section>
        </ContentPage>
    );
}
