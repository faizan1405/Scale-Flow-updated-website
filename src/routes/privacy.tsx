import { createFileRoute, Link } from "@tanstack/react-router";
import { Words } from "@/components/site/Words";
import { useReveal } from "@/lib/motion";
import { getBreadcrumbSchema } from "@/lib/seo-schema";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | Scale Flow Web Studio India" },
      {
        name: "description",
        content:
          "Scale Flow's privacy and data protection policy. Learn how we handle client data, project briefs, and communications with confidentiality and integrity.",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Privacy Policy | Scale Flow" },
      {
        property: "og:description",
        content: "Transparent privacy policy and data practices for Scale Flow clients.",
      },
      { property: "og:url", content: "https://www.joinscaleflow.in/privacy" },
      { property: "og:type", content: "website" },
      {
        property: "og:image",
        content: "https://www.joinscaleflow.in/brand/scaleflow-social-card.png",
      },
    ],
    links: [{ rel: "canonical", href: "https://www.joinscaleflow.in/privacy" }],
  }),
  component: Privacy,
});

function Privacy() {
  const ref = useReveal<HTMLElement>();

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy" },
  ];

  return (
    <main id="main" ref={ref} className="surface-light px-6 pb-10 pt-24 sm:px-8 md:px-12 md:pt-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getBreadcrumbSchema(breadcrumbs)) }}
      />

      <article className="mx-auto max-w-4xl">
        <p data-reveal className="label-mono mb-3 text-gold">
          Legal & Transparency
        </p>
        <Words as="h1" text="Privacy Policy." italicLast className="font-display block t-display" />
        <p data-reveal className="mt-3 text-sm text-grey">
          Last updated: January 2027 · Scale Flow Web Studio, Connaught Place, New Delhi
        </p>

        <div data-reveal className="mt-8 space-y-7 text-base leading-relaxed text-ivory/75">
          <section className="space-y-3">
            <h2 className="font-display text-2xl text-ivory">1. Introduction</h2>
            <p>
              Scale Flow ("we", "our", or "us") operates the website{" "}
              <a href="https://joinscaleflow.in" className="link-underline text-gold">
                joinscaleflow.in
              </a>
              . We are dedicated to respecting your privacy, protecting your personal data, and
              maintaining strict client confidentiality across all our web design and development
              engagements in India and internationally.
            </p>
            <p>
              This Privacy Policy explains how we collect, store, and process information when you
              visit our website, browse our pricing packages, or reach out to us via WhatsApp,
              phone, or email.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-ivory">2. Information We Collect</h2>
            <p>
              We only collect data necessary to provide accurate estimates, communicate about
              project briefs, and build custom websites:
            </p>
            <ul className="list-inside list-disc space-y-2 pl-2">
              <li>
                <strong className="text-ivory">Direct Inquiries &amp; Lead Storage:</strong> Name,
                business name, phone/WhatsApp number, email address, and project requirements
                submitted via our Contact Inquiry Form are stored securely in our private database
                solely so our team can respond to your brief.
              </li>
              <li>
                <strong className="text-ivory">Technical &amp; Analytics Data (GA4):</strong>{" "}
                Anonymous usage and conversion telemetry via Google Analytics 4 (page views, device
                category, and non-identifying interaction events such as pricing enquiries or
                WhatsApp CTA clicks — never personal contact details) used exclusively to monitor
                site reliability, loading performance, and accessibility.
              </li>
              <li>
                <strong className="text-ivory">Zero Ad Trackers:</strong> We do not run invasive
                third-party advertising pixels (such as Meta Pixel), retargeting cookies, or sell
                user information to data brokers.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-ivory">
              3. Client Project Confidentiality & Intellectual Property
            </h2>
            <p>
              Every creative design, technical architecture, and proprietary strategy discussed with
              Scale Flow is held under strict professional confidentiality:
            </p>
            <ul className="list-inside list-disc space-y-2 pl-2">
              <li>
                Client design assets, copy, business plans, and database credentials provided for
                custom website development are encrypted and never shared with unauthorized third
                parties.
              </li>
              <li>
                Upon project completion and final settlement, all custom frontend source code,
                visual assets, and domain configurations are 100% owned by the client.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-ivory">4. How We Use Your Information</h2>
            <p>
              We use the information you share strictly to respond to project inquiries, prepare
              tailored proposals, coordinate milestones over WhatsApp, phone, or email, issue GST
              invoices, and provide post-launch technical support. We never use your contact details
              for unsolicited spam or sell them to third parties.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-ivory">
              5. WhatsApp &amp; Direct Communication
            </h2>
            <p>
              When you tap a WhatsApp button on our website, you are redirected to WhatsApp with a
              pre-filled message that you review and choose to send. Communications on WhatsApp are
              governed by WhatsApp's own end-to-end encryption and privacy terms in addition to our
              internal confidentiality standards.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-ivory">6. Cookies &amp; Local Storage</h2>
            <p>
              Our website uses minimal essential cookies and browser storage only for core site
              functionality, analytics measurement (GA4), and authenticated studio admin sessions.
              We do not deploy third-party cross-site advertising cookies or retargeting pixels.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-ivory">
              7. Data Security &amp; Access Controls
            </h2>
            <p>
              We protect inquiry records and client project assets using HTTPS/TLS encryption in
              transit, hashed admin credentials, signed HttpOnly session cookies, rate limiting on
              inquiry endpoints, and restricted studio team access on a need-to-know basis.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-ivory">8. Data Retention &amp; Deletion</h2>
            <p>
              Project inquiry leads and contract records are retained only as long as required to
              complete your engagement, honor the 6-month support window, or satisfy Indian
              accounting and GST statutory obligations. You may request early deletion of
              non-statutory inquiry data at any time.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-ivory">
              9. Third-Party Services &amp; External Links
            </h2>
            <p>
              Our portfolio links to live client websites, Google Maps, Instagram, and WhatsApp.
              Once you leave joinscaleflow.in via an external link, the destination website's
              privacy policy applies. Similarly, third-party infrastructure providers (such as
              hosting, payment gateways, or domain registrars chosen by the client) operate under
              their respective privacy policies.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-ivory">
              10. Your Rights Under Indian IT Act &amp; DPDP Act 2023
            </h2>
            <p>
              Scale Flow complies with India's Information Technology Act, 2000 (and amendments) and
              the Digital Personal Data Protection Act (DPDP Act 2023). You have the right to access
              the personal details you submitted, request corrections, withdraw consent for future
              communication, or request erasure of your inquiry record.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-ivory">
              11. Children's Privacy &amp; Policy Updates
            </h2>
            <p>
              Our services are intended for businesses, founders, and adult decision-makers and are
              not directed at individuals under 18 years of age. We may update this Privacy Policy
              periodically to reflect operational or legal changes; the latest revision date is
              always displayed at the top of this page.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-ivory">
              12. Contact Our Privacy &amp; Grievance Officer
            </h2>
            <p>
              If you have any questions about our data practices, wish to update your inquiry
              details, or request data removal, contact us at:
            </p>
            <div className="card-soft p-6">
              <p className="font-semibold text-ivory">Scale Flow Web Studio</p>
              <p className="mt-1 text-sm text-ivory/70">
                3rd Floor, 44, Regal Building, 69, Connaught Cir, Connaught Place, New Delhi, Delhi
                110001
              </p>
              <p className="mt-2 text-sm text-ivory/70">
                Email:{" "}
                <a href="mailto:business@joinscaleflow.in" className="link-underline text-gold">
                  business@joinscaleflow.in
                </a>
              </p>
              <p className="mt-1 text-sm text-ivory/70">
                Phone / WhatsApp:{" "}
                <a href="tel:+919873721207" className="link-underline text-gold">
                  +91 98737 21207
                </a>
              </p>
            </div>
          </section>

          <div className="border-t border-ivory/10 pt-8">
            <Link to="/" className="link-underline text-sm text-gold">
              ← Return to Scale Flow Homepage
            </Link>
          </div>
        </div>
      </article>
    </main>
  );
}
