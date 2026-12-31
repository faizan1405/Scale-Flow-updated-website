import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Briefcase,
  Check,
  Code2,
  FileDown,
  Image as ImageIcon,
  Info,
  LayoutTemplate,
  ShoppingBag,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { byOrder, useDB } from "@/data/store";
import { Words } from "@/components/site/Words";
import { WhatsAppIcon } from "@/components/site/WhatsApp";
import { btnGhost, btnPrimary, btnWhatsApp } from "@/components/site/Magnetic";
import {
  buildQuotation,
  buildQuoteMessage,
  calculateQuote,
  featuresFor,
  formatINR,
  quotationFilename,
  whatsappLink,
  type QuoteDetails,
} from "@/lib/quote";
import { loadGsap, prefersReducedMotion, useGsapEffect } from "@/lib/motion";
import { trackCalculatorLead, trackQuotePdfDownload, trackWhatsAppClick } from "@/lib/analytics";
import { submitLeadFn } from "@/lib/leads";
import { cn } from "@/lib/utils";
import { CALCULATOR_SCHEMA, getBreadcrumbSchema, getFaqSchema } from "@/lib/seo-schema";

export const Route = createFileRoute("/build-your-website")({
  validateSearch: (search: Record<string, unknown>): { ref?: string } =>
    typeof search["ref"] === "string" ? { ref: search["ref"] } : {},
  head: () => ({
    meta: [
      { title: "Website Cost Calculator India | Instant Website Price Estimate in ₹ — Scale Flow" },
      {
        name: "description",
        content:
          "Calculate your custom website design & development cost in India instantly. Transparent pricing in INR (₹): Basic, Business Pro & Portfolio from ₹15,000, E-commerce from ₹30,000, 3D websites from ₹40,000, and custom websites on WhatsApp.",
      },
      {
        name: "keywords",
        content:
          "website cost calculator india, website design cost in india, how much does a website cost in india, website price calculator inr, instant website quotation online, web development price list india, startup website cost india",
      },
      {
        property: "og:title",
        content: "Website Cost Calculator India | Instant Website Estimate in ₹",
      },
      {
        property: "og:description",
        content:
          "Transparent website pricing for Indian businesses and startups. Calculate custom estimate in minutes and connect on WhatsApp.",
      },
      { property: "og:url", content: "https://www.joinscaleflow.in/build-your-website" },
      { property: "og:type", content: "website" },
      {
        property: "og:image",
        content: "https://www.joinscaleflow.in/brand/scaleflow-social-card.png",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Website Cost Calculator India | Scale Flow" },
      {
        name: "twitter:description",
        content:
          "Calculate your website design and development cost in India with instant transparent estimates in ₹.",
      },
      {
        name: "twitter:image",
        content: "https://www.joinscaleflow.in/brand/scaleflow-social-card.png",
      },
    ],
    links: [{ rel: "canonical", href: "https://www.joinscaleflow.in/build-your-website" }],
  }),
  component: Builder,
});

const STEPS = ["Type", "Goals", "Features", "Estimate", "Send"];
const PKG_ICONS: Record<string, LucideIcon> = {
  basic: LayoutTemplate,
  business: Briefcase,
  portfolio: ImageIcon,
  ecommerce: ShoppingBag,
  "3d": Box,
  app: Code2,
};

/** Goals guide which features are highlighted as recommended. They never select anything automatically. */
const GOALS: { label: string; suggests: string[] }[] = [
  { label: "Generate qualified inquiries", suggests: ["forms", "whatsapp"] },
  { label: "Sell products online", suggests: ["ecommerce", "payments", "products"] },
  { label: "Showcase products or services", suggests: ["products", "animations"] },
  { label: "Build premium brand perception", suggests: ["animations", "three"] },
  { label: "Accept bookings", suggests: ["booking", "payments"] },
  { label: "Manage content independently", suggests: ["admin", "blog"] },
  { label: "Create an interactive experience", suggests: ["three", "animations"] },
];

function validateDetails(d: { name: string; business: string; phone: string }) {
  const e: Partial<Record<"name" | "business" | "phone", string>> = {};
  const name = d.name.trim();
  const business = d.business.trim();
  const phone = d.phone.trim();
  if (name.length < 2) e.name = "Please enter your name";
  else if (name.length > 80) e.name = "Name must be at most 80 characters";
  if (business.length < 2) e.business = "Please enter your business name";
  else if (business.length > 100) e.business = "Business name must be at most 100 characters";
  if (!/^\+?[\d\s-]{8,16}$/.test(phone)) e.phone = "Enter a valid WhatsApp number";
  return e;
}

function Builder() {
  const db = useDB();
  const { ref } = Route.useSearch();
  const refProject = db.projects.find((p) => p.slug === ref);
  const packages = useMemo(() => db.packages.filter((p) => p.enabled).sort(byOrder), [db.packages]);
  const [step, setStep] = useState(0);
  const [pkgId, setPkgId] = useState<string>();
  const [goals, setGoals] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [d, setD] = useState({ name: "", business: "", phone: "", extra: "" });
  const [errors, setErrors] = useState<Partial<Record<"name" | "business" | "phone", string>>>({});
  const top = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const pkg = packages.find((p) => p.id === pkgId);
  const avail = featuresFor(pkg, db.features);
  const included = avail.filter((f) => f.included);
  const optional = avail.filter((f) => !f.included);
  const quote = calculateQuote(pkg, db.features, selected);
  const suggested = new Set(
    GOALS.filter((g) => goals.includes(g.label)).flatMap((g) => g.suggests),
  );
  const details: QuoteDetails = {
    name: d.name,
    business: d.business,
    phone: d.phone,
    businessType: pkg?.name ?? "",
    description: d.extra,
    timeline: "",
    referenceUrl: "",
    goals,
    referenceProject: refProject
      ? [refProject.title, refProject.liveUrl].filter(Boolean).join(" — ")
      : undefined,
  };
  const message = buildQuoteMessage(pkg, quote, details);
  const waUrl = whatsappLink(db.settings.whatsapp, message);

  // The PDF module is preloaded on the last step so the download can start inside the click itself
  // (mobile browsers block downloads/new tabs that happen after an async wait).
  const pdfMod = useRef<typeof import("@/lib/quote-pdf") | null>(null);
  useEffect(() => {
    if (step === 4 && !pdfMod.current)
      void import("@/lib/quote-pdf").then((m) => (pdfMod.current = m));
  }, [step]);
  const [handoff, setHandoff] = useState<{
    pdf: "ok" | "failed";
    wa: "ok" | "blocked";
    url: string | undefined;
    file: string;
    sig: string;
  } | null>(null);
  const sig = message; // anything that changes the quotation changes the message
  const stale = handoff && handoff.sig !== sig;

  const makePdf = () => {
    const now = new Date();
    const file = quotationFilename(details, now);
    const mod = pdfMod.current;
    if (!mod) return { file, url: undefined };
    const blob = mod.renderQuotationPdf(buildQuotation(pkg, quote, details, now), {
      email: db.settings.email || "business@joinscaleflow.in",
      phone:
        "+" + db.settings.whatsapp.replace(/\D/g, "").replace(/^(\d{2})(\d{5})(\d+)$/, "$1 $2 $3"),
      office: db.settings.location,
    });
    return { file, url: URL.createObjectURL(blob) };
  };
  const download = (url: string, file: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = file;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  const openWhatsApp = () => {
    const w = window.open(waUrl, "_blank");
    if (w) w.opener = null;
    return !!w;
  };
  const finish = () => {
    if (!validate()) return;
    if (handoff?.url) URL.revokeObjectURL(handoff.url);
    let pdf: "ok" | "failed" = "failed";
    let made: { file: string; url: string | undefined } = {
      file: quotationFilename(details, new Date()),
      url: undefined,
    };
    try {
      made = makePdf();
      if (made.url) {
        download(made.url, made.file);
        pdf = "ok";
      }
    } catch (err) {
      console.error(err);
    }
    const wa = openWhatsApp() ? "ok" : "blocked";
    const eventParams = {
      packageId: pkg?.id ?? "unknown",
      packageName: pkg?.name ?? "Unknown",
      estimatedTotal: quote.total,
      addonsCount: quote.addons.length,
      isCustom: quote.isCustom,
    };
    if (pdf === "ok") trackQuotePdfDownload(eventParams);
    if (wa === "ok") trackWhatsAppClick("calculator_submit", pkg?.name);
    trackCalculatorLead({ ...eventParams, pdfStatus: pdf, whatsappStatus: wa });
    void submitLeadFn({
      data: {
        source: "calculator",
        name: d.name.trim(),
        business: d.business.trim(),
        phone: d.phone.trim(),
        packageName: pkg?.name ?? "",
        estimatedBudget: quote.total !== null ? formatINR(quote.total) : "Custom quotation",
        goals,
        features: [
          ...quote.included.map((f) => `${f.name} (included)`),
          ...quote.addons.map((a) => a.name),
        ],
        message: d.extra.trim(),
        referenceProject: details.referenceProject,
      },
    }).catch(() => {
      // Never block user PDF download or WhatsApp handoff if lead persistence fails
    });
    setHandoff({ pdf, wa, url: made.url, file: made.file, sig });
  };

  const firstStep = useRef(true);
  useGsapEffect(
    ({ gsap }) => {
      if (firstStep.current) return void (firstStep.current = false);
      const el = panel.current;
      if (!el) return;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 24, clipPath: "inset(0% 0% 8% 0%)" },
          { opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "expo.out" },
        );
        gsap.fromTo(
          el.querySelectorAll("[data-card]"),
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.7, ease: "expo.out", stagger: 0.04, delay: 0.1 },
        );
      }, el);
      return () => ctx.revert();
    },
    [step],
  );

  const go = (n: number) => {
    if (n === 5) return;
    setStep(n);
    top.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  };
  const validate = () => {
    const e = validateDetails(d);
    setErrors(e);
    return Object.keys(e).length === 0;
  };
  const canNext = step === 0 ? !!pkg : true;
  const toggle = (list: string[], v: string) =>
    list.includes(v) ? list.filter((x) => x !== v) : [...list, v];

  return (
    <main
      id="main"
      className="surface-light min-h-screen px-5 pb-16 pt-28 sm:px-8 md:px-12 md:pt-32"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="label-mono mb-4 text-gold">Free estimate · takes 2 minutes</p>
            <Words
              as="h1"
              text="Get your website price in 2 minutes."
              italicLast
              className="font-display block t-display"
            />
            <p className="mt-4 text-base text-ivory/65">
              Pick a type, tick what you need, and see your price instantly. Download it as a PDF or
              send it to us on WhatsApp.
            </p>
          </div>
          <ul className="flex flex-wrap gap-2">
            {["No obligation", "Instant PDF quote", "Reply on WhatsApp"].map((t) => (
              <li key={t} className="chip">
                <Check className="h-3.5 w-3.5 text-gold" /> {t}
              </li>
            ))}
          </ul>
        </div>
        {refProject && (
          <p className="mt-6 inline-flex rounded-full border border-gold/40 px-4 py-2 text-sm text-gold">
            Reference project: {refProject.title}
          </p>
        )}

        <div ref={top} className="scroll-mt-28" />
        <ol
          className="card-soft mt-8 flex items-center gap-1 overflow-x-auto p-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Progress"
        >
          {STEPS.map((s, i) => (
            <li key={s} className="flex flex-1 items-center">
              <button
                type="button"
                disabled={i > step}
                onClick={() => go(i)}
                aria-label={`Step ${i + 1}: ${s}`}
                aria-current={i === step ? "step" : undefined}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-full px-3 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed",
                  i === step
                    ? "bg-ivory text-midnight"
                    : i < step
                      ? "text-ivory hover:bg-navy"
                      : "text-ivory/40",
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    i === step
                      ? "bg-gold text-white"
                      : i < step
                        ? "bg-gold/15 text-gold"
                        : "bg-navy text-ivory/40",
                  )}
                >
                  {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <span
                  className={cn("whitespace-nowrap", i === step ? "inline" : "hidden md:inline")}
                >
                  {s}
                </span>
              </button>
            </li>
          ))}
        </ol>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <div ref={panel} key={step}>
              {step === 0 && (
                <fieldset>
                  <legend className="font-display mb-5 t-h3">What are you trying to build?</legend>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {packages.map((p) => {
                      const on = p.id === pkgId;
                      const I = PKG_ICONS[p.id] ?? LayoutTemplate;
                      return (
                        <button
                          key={p.id}
                          data-card
                          onClick={() => {
                            setPkgId(p.id);
                            setSelected([]);
                            // Move on automatically: one tap = next step.
                            window.setTimeout(() => go(1), 280);
                          }}
                          aria-pressed={on}
                          className={cn(
                            "select-card flex w-full items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all duration-200",
                            on
                              ? "border-gold bg-gold/[0.06]"
                              : "border-ivory/10 bg-card hover:-translate-y-0.5 hover:border-ivory/30 hover:shadow-[var(--shadow-soft)]",
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors",
                              on ? "bg-gold text-white" : "bg-gold/10 text-gold",
                            )}
                          >
                            <I className="h-5 w-5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[15px] font-semibold leading-tight">
                              {p.name}
                            </span>
                            <span className="mt-0.5 block truncate text-xs text-ivory/55">
                              {p.tagline}
                            </span>
                          </span>
                          <span className="shrink-0 text-right">
                            <span className="block text-[10px] font-semibold uppercase tracking-wider text-ivory/45">
                              {p.price !== null ? "From" : "Price"}
                            </span>
                            <span className="block text-sm font-bold text-gold">
                              {p.price !== null ? formatINR(p.price) : "Custom"}
                            </span>
                          </span>
                          <ArrowRight className="h-4 w-4 shrink-0 text-ivory/30" />
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-xs text-ivory/50">
                    Tap one — we'll move you to the next step.
                  </p>
                </fieldset>
              )}

              {step === 1 && (
                <fieldset>
                  <legend className="font-display mb-3 t-h3">
                    What should your website accomplish?
                  </legend>
                  <p className="mb-8 text-sm text-ivory/55">
                    Choose any that apply. We'll highlight the functionality that supports them —
                    nothing is added for you.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {GOALS.map((g) => {
                      const on = goals.includes(g.label);
                      return (
                        <button
                          key={g.label}
                          data-card
                          aria-pressed={on}
                          onClick={() => setGoals((s) => toggle(s, g.label))}
                          className={cn(
                            "select-card flex items-center gap-2.5 rounded-full border px-5 py-3 text-sm transition-all duration-300",
                            on
                              ? "border-gold bg-gold text-midnight"
                              : "border-ivory/15 bg-card shadow-[var(--shadow-soft)] hover:border-ivory/40",
                          )}
                        >
                          <span
                            className={cn(
                              "select-card flex h-4 w-4 items-center justify-center rounded-full border",
                              on ? "border-midnight" : "border-ivory/30",
                            )}
                          >
                            {on && <Check className="h-3 w-3" />}
                          </span>
                          {g.label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {step === 2 && pkg && (
                <div className="space-y-8">
                  {included.length > 0 && (
                    <section aria-labelledby="inc">
                      <h2 id="inc" className="label-mono mb-4 text-grey">
                        Included in your {pkg.name}
                      </h2>
                      <ul className="flex flex-wrap gap-2">
                        {included.map((f) => (
                          <li
                            key={f.id}
                            data-card
                            className="flex items-center gap-2 rounded-full border border-gold/30 bg-gold/[0.06] px-4 py-2 text-sm"
                          >
                            <Check className="h-3.5 w-3.5 text-gold" /> {f.name}
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  <fieldset>
                    <legend className="font-display mb-1 t-h3">Add features</legend>
                    <p className="mb-4 text-sm text-ivory/55">
                      Optional. Tap to add or remove — your price updates instantly.
                    </p>
                    <ul className="grid gap-2.5 sm:grid-cols-2">
                      {optional.map((f) => {
                        const on = selected.includes(f.id);
                        const rec = suggested.has(f.id);
                        return (
                          <li key={f.id} data-card>
                            <button
                              aria-pressed={on}
                              onClick={() => setSelected((s) => toggle(s, f.id))}
                              title={f.description}
                              className={cn(
                                "select-card flex h-full w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors duration-200",
                                on
                                  ? "border-gold bg-gold/[0.06]"
                                  : "border-ivory/10 bg-card hover:border-ivory/30",
                              )}
                            >
                              <span
                                className={cn(
                                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                                  on
                                    ? "border-gold bg-gold text-white"
                                    : "border-ivory/30 bg-white",
                                )}
                              >
                                {on && <Check className="h-3.5 w-3.5" />}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="flex items-center gap-2 text-sm font-semibold">
                                  <span className="truncate">{f.name}</span>
                                  {rec && (
                                    <Sparkles
                                      className="h-3.5 w-3.5 shrink-0 text-gold"
                                      aria-label="Fits your goals"
                                    />
                                  )}
                                </span>
                                <span className="block truncate text-xs text-ivory/50">
                                  {f.description}
                                </span>
                              </span>
                              <span className="shrink-0 text-xs font-bold text-gold">
                                {f.price !== null ? `+${formatINR(f.price)}` : "Custom"}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </fieldset>
                </div>
              )}

              {step === 3 && pkg && (
                <div>
                  <h2 className="font-display mb-8 t-h3">Your estimated investment</h2>
                  <div data-card className="card-soft p-6 shadow-deep md:p-10">
                    <div className="mb-8 flex items-center justify-between border-b border-ivory/10 pb-5">
                      <div className="flex items-center gap-3">
                        <img
                          src="/brand/scaleflow-mark-dark.png"
                          alt=""
                          className="h-6 w-auto object-contain"
                          width="40"
                          height="24"
                        />
                        <span className="font-display text-lg text-ivory">
                          Scale <span className="text-gold">Flow</span>
                        </span>
                      </div>
                      <span className="label-mono text-[11px] tracking-[0.2em] text-gold/80">
                        OFFICIAL ESTIMATE
                      </span>
                    </div>
                    <Block title="Website package">
                      <Line
                        k={pkg.name}
                        v={pkg.price !== null ? formatINR(pkg.price) : "Custom quotation"}
                      />
                    </Block>
                    <Block title="Included benefits">
                      {quote.included.length ? (
                        quote.included.map((f) => <Line key={f.id} k={f.name} v="Included" muted />)
                      ) : (
                        <p className="text-sm text-ivory/50">—</p>
                      )}
                    </Block>
                    <Block title="Paid add-ons">
                      {quote.addons.length ? (
                        quote.addons.map((a) => (
                          <Line
                            key={a.id}
                            k={a.name}
                            v={a.price !== null ? `+ ${formatINR(a.price)}` : "Custom quotation"}
                          />
                        ))
                      ) : (
                        <p className="text-sm text-ivory/50">None selected</p>
                      )}
                    </Block>
                    {goals.length > 0 && (
                      <Block title="Your goals">
                        <p className="text-sm text-ivory/70">{goals.join(" · ")}</p>
                      </Block>
                    )}
                    <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-ivory/10 pt-6">
                      <span className="label-mono text-grey">
                        {quote.total !== null ? "Estimated total" : "Estimate"}
                      </span>
                      {quote.total !== null ? (
                        <AnimatedPrice value={quote.total} />
                      ) : (
                        <p className="font-display text-3xl text-gold">Custom quotation</p>
                      )}
                    </div>
                    {quote.isCustom && (
                      <p className="mt-3 text-sm text-ivory/55">
                        Some items are priced after we understand the scope. We'll confirm them with
                        you.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {step === 4 && pkg && (
                <div>
                  <h2 className="font-display mb-8 t-h3">Send your requirements</h2>
                  <form
                    className="grid gap-6 sm:grid-cols-2"
                    onSubmit={(e) => e.preventDefault()}
                    noValidate
                  >
                    <Field label="Your name *" error={errors.name}>
                      <input
                        className={inputCls}
                        value={d.name}
                        onChange={(e) => setD({ ...d, name: e.target.value })}
                        autoComplete="name"
                      />
                    </Field>
                    <Field label="Business name *" error={errors.business}>
                      <input
                        className={inputCls}
                        value={d.business}
                        onChange={(e) => setD({ ...d, business: e.target.value })}
                        autoComplete="organization"
                      />
                    </Field>
                    <Field label="Phone / WhatsApp number *" error={errors.phone}>
                      <input
                        className={inputCls}
                        value={d.phone}
                        onChange={(e) => setD({ ...d, phone: e.target.value })}
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="+91 …"
                      />
                    </Field>
                    <div className="hidden sm:block" />
                    <Field label="Additional requirements (optional)" className="sm:col-span-2">
                      <textarea
                        rows={4}
                        maxLength={1000}
                        className={inputCls}
                        value={d.extra}
                        onChange={(e) => setD({ ...d, extra: e.target.value })}
                        placeholder="Anything else we should know?"
                      />
                    </Field>
                  </form>
                  <p className="label-mono mb-3 mt-10 text-grey">Message preview</p>
                  <pre className="max-h-80 overflow-auto whitespace-pre-wrap card-soft p-5 font-mono text-xs text-ivory/75">
                    {message}
                  </pre>
                  <button
                    type="button"
                    onClick={finish}
                    className="btn btn-lg mt-6 w-full bg-whatsapp text-midnight hover:shadow-deep"
                  >
                    <FileDown className="h-5 w-5" /> Download Quotation &amp; Continue to WhatsApp
                  </button>
                  <p className="mt-3 text-center text-xs text-grey">
                    Downloads your quotation PDF and opens WhatsApp with this message ready —
                    nothing is sent until you press send.
                  </p>

                  {handoff && (
                    <div role="status" className="mt-6 card-soft p-5 text-sm">
                      {stale && (
                        <p className="mb-3 text-coral">
                          You changed your details after downloading. Download again so the PDF
                          matches.
                        </p>
                      )}
                      <p className="flex items-center gap-2">
                        {handoff.pdf === "ok" ? (
                          <Check className="h-4 w-4 text-gold" />
                        ) : (
                          <Info className="h-4 w-4 text-coral" />
                        )}
                        {handoff.pdf === "ok" ? (
                          <>
                            Quotation download started:{" "}
                            <span className="break-all font-mono text-xs">{handoff.file}</span>
                          </>
                        ) : (
                          "Your browser didn't start the download."
                        )}
                      </p>
                      <p className="mt-2 flex items-center gap-2">
                        {handoff.wa === "ok" ? (
                          <Check className="h-4 w-4 text-gold" />
                        ) : (
                          <Info className="h-4 w-4 text-coral" />
                        )}
                        {handoff.wa === "ok"
                          ? "WhatsApp opened in a new tab with your message."
                          : "Your browser blocked WhatsApp from opening."}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const eventParams = {
                              packageId: pkg?.id ?? "unknown",
                              packageName: pkg?.name ?? "Unknown",
                              estimatedTotal: quote.total,
                              addonsCount: quote.addons.length,
                              isCustom: quote.isCustom,
                            };
                            if (!stale && handoff.url) {
                              download(handoff.url, handoff.file);
                              trackQuotePdfDownload(eventParams, true);
                              return;
                            }
                            if (handoff.url) URL.revokeObjectURL(handoff.url);
                            const m = makePdf();
                            if (m.url) {
                              download(m.url, m.file);
                              trackQuotePdfDownload(eventParams, true);
                            }
                            setHandoff({
                              ...handoff,
                              pdf: m.url ? "ok" : "failed",
                              url: m.url,
                              file: m.file,
                              sig,
                            });
                          }}
                          className={btnGhost}
                        >
                          <FileDown className="h-4 w-4" /> Download Quotation Again
                        </button>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            trackWhatsAppClick("calculator_handoff", pkg?.name);
                            setHandoff({ ...handoff, wa: "ok" });
                          }}
                          className={btnWhatsApp}
                        >
                          <WhatsAppIcon className="h-4 w-4" /> Open WhatsApp
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="sticky bottom-3 z-30 mr-16 mt-10 flex items-center justify-between gap-3 rounded-full border border-ivory/10 bg-white/90 p-2 shadow-deep backdrop-blur-xl md:static md:mr-0 md:mt-12 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none">
              <button
                onClick={() => go(step - 1)}
                disabled={step === 0}
                className={cn(btnGhost, "!px-4 disabled:invisible md:!px-6")}
              >
                <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Back</span>
              </button>
              {pkg && (
                <span className="text-center text-xs leading-tight text-ivory/60 md:hidden">
                  Estimate
                  <span className="block text-sm font-bold text-ivory">
                    {quote.total !== null ? formatINR(quote.total) : "Custom"}
                  </span>
                </span>
              )}
              {step < 4 && (
                <button
                  onClick={() => go(step + 1)}
                  disabled={!canNext}
                  className={cn(btnPrimary, "disabled:opacity-40")}
                >
                  {step === 2 ? "See my estimate" : step === 3 ? "Send requirements" : "Continue"}{" "}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <aside className="hidden lg:col-span-4 lg:block" aria-label="Live estimate">
            <div className="card-soft overflow-hidden p-0 shadow-deep lg:sticky lg:top-28">
              <div className="relative overflow-hidden bg-[linear-gradient(135deg,oklch(0.95_0.035_75),oklch(0.985_0.01_85))] px-6 py-5">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <Sparkles className="h-4 w-4 text-gold" /> Live estimate
                </p>
                <p className="mt-0.5 text-xs text-ivory/55">Updates as you choose</p>
              </div>
              <div className="p-6 pt-5">
                {pkg ? (
                  <>
                    <ul className="mt-5 space-y-3 text-sm">
                      <li className="flex justify-between gap-4 font-semibold">
                        <span>{pkg.name}</span>
                        <span className="font-mono">
                          {pkg.price !== null ? formatINR(pkg.price) : "Custom"}
                        </span>
                      </li>
                      {quote.included.map((f) => (
                        <li key={f.id} className="flex justify-between gap-4 text-ivory/50">
                          <span>{f.name}</span>
                          <span className="font-mono text-xs">Included</span>
                        </li>
                      ))}
                      {quote.addons.map((a) => (
                        <li key={a.id} className="flex justify-between gap-4">
                          <span>{a.name}</span>
                          <span className="font-mono text-ivory/70">
                            {a.price !== null ? `+ ${formatINR(a.price)}` : "Custom"}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 border-t border-ivory/10 pt-5">
                      {quote.addonsTotal > 0 && (
                        <p className="flex justify-between text-sm text-ivory/60">
                          <span>Add-ons</span>
                          <span className="font-mono">{formatINR(quote.addonsTotal)}</span>
                        </p>
                      )}
                      <p className="label-mono mt-4 text-grey">
                        {quote.total !== null ? "Estimated total" : "Estimate"}
                      </p>
                      {quote.total !== null ? (
                        <AnimatedPrice value={quote.total} />
                      ) : (
                        <p className="font-display mt-1 text-3xl text-gold">Custom quotation</p>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="mt-4 text-sm text-ivory/80">
                    Choose a website type to start your estimate.
                  </p>
                )}
                <p className="mt-6 flex gap-2 text-xs text-grey">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> This is an initial estimate.
                  Final pricing is confirmed after discussing your project requirements.
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* SEO FAQ Section for Indian Startups & Businesses */}
        <section aria-labelledby="faq-heading" className="mt-16 border-t border-ivory/10 pt-12">
          <div className="mx-auto max-w-4xl">
            <p className="label-mono mb-3 text-gold">Frequently Asked Questions</p>
            <h2 id="faq-heading" className="font-display t-h2 text-ivory">
              Website Pricing & Development in India
            </h2>
            <p className="mt-4 text-base text-ivory/60 max-w-2xl">
              Clear, transparent answers to help founders, business owners, and creators choose the
              right web development partner.
            </p>

            <div className="mt-12 space-y-4">
              {ESTIMATOR_FAQS.map((faq, idx) => (
                <details
                  key={idx}
                  className="group card-soft p-6 transition-colors hover:border-gold/30 [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold text-lg text-ivory">
                    <span>{faq.question}</span>
                    <span className="text-gold transition-transform duration-300 group-open:rotate-180">
                      ↓
                    </span>
                  </summary>
                  <p className="mt-4 text-sm leading-relaxed text-ivory/70">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Structured Data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(CALCULATOR_SCHEMA) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getFaqSchema(ESTIMATOR_FAQS)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getBreadcrumbSchema(BREADCRUMB)) }}
      />
    </main>
  );
}

const ESTIMATOR_FAQS = [
  {
    question: "How much does website development cost in India?",
    answer:
      "Website development cost at Scale Flow is completely transparent: The Basic website, Business Pro, or Portfolio website starts from ₹15,000. An E-commerce website starts from ₹30,000. A 3D website starts from ₹40,000. For custom code or a custom website, talk to us on WhatsApp and tell us your requirements.",
  },
  {
    question: "How does the Scale Flow instant website cost calculator work?",
    answer:
      "Select your project type (Basic, Business Pro, Portfolio, E-commerce, 3D Interactive, or Custom Code), define your goals, and pick any add-on functionality you need. You instantly get an itemized estimate in INR that you can download as a PDF or send directly to WhatsApp for a quick consultation.",
  },
  {
    question: "How long does it take to design and build a website?",
    answer:
      "Most custom business and startup websites launch within 7 to 14 business days. Larger platforms with e-commerce or custom 3D web animations typically take 3 to 4 weeks. You review working pages on live staging links at every milestone.",
  },
  {
    question: "Why choose Scale Flow over generic ₹5,000 WordPress templates?",
    answer:
      "Generic templates are slow, clunky, prone to security vulnerabilities, and look identical to hundreds of competitors. Scale Flow builds bespoke, ultra-fast modern React websites engineered for high conversion rates, flawless mobile performance, and premium brand perception.",
  },
  {
    question: "Can I accept online payments like UPI, Credit Cards, and Net Banking?",
    answer:
      "Yes, we integrate compliant and trusted Indian payment gateways such as Razorpay, Cashfree, Stripe, and PhonePe with instant UPI, debit/credit cards, and net banking support.",
  },
];

const BREADCRUMB = [
  { name: "Home", path: "/" },
  { name: "Website Cost Calculator", path: "/build-your-website" },
];

const inputCls = "w-full rounded-xl border px-4 py-3.5 text-base";

function Field({
  label,
  error,
  children,
  className,
}: {
  label: string;
  error?: string | undefined;
  children: React.ReactElement;
  className?: string | undefined;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-2 block text-sm text-ivory/75">{label}</span>
      {children}
      {error && (
        <span role="alert" className="mt-1.5 block text-sm text-coral">
          {error}
        </span>
      )}
    </label>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-ivory/10 py-5 first:pt-0">
      <p className="label-mono mb-3 text-grey">{title}</p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Line({ k, v, muted }: { k: string; v: string; muted?: boolean }) {
  return (
    <p className={cn("flex justify-between gap-4 text-sm", muted && "text-ivory/55")}>
      <span>{k}</span>
      <span className="font-mono">{v}</span>
    </p>
  );
}

function AnimatedPrice({ value }: { value: number }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const last = useRef(value);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.textContent = formatINR(value);
      last.current = value;
      return;
    }
    let killed = false;
    let tween: { kill: () => void } | null = null;
    void loadGsap().then(({ gsap }) => {
      if (killed || !ref.current) return;
      const o = { v: last.current };
      tween = gsap.to(o, {
        v: value,
        duration: 0.8,
        ease: "power3.out",
        onUpdate: () => {
          if (ref.current) ref.current.textContent = formatINR(Math.round(o.v));
        },
      });
      last.current = value;
    });
    return () => {
      killed = true;
      tween?.kill();
    };
  }, [value]);
  return (
    <p ref={ref} aria-live="polite" className="font-display mt-1 text-5xl text-gold">
      {formatINR(value)}
    </p>
  );
}
