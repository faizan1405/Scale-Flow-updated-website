import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import type React from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  MapPin,
  MessageCircle,
  Quote,
  Rocket,
  Search,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { byOrder, useDB } from "@/data/store";
import type { Project } from "@/data/types";
import { HeroStack } from "@/components/site/HeroStack";
import { SiteMock } from "@/components/site/SiteMock";
import { Words } from "@/components/site/Words";
import { SlideLabel, btnGhost, btnLarge, btnPrimary } from "@/components/site/Magnetic";
import { WhatsAppLink } from "@/components/site/WhatsApp";
import { useGsapEffect, useReveal } from "@/lib/motion";
import { formatINR } from "@/lib/quote";
import { cn } from "@/lib/utils";
import { HOMEPAGE_FAQS, HOMEPAGE_FAQ_SCHEMA } from "@/lib/seo-schema";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Best Website Maker in Delhi | Web Developer Delhi — Scale Flow" },
      {
        name: "description",
        content:
          "Scale Flow is the premier website maker and web developer in Delhi. We craft high-performance bespoke websites, 3D interactive experiences, and e-commerce stores for ambitious startups and businesses. Transparent pricing in INR. Based in Connaught Place, New Delhi.",
      },
      {
        name: "keywords",
        content:
          "website maker, website developer in delhi, best website maker in delhi, website maker in delhi, web designers in delhi, custom react website development delhi, web development company connaught place, website makers india",
      },
      {
        property: "og:title",
        content: "Best Website Maker in Delhi | Web Developer Delhi — Scale Flow",
      },
      {
        property: "og:description",
        content:
          "Scale Flow is the premier website maker and web developer in Delhi. High-performance bespoke websites, 3D interactive experiences & online stores for startups & businesses. Instant pricing in INR.",
      },
      { property: "og:url", content: "https://www.joinscaleflow.in/" },
      { property: "og:type", content: "website" },
      {
        property: "og:image",
        content: "https://www.joinscaleflow.in/brand/scaleflow-social-card.png",
      },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "Best Website Maker in Delhi | Web Developer Delhi — Scale Flow",
      },
      {
        name: "twitter:description",
        content:
          "Bespoke websites & 3D digital experiences for ambitious startups & businesses. Based in Connaught Place, New Delhi. Instant estimates on WhatsApp.",
      },
      {
        name: "twitter:image",
        content: "https://www.joinscaleflow.in/brand/scaleflow-social-card.png",
      },
    ],
    links: [{ rel: "canonical", href: "https://www.joinscaleflow.in/" }],
  }),
  component: Home,
});

function Home() {
  const db = useDB();
  const projects = useMemo(
    () => db.projects.filter((p) => p.published).sort(byOrder),
    [db.projects],
  );
  const featured = useMemo(() => projects.filter((p) => p.featured), [projects]);
  const hero = useMemo(
    () => pickHeroIndustries(projects, db.categories, db.settings.heroProjectIds),
    [projects, db.categories, db.settings.heroProjectIds],
  );
  const work = (
    featured.length >= 6 ? featured : [...featured, ...projects.filter((p) => !p.featured)]
  ).slice(0, 6);
  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOMEPAGE_FAQ_SCHEMA) }}
      />
      <Hero items={hero} />
      <ProofBar />
      <NameMarquee names={projects.map((p) => p.title)} />
      <SelectedWork projects={work} total={projects.length} />
      <Capabilities projects={projects} />
      <Process />
      <HomeTestimonials />
      <Pricing />
      <WhyUs />
      <FaqSection />
    </main>
  );
}

/* Hero industries: one real project per industry chip. Owner-picked hero projects (admin) still win. */
const HERO_INDUSTRIES: { label: string; slugs: string[] }[] = [
  { label: "Real Estate", slugs: ["real-estate-interiors"] },
  { label: "E-commerce", slugs: ["e-commerce"] },
  { label: "3D Interactive", slugs: ["3d-interactive"] },
  { label: "Business", slugs: ["business", "catalogue"] },
  { label: "Travel", slugs: ["travel"] },
  { label: "Fashion", slugs: ["fashion"] },
];
function pickHeroIndustries(
  projects: Project[],
  categories: { id: string; slug: string; name: string }[],
  customIds: string[] | undefined,
): { label: string; project: Project }[] {
  const withShots = projects.filter((p) => p.coverImage);
  const catOf = (p: Project) => categories.find((c) => c.id === p.categoryId);
  const picked = (customIds ?? [])
    .filter(Boolean)
    .map((id) => withShots.find((p) => p.id === id))
    .filter((p): p is Project => !!p);
  if (picked.length > 0) {
    return picked.slice(0, 6).map((p) => ({ label: catOf(p)?.name ?? p.title, project: p }));
  }
  const used = new Set<string>();
  const out: { label: string; project: Project }[] = [];
  for (const ind of HERO_INDUSTRIES) {
    const pool = withShots.filter(
      (p) => !used.has(p.id) && ind.slugs.includes(catOf(p)?.slug ?? ""),
    );
    const p = pool.find((x) => x.featured) ?? pool[0];
    if (p) {
      used.add(p.id);
      out.push({ label: ind.label, project: p });
    }
  }
  return out.length ? out : withShots.slice(0, 4).map((p) => ({ label: p.title, project: p }));
}

/* 01 — HERO */
function Hero({ items }: { items: { label: string; project: Project }[] }) {
  return (
    <section
      className="surface-light relative overflow-hidden px-6 pb-10 pt-28 md:px-12 md:pb-14 md:pt-36"
      aria-labelledby="hero-title"
    >
      <div aria-hidden className="mesh-bronze pointer-events-none absolute inset-0 opacity-80" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-midnight"
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <p data-hero-label className="chip mb-7">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-whatsapp opacity-60" />
              <span className="relative h-2 w-2 rounded-full bg-whatsapp" />
            </span>
            5+ years · Connaught Place, New Delhi · Taking new projects
          </p>
          <Words
            id="hero-title"
            as="h1"
            text="Websites that look premium and bring you clients."
            italicLast
            className="font-display block text-[clamp(2.6rem,5.6vw,5.4rem)] leading-[1]"
          />
          <p
            data-hero-sub
            className="mt-7 max-w-lg text-base leading-relaxed text-ivory/65 md:text-lg"
          >
            Business sites, online stores and 3D experiences, designed and built by a studio that
            has shipped 250+ websites for brands across India.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link data-hero-cta to="/build-your-website" className={btnLarge}>
              <SlideLabel>Get Free Estimate</SlideLabel> <ArrowRight className="h-5 w-5" />
            </Link>
            <a
              data-hero-cta
              href="#work"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-ivory/80 hover:text-gold"
            >
              See our work
              <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
            </a>
          </div>
          <p data-hero-meta className="mt-6 text-xs text-grey">
            Free estimate in 2 minutes · No obligation · Reply on WhatsApp
          </p>
        </div>
        <div className="relative lg:col-span-6">
          <HeroStack projects={items.map((i) => i.project)} labels={items.map((i) => i.label)} />
          <div
            aria-hidden
            className="chip animate-float absolute -left-3 top-[6%] z-20 hidden !py-2 shadow-deep sm:inline-flex"
          >
            <span className="flex text-gold">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
            </span>
            <span className="font-semibold text-ivory">5.0</span> client rating
          </div>
          <div
            aria-hidden
            className="chip animate-float absolute -left-6 bottom-[22%] z-20 hidden !py-2 shadow-deep [animation-delay:-3s] md:inline-flex"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-whatsapp/15 text-whatsapp">
              <Rocket className="h-3.5 w-3.5" />
            </span>
            <span>
              Live in <span className="font-semibold text-ivory">7–14 days</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 01.5 — PROOF BAR */
const PROOF: { value: string; label: string; to?: "/testimonials" }[] = [
  { value: "250+", label: "Websites delivered" },
  { value: "50+", label: "Repeat clients" },
  { value: "7–14", label: "Days average delivery" },
  { value: "5.0★", label: "Client rating", to: "/testimonials" },
];
const INDUSTRIES = [
  "Real Estate",
  "Healthcare",
  "D2C",
  "Travel",
  "Cosmetics",
  "E-commerce",
  "Business",
];
function ProofBar() {
  const ref = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="px-6 pb-14 md:px-12 md:pb-20" aria-label="Scale Flow in numbers">
      <div className="mx-auto max-w-7xl">
        <div
          data-reveal
          className="card-soft grid grid-cols-2 gap-px overflow-hidden !bg-[var(--border)] md:grid-cols-4"
        >
          {PROOF.map((s, i) => {
            const body = (
              <>
                <span className="font-display block text-4xl text-ivory md:text-5xl">
                  {s.value}
                </span>
                <span className="mt-2 block text-sm text-ivory/60">{s.label}</span>
              </>
            );
            const cls = "block bg-card px-6 py-7 md:px-8 md:py-8";
            return s.to ? (
              <Link
                key={s.label}
                to={s.to}
                className={cn(cls, "transition-colors hover:bg-navy/60")}
              >
                {body}
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-gold">
                  Read reviews <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ) : (
              <div key={s.label} className={cls}>
                {body}
              </div>
            );
          })}
        </div>
        <div data-reveal className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <span className="mr-1 text-xs text-grey">Built for</span>
          {INDUSTRIES.map((n) => (
            <span
              key={n}
              className="rounded-full border border-ivory/10 bg-white/60 px-3 py-1 text-xs text-ivory/70"
            >
              {n}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 01.7 — real client/project names drifting by */
function NameMarquee({ names }: { names: string[] }) {
  const list = Array.from(new Set(names)).slice(0, 18);
  if (list.length < 6) return null;
  const row = [...list, ...list];
  return (
    <section
      aria-label="Recent projects"
      className="relative overflow-hidden border-y border-ivory/10 bg-white/40 py-6"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-midnight to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-midnight to-transparent" />
      <div
        className="flex w-max items-center gap-10 hover:[animation-play-state:paused]"
        style={{ animation: `marquee ${list.length * 3.2}s linear infinite` }}
      >
        {row.map((n, i) => (
          <span
            key={i}
            aria-hidden={i >= list.length || undefined}
            className="flex items-center gap-10 whitespace-nowrap"
          >
            <span className="font-serif-accent text-2xl text-ivory/70 md:text-3xl">{n}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-gold/50" />
          </span>
        ))}
      </div>
    </section>
  );
}

/* 02 — SELECTED WORK: compact bento, 1 hero tile + 5 */
function SelectedWork({ projects, total }: { projects: Project[]; total: number }) {
  const ref = useReveal<HTMLElement>([projects.length]);
  const { categories } = useDB();
  if (!projects.length) return null;
  return (
    <section
      ref={ref}
      id="work"
      className="cv-auto scroll-mt-24 px-6 pb-16 pt-16 md:px-12 md:pb-24 md:pt-24"
      aria-labelledby="selected-title"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHead
          n="(02) — Selected work"
          id="selected-title"
          title="Work our clients love."
          aside={
            <Link
              to="/work"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-gold"
            >
              View all {total} projects{" "}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          }
        />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-[auto_auto_auto]">
          {projects.map((p, i) => {
            const cat = categories.find((c) => c.id === p.categoryId);
            const big = i === 0;
            return (
              <Link
                key={p.id}
                to="/work/$slug"
                params={{ slug: p.slug }}
                data-reveal={i === 0 ? "scale" : undefined}
                className={cn(
                  "group card-soft flex flex-col overflow-hidden p-2.5 transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-deep",
                  big && "md:col-span-2 lg:row-span-2",
                )}
                aria-label={`View ${p.title}`}
              >
                <div className="overflow-hidden rounded-[14px] bg-navy">
                  <div className="relative transition-transform duration-700 ease-out group-hover:scale-[1.03]">
                    <span className="chip absolute bottom-3 left-3 z-10 translate-y-2 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      View case study <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                    <SiteMock
                      project={p}
                      chrome={false}
                      sizes={
                        big ? "(max-width: 768px) 100vw, 760px" : "(max-width: 768px) 100vw, 400px"
                      }
                    />
                  </div>
                </div>
                <div className="flex flex-1 items-end justify-between gap-4 px-2.5 pb-2 pt-4">
                  <div className="min-w-0">
                    <p className="label-mono text-gold">{cat?.name}</p>
                    <h3
                      className={cn(
                        "font-display mt-1.5 truncate",
                        big ? "text-3xl md:text-4xl" : "text-2xl",
                      )}
                    >
                      {p.title}
                    </h3>
                    {big && (
                      <p className="mt-2 line-clamp-2 max-w-lg text-sm text-ivory/60">
                        {p.summary}
                      </p>
                    )}
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ivory/15 transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function SectionHead({
  n,
  id,
  title,
  sub,
  aside,
  center,
}: {
  n: string;
  id: string;
  title: string;
  sub?: string;
  aside?: React.ReactNode;
  center?: boolean;
}) {
  return (
    <div
      className={cn(
        "mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-12",
        center && "flex-col items-center text-center",
      )}
    >
      <div className={cn("max-w-2xl", center && "mx-auto")}>
        <p data-reveal className="label-mono mb-4 text-gold">
          {n}
        </p>
        <Words
          id={id}
          as="h2"
          italicLast
          text={title}
          className="font-display block text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[1.02]"
        />
        {sub && (
          <p data-reveal className="mt-4 text-base text-ivory/60 md:text-lg">
            {sub}
          </p>
        )}
      </div>
      {aside && <div data-reveal>{aside}</div>}
    </div>
  );
}

/* 04 — CAPABILITIES: hover/tap a capability to reveal a real project from the portfolio */
const CAPS: { name: string; cat: string; ids: string[] }[] = [
  {
    name: "3D Interactive",
    cat: "3d-interactive",
    ids: ["pf-bmw", "pf-velora", "pf-noctra", "pf-ironforge"],
  },
  { name: "E-commerce", cat: "e-commerce", ids: ["pf-noctra"] },
  { name: "Fashion", cat: "fashion", ids: ["pf-lehenga", "pf-mainika"] },
  { name: "Business", cat: "business", ids: ["pf-afforda", "pf-ca"] },
  { name: "Travel", cat: "travel", ids: ["pf-tripzip", "pf-ezymiles"] },
  { name: "Real Estate", cat: "real-estate-interiors", ids: ["pf-ai-realty"] },
  { name: "Creative Portfolio", cat: "creative", ids: ["pf-photography"] },
];
function Capabilities({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(0);
  const ref = useReveal<HTMLElement>();
  const stage = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const items = CAPS.map((c) => ({
    ...c,
    list: c.ids.map((id) => projects.find((p) => p.id === id)).filter((p): p is Project => !!p),
  })).filter((c) => c.list.length);
  const cur = items[Math.min(active, items.length - 1)];
  const p = cur?.list[0];

  useGsapEffect(
    ({ gsap }) => {
      if (first.current) return void (first.current = false);
      const el = stage.current;
      if (!el) return;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          "[data-cap-shot]",
          { clipPath: "inset(0% 0% 100% 0%)", scale: 1.08 },
          { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.1, ease: "expo.out" },
        );
        gsap.fromTo(
          "[data-cap-text] > *",
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.06, delay: 0.15 },
        );
      }, el);
      return () => ctx.revert();
    },
    [active],
  );

  if (!cur || !p) return null;
  return (
    <section ref={ref} className="cv-auto surface-dark section-pad" aria-labelledby="cap-title">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-12">
          <div>
            <p data-reveal className="label-mono mb-4 text-grey">
              (03) — Capabilities
            </p>
            <Words
              id="cap-title"
              as="h2"
              text="What We Create"
              className="font-display block text-5xl md:text-7xl"
            />
          </div>
          <p data-reveal className="max-w-sm text-ivory/60">
            Hover or tap a capability to see a live website from our portfolio built for it.
          </p>
        </div>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col lg:col-span-5" role="tablist" aria-label="Capabilities">
            {items.map((c, i) => {
              const on = c === cur;
              return (
                <div key={c.name} className="border-b border-ivory/10">
                  <button
                    id={`tab-cap-${i}`}
                    role="tab"
                    aria-selected={on}
                    aria-controls="cap-stage-panel"
                    onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                    className="group relative flex w-full items-baseline gap-5 py-5 text-left md:py-6"
                  >
                    <span
                      className={cn(
                        "label-mono w-8 transition-colors",
                        on ? "text-gold" : "text-grey",
                      )}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={cn(
                        "font-display flex-1 text-3xl transition-all duration-500 md:text-[2.6rem]",
                        on ? "translate-x-2 text-ivory" : "text-ivory/65 group-hover:text-ivory",
                      )}
                    >
                      {c.name}
                    </span>
                    <ArrowRight
                      className={cn(
                        "h-5 w-5 transition-all duration-500",
                        on ? "text-gold opacity-100" : "-translate-x-2 opacity-0",
                      )}
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "absolute -bottom-px left-0 h-px bg-gold transition-[width] duration-700 ease-out",
                        on ? "w-full" : "w-0",
                      )}
                    />
                  </button>
                </div>
              );
            })}
          </div>
          <div
            ref={stage}
            id="cap-stage-panel"
            className="min-w-0 lg:col-span-7 lg:sticky lg:top-28 lg:self-start"
            role="tabpanel"
            aria-labelledby={`tab-cap-${active}`}
            aria-live="polite"
          >
            <div className="overflow-hidden rounded-2xl border border-ivory/10 bg-card p-2 shadow-deep md:p-3">
              <div data-cap-shot className="overflow-hidden rounded-xl">
                <SiteMock project={p} />
              </div>
            </div>
            <div
              data-cap-text
              className="mt-7 flex flex-wrap items-end justify-between gap-6 overflow-hidden"
            >
              <div className="max-w-md">
                <p className="label-mono text-gold">{cur.name}</p>
                <h3 className="font-display mt-2 text-3xl md:text-4xl">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ivory/60">{p.summary}</p>
              </div>
              <div className="flex flex-col items-start gap-3">
                <Link to="/work/$slug" params={{ slug: p.slug }} className={btnPrimary}>
                  View Project <ArrowUpRight className="h-4 w-4" />
                </Link>
                {cur.list.slice(1).map((item) => (
                  <Link
                    key={item.id}
                    to="/work/$slug"
                    params={{ slug: item.slug }}
                    className="link-underline text-sm text-ivory/60"
                  >
                    Also: {item.title}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 04 — PROCESS */
const STEPS = [
  {
    t: "Conversation",
    d: "We listen to your business, customers and goals.",
    o: "Clear brief + estimate",
  },
  {
    t: "Direction",
    d: "We agree the page plan and look before building.",
    o: "Page plan + visual direction",
  },
  {
    t: "Craft",
    d: "Design and development together, with your review at each milestone.",
    o: "Working pages to review",
  },
  {
    t: "Launch",
    d: "Tested on phones, tablets and desktops, then live with support.",
    o: "Live site + 6 months support",
  },
];
function Process() {
  const ref = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="cv-auto section-pad" aria-labelledby="process-title">
      <div className="mx-auto max-w-7xl">
        <SectionHead
          n="(04) — How we work"
          id="process-title"
          title="From first call to launch in 4 clear steps."
          sub="You always know where your project stands. Most websites go live in 7–14 days."
        />
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.t} data-reveal className="card-soft relative flex flex-col p-6">
              <span className="font-display text-5xl text-gold/30">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display mt-4 text-2xl">{s.t}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ivory/60">{s.d}</p>
              <p className="mt-5 flex items-center gap-2 border-t border-ivory/10 pt-4 text-xs font-semibold text-ivory/75">
                <CheckCircle2 className="h-4 w-4 text-gold" /> {s.o}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* 05 — TESTIMONIALS (top 3; the full 8 live on /testimonials) */
const HOME_TESTIMONIAL_IDS = ["test-swayam-goyal", "test-being-you-always", "test-ezymiles"];
function HomeTestimonials() {
  const { testimonials } = useDB();
  const ref = useReveal<HTMLElement>([testimonials.length]);
  const live = testimonials.filter((t) => t.published);
  const picked = HOME_TESTIMONIAL_IDS.map((id) => live.find((t) => t.id === id)).filter(
    (t): t is NonNullable<typeof t> => !!t,
  );
  const list = (
    picked.length === 3 ? picked : [...picked, ...live.filter((t) => !picked.includes(t))]
  ).slice(0, 3);
  if (!list.length) return null;
  const initials = (n: string) =>
    n
      .replace(/^(CA|Dr\.?)\s+/i, "")
      .split(/[\s&]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("");
  return (
    <section ref={ref} className="cv-auto surface-dark section-pad" aria-labelledby="reviews-title">
      <div className="mx-auto max-w-7xl">
        <SectionHead
          n="(05) — Client stories"
          id="reviews-title"
          title="Founders who trusted us with their brand."
          aside={
            <div className="flex items-center gap-3 rounded-full border border-ivory/10 bg-white px-4 py-2 text-sm">
              <span className="flex text-gold">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </span>
              <span className="font-semibold">5.0</span>
              <span className="text-ivory/55">from {live.length} live builds</span>
            </div>
          }
        />
        <div className="grid gap-5 md:grid-cols-3">
          {list.map((t) => (
            <figure key={t.id} data-reveal className="card-soft flex flex-col p-7">
              <Quote className="h-7 w-7 text-gold/40" />
              <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-ivory/80">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-7 flex items-center gap-3 border-t border-ivory/10 pt-5">
                {t.avatarUrl ? (
                  <img
                    src={t.avatarUrl}
                    alt={t.clientName}
                    className="h-11 w-11 rounded-full object-cover"
                    loading="lazy"
                    width="44"
                    height="44"
                  />
                ) : (
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold/15 text-sm font-semibold text-gold">
                    {initials(t.clientName)}
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{t.clientName}</span>
                  <span className="block truncate text-xs text-ivory/55">
                    {t.role} · {t.projectTitle}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        <div data-reveal className="mt-10 text-center">
          <Link to="/testimonials" className={btnGhost}>
            <SlideLabel>{`Read all ${live.length} reviews`}</SlideLabel>{" "}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* 06 — PRICING: 3 packages from the quote data (prices stay in the admin-managed packages) */
const PRICING: { id: string; label: string; popular?: boolean; points: string[] }[] = [
  {
    id: "business",
    label: "Business",
    points: [
      "Mobile-friendly design",
      "Contact form + WhatsApp button",
      "Basic SEO setup",
      "Google Maps location",
    ],
  },
  {
    id: "ecommerce",
    label: "E-commerce",
    popular: true,
    points: [
      "Product catalogue",
      "Payment gateway (Razorpay / Cashfree)",
      "Order alerts on WhatsApp",
      "Basic SEO setup",
    ],
  },
  {
    id: "3d",
    label: "3D Interactive",
    points: [
      "Scroll-driven animations",
      "3D product view",
      "Premium bespoke design",
      "Fast loading on mobile",
    ],
  },
];
function Pricing() {
  const { packages, features } = useDB();
  const ref = useReveal<HTMLElement>([packages.length]);
  const admin = features.find((f) => f.id === "admin");
  return (
    <section
      ref={ref}
      id="pricing"
      className="cv-auto scroll-mt-24 section-pad"
      aria-labelledby="pricing-title"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHead
          n="(06) — Pricing"
          id="pricing-title"
          title="Clear prices. No surprises."
          sub="Pick a starting point. Your free estimate shows the exact price for what you need."
          center
        />
        <div className="grid gap-5 md:grid-cols-3 md:items-stretch">
          {PRICING.map((c) => {
            const pkg = packages.find((p) => p.id === c.id);
            if (pkg && !pkg.enabled) return null;
            return (
              <div
                key={c.id}
                data-reveal
                className={cn(
                  "card-soft relative flex flex-col p-7 md:p-8",
                  c.popular &&
                    "border-gold/50 bg-[linear-gradient(180deg,oklch(0.985_0.012_75),oklch(1_0_0))] shadow-deep ring-4 ring-gold/10 md:-my-4 md:py-12",
                )}
              >
                {c.popular && (
                  <span className="absolute -top-3 left-7 rounded-full bg-gold px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                    Most popular
                  </span>
                )}
                <h3 className="font-display text-2xl">{c.label}</h3>
                <p className="mt-5 text-sm text-ivory/55">Starting from</p>
                <p className="font-display mt-1 text-5xl">
                  {pkg?.price != null ? formatINR(pkg.price) : "Custom"}
                </p>
                <p className="mt-1 text-xs text-grey">+ 18% GST</p>
                <ul className="mt-7 flex-1 space-y-3 text-sm">
                  {c.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {pt}
                    </li>
                  ))}
                  <li className="flex items-start gap-2.5 font-semibold">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> 6 months free
                    support
                  </li>
                </ul>
                <Link
                  to="/build-your-website"
                  className={cn(c.popular ? btnPrimary : btnGhost, "mt-8 w-full")}
                >
                  Get estimate <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>
        <div
          data-reveal
          className="mx-auto mt-10 flex max-w-3xl flex-col items-center gap-3 text-center text-sm text-ivory/70"
        >
          {admin?.price != null && (
            <p>
              Need an admin panel to manage content yourself?{" "}
              <strong className="text-ivory">+{formatINR(admin.price)}</strong> with any package.
            </p>
          )}
          <p>
            Custom project?{" "}
            <WhatsAppLink
              message="Hi Scale Flow, I have a custom website project."
              className="font-semibold text-gold underline-offset-4 hover:underline"
            >
              Talk to us on WhatsApp
            </WhatsAppLink>
          </p>
          <Link to="/terms" className="text-xs text-grey underline-offset-4 hover:underline">
            Terms &amp; Conditions apply
          </Link>
        </div>
      </div>
    </section>
  );
}

/* 07 — WHY US (local SEO copy, now in easy cards; headings/keywords kept) */
const WHY = [
  {
    icon: Zap,
    t: "Performance-first code",
    d: "Custom React builds with clean Core Web Vitals, so pages load fast on mobile data.",
  },
  {
    icon: Sparkles,
    t: "3D & interactive",
    d: "Scroll-driven 3D showrooms and motion that make your brand feel premium.",
  },
  {
    icon: MessageCircle,
    t: "Direct WhatsApp access",
    d: "Talk to the people building your site. Same-day changes, zero bureaucracy.",
  },
  {
    icon: Search,
    t: "SEO-ready from day one",
    d: "Structured data and semantic HTML so Google and AI search can find you.",
  },
];
function WhyUs() {
  const ref = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="cv-auto surface-dark section-pad" aria-labelledby="delhi-title">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p data-reveal className="label-mono mb-4 flex items-center gap-2 text-gold">
            <MapPin className="h-4 w-4" /> Connaught Place, New Delhi
          </p>
          <Words
            id="delhi-title"
            as="h2"
            text="Delhi's Premier Website Maker & Web Developer."
            className="font-display block text-[clamp(2.2rem,4.2vw,3.6rem)] leading-[1.04]"
          />
          <p data-reveal className="mt-6 text-base leading-relaxed text-ivory/65">
            An independent studio in New Delhi building bespoke, high-performance websites for
            startups and businesses across India, without bloated templates.
          </p>
          <p data-reveal className="mt-6 text-xs text-grey">
            Serving Connaught Place · South Delhi · Gurugram · Noida · Pan-India · PIN 110001
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
          {WHY.map(({ icon: Icon, t, d }) => (
            <div key={t} data-reveal className="card-soft p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/12 text-gold">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="font-display mt-5 text-xl">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ivory/60">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 05.5 — FREQUENTLY ASKED QUESTIONS (GEO & SEO) */
function FaqSection() {
  const ref = useReveal<HTMLElement>();
  return (
    <section
      ref={ref}
      className="cv-auto surface-light px-6 py-14 md:px-12 md:py-20"
      aria-labelledby="faq-title"
    >
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <p data-reveal className="label-mono mb-4 text-gold">
            (07) — Answers
          </p>
          <Words
            id="faq-title"
            as="h2"
            text="Frequently Asked Questions."
            italicLast
            className="font-display block text-4xl sm:text-5xl md:text-6xl"
          />
          <p data-reveal className="mt-4 text-base text-ivory/65 md:text-lg">
            Everything you need to know about working with Delhi's top custom website maker and web
            developer.
          </p>
        </div>

        <div data-reveal className="mt-10 space-y-4">
          {HOMEPAGE_FAQS.map((faq, idx) => (
            <details
              key={idx}
              className="group rounded-2xl border border-ivory/10 bg-card p-6 shadow-[var(--shadow-soft)] transition-colors duration-300 hover:border-gold/30 [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex cursor-pointer items-center justify-between gap-4 text-left font-display text-xl text-ivory transition-colors group-open:text-gold md:text-2xl">
                <span>{faq.question}</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-grey transition-transform duration-300 group-open:rotate-180 group-open:text-gold" />
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-ivory/70 md:text-base border-t border-ivory/10 pt-4">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
