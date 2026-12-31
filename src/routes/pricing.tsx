import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  BadgeIndianRupee,
  ChevronDown,
  Clock,
  LifeBuoy,
  Plug,
  Search,
  Smartphone,
  SlidersHorizontal,
} from "lucide-react";
import { Words } from "@/components/site/Words";
import { PricingCards } from "@/components/site/PricingCards";
import { WhatsAppIcon, WhatsAppLink } from "@/components/site/WhatsApp";
import { useDB } from "@/data/store";
import { useReveal } from "@/lib/motion";
import { formatINR } from "@/lib/quote";
import { getBreadcrumbSchema, getFaqSchema } from "@/lib/seo-schema";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Website Pricing in India | Scale Flow, New Delhi" },
      {
        name: "description",
        content:
          "Clear website prices: Business from ₹15,000, E-commerce from ₹30,000, 3D Interactive from ₹40,000, or a fully customized website. 6 months free support. Enquire on WhatsApp.",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Website Pricing | Scale Flow" },
      { property: "og:url", content: "https://www.joinscaleflow.in/pricing" },
      { property: "og:type", content: "website" },
      {
        property: "og:image",
        content: "https://www.joinscaleflow.in/brand/scaleflow-social-card.png",
      },
    ],
    links: [{ rel: "canonical", href: "https://www.joinscaleflow.in/pricing" }],
  }),
  component: PricingPage,
});

const INCLUDED = [
  {
    icon: Smartphone,
    t: "Mobile-friendly design",
    d: "Looks right on every phone, tablet and laptop.",
  },
  { icon: Search, t: "Basic SEO setup", d: "Ready for Google from day one." },
  { icon: WhatsAppIcon, t: "WhatsApp button", d: "Customers reach you in one tap." },
  { icon: Clock, t: "Live in 7–14 days", d: "Most websites go live within two weeks." },
  { icon: LifeBuoy, t: "6 months free support", d: "Bug and error fixes after launch." },
] as const;

function PricingPage() {
  const ref = useReveal<HTMLElement>();
  const { features } = useDB();
  const adminPrice = features.find((f) => f.id === "admin")?.price ?? 10000;
  const [open, setOpen] = useState<number | null>(0);

  const addons = [
    {
      icon: SlidersHorizontal,
      t: "Admin panel",
      d: "Update your content yourself, without a developer.",
      p: `+${formatINR(adminPrice)}`,
    },
    {
      icon: Plug,
      t: "Extra integration",
      d: "Per third-party tool. Payment gateway is included in E-commerce.",
      p: "+₹5,000",
    },
    {
      icon: BadgeIndianRupee,
      t: "GST",
      d: "Charged on the final amount.",
      p: "18%",
    },
  ];

  const faqs = [
    {
      q: "Are these the final prices?",
      a: "They are starting prices. Send us your requirement on WhatsApp and we confirm the exact price after a quick discussion.",
    },
    {
      q: "Is GST included?",
      a: "No. 18% GST is charged additionally on the final amount.",
    },
    {
      q: "Is a payment gateway included in the E-commerce package?",
      a: "Yes. The payment gateway is included in the E-commerce package. Any other integration is ₹5,000 each.",
    },
    {
      q: "Do I get an admin panel?",
      a: `An admin panel is optional and costs ${formatINR(adminPrice)} extra with any package.`,
    },
    {
      q: "What does the 6 months free support cover?",
      a: "Bug and error fixes from launch. Redesigns, new pages and new features are quoted separately.",
    },
    {
      q: "Are domain and hosting included?",
      a: "No. Domain and hosting are arranged by the client and are not part of the package price.",
    },
  ];

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Pricing", path: "/pricing" },
  ];

  return (
    <main id="main" ref={ref} className="px-5 pb-12 pt-28 sm:px-8 md:px-12 md:pb-16 md:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            getBreadcrumbSchema(breadcrumbs),
            getFaqSchema(faqs.map((f) => ({ question: f.q, answer: f.a }))),
          ]),
        }}
      />
      <div className="mx-auto max-w-7xl">
        {/* header */}
        <header className="mx-auto max-w-2xl text-center">
          <p className="label-mono mb-3 text-gold">Pricing</p>
          <Words
            as="h1"
            text="Clear prices. No surprises."
            italicLast
            className="font-display block t-display"
          />
          <p className="mt-4 text-base text-ivory/60 md:text-lg">
            Four ways to get your website. Pick one, message us on WhatsApp, and we reply with your
            exact price.
          </p>
        </header>

        {/* packages */}
        <section aria-label="Packages" className="mt-8 md:mt-12">
          <PricingCards showNote={false} />
        </section>

        {/* included in every package */}
        <section aria-labelledby="inc-title" className="mt-12 md:mt-16">
          <h2 id="inc-title" className="font-display t-h3 text-center">
            Included in every package
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
            {INCLUDED.map((it, i) => (
              <li
                key={it.t}
                className={cn(
                  "card-soft flex flex-col gap-2 p-4",
                  i === INCLUDED.length - 1 && "col-span-2 md:col-span-1",
                )}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/10 text-gold">
                  <it.icon className="h-[18px] w-[18px]" />
                </span>
                <span className="text-sm font-semibold">{it.t}</span>
                <span className="text-xs leading-snug text-ivory/55">{it.d}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* add-ons */}
        <section aria-labelledby="add-title" className="mx-auto mt-12 max-w-3xl md:mt-16">
          <h2 id="add-title" className="font-display t-h3 text-center">
            Add-ons &amp; taxes
          </h2>
          <ul className="card-soft mt-5 divide-y divide-ivory/10 overflow-hidden">
            {addons.map((a) => (
              <li key={a.t} className="flex items-center gap-4 px-4 py-4 md:px-6">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold">
                  <a.icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold">{a.t}</span>
                  <span className="block text-xs leading-snug text-ivory/55 md:text-sm">{a.d}</span>
                </span>
                <span className="shrink-0 font-display text-xl text-gold">{a.p}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* FAQ */}
        <section aria-labelledby="pfaq-title" className="mx-auto mt-12 max-w-3xl md:mt-16">
          <h2 id="pfaq-title" className="font-display t-h3 text-center">
            Pricing questions
          </h2>
          <ul className="mt-5 space-y-2.5">
            {faqs.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.q} className="card-soft overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left text-[15px] font-semibold md:px-6"
                  >
                    {f.q}
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-gold transition-transform",
                        isOpen && "rotate-180",
                      )}
                    />
                  </button>
                  {isOpen && (
                    <p className="px-4 pb-4 text-sm leading-relaxed text-ivory/65 md:px-6">{f.a}</p>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-center text-xs text-grey">
            Full details in our{" "}
            <Link to="/terms" className="underline-offset-4 hover:underline">
              Terms &amp; Conditions
            </Link>
            .
          </p>
        </section>

        {/* CTA */}
        <section className="mx-auto mt-12 max-w-3xl md:mt-16">
          <div className="card-soft mesh-bronze flex flex-col items-center gap-4 p-6 text-center md:p-10">
            <h2 className="font-display t-h2">Not sure which one fits?</h2>
            <p className="max-w-md text-sm text-ivory/65 md:text-base">
              Tell us about your business on WhatsApp. We suggest the right package and send your
              exact price.
            </p>
            <WhatsAppLink
              source="pricing_page_cta"
              message="Hi Scale Flow, I saw your pricing page. Which package fits my business?"
              className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#25D366,#128C7E)] px-7 py-4 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(18,140,126,0.9)] transition hover:brightness-105"
            >
              <WhatsAppIcon className="h-5 w-5" /> Enquire on WhatsApp
            </WhatsAppLink>
          </div>
        </section>
      </div>
    </main>
  );
}
