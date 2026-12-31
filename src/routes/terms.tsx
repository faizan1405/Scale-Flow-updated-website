import { createFileRoute, Link } from "@tanstack/react-router";
import { Words } from "@/components/site/Words";
import { useDB } from "@/data/store";
import { useReveal } from "@/lib/motion";
import { getBreadcrumbSchema } from "@/lib/seo-schema";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions | Scale Flow Web Studio India" },
      {
        name: "description",
        content:
          "Pricing terms for Scale Flow websites: starting prices, GST, admin panel, integrations and the 6 months of free technical support.",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Terms & Conditions | Scale Flow" },
      { property: "og:url", content: "https://www.joinscaleflow.in/terms" },
      { property: "og:type", content: "website" },
      {
        property: "og:image",
        content: "https://www.joinscaleflow.in/brand/scaleflow-social-card.png",
      },
    ],
    links: [{ rel: "canonical", href: "https://www.joinscaleflow.in/terms" }],
  }),
  component: Terms,
});

function Terms() {
  const ref = useReveal<HTMLElement>();
  const { site } = useDB();
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Terms & Conditions", path: "/terms" },
  ];
  // Text comes from Admin → Website Content → Terms. Numbered automatically.
  const items = site.terms.map((t, i) => ({ id: t.id, h: `${i + 1}. ${t.h}`, p: t.p }));
  return (
    <main id="main" ref={ref} className="surface-light px-6 pb-16 pt-28 sm:px-8 md:px-12 md:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getBreadcrumbSchema(breadcrumbs)) }}
      />
      <article className="mx-auto max-w-3xl">
        <p data-reveal className="label-mono mb-4 text-gold">
          Legal & Transparency
        </p>
        <Words as="h1" text="Terms & Conditions." className="font-display block t-display" />
        <p data-reveal className="mt-4 text-sm text-grey">
          Scale Flow Web Studio, Connaught Place, New Delhi
        </p>
        <div data-reveal className="mt-12 space-y-8 text-base leading-relaxed text-ivory/75">
          {items.map((it) => (
            <section key={it.id} className="space-y-2">
              <h2 className="font-display text-2xl text-ivory">{it.h}</h2>
              <p>{it.p}</p>
            </section>
          ))}
          <p className="border-t border-ivory/10 pt-8 text-sm">
            Questions about these terms?{" "}
            <Link to="/contact" className="link-underline text-gold">
              Contact us
            </Link>
            .
          </p>
        </div>
      </article>
    </main>
  );
}
