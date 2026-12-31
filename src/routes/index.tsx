import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import type React from "react";
import {
  ArrowDown,
  BadgeCheck,
  Globe,
  ShieldCheck,
  XCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  MapPin,
  Quote,
  Repeat,
  Rocket,
  Sparkles,
  Star,
} from "lucide-react";
import { byOrder, useDB } from "@/data/store";
import type { Project } from "@/data/types";
import { HeroStack } from "@/components/site/HeroStack";
import { ProcessStack } from "@/components/site/ProcessStack";
import { SiteMock } from "@/components/site/SiteMock";
import { Words } from "@/components/site/Words";
import { SlideLabel, btnGhost, btnLarge, btnPrimary } from "@/components/site/Magnetic";
import { WhatsAppIcon, WhatsAppLink } from "@/components/site/WhatsApp";
import { Rail } from "@/components/site/Rail";
import { prefersReducedMotion, useReveal } from "@/lib/motion";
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
      <ProjectStrip projects={projects} />
      <SelectedWork projects={work} total={projects.length} />
      <Industries projects={projects} />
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
      className="surface-light relative overflow-hidden px-6 pb-8 pt-24 md:px-12 md:pb-14 md:pt-36"
      aria-labelledby="hero-title"
    >
      <div aria-hidden className="mesh-bronze pointer-events-none absolute inset-0 opacity-80" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-midnight"
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="min-w-0 lg:col-span-6">
          <div
            data-hero-label
            className="mb-7 inline-flex flex-wrap items-center gap-1 rounded-full border border-ivory/10 bg-white/80 p-1 pr-4 text-xs font-medium text-ivory/70 shadow-[var(--shadow-soft)] backdrop-blur"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-whatsapp/12 px-3 py-1.5 font-semibold text-[oklch(0.42_0.12_150)]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-whatsapp opacity-60" />
                <span className="relative h-2 w-2 rounded-full bg-whatsapp" />
              </span>
              Taking new projects
            </span>
            <span className="px-2 font-semibold text-ivory">5+ years</span>
            <span className="hidden h-3 w-px bg-ivory/15 sm:block" />
            <span className="hidden items-center gap-1 px-2 sm:inline-flex">
              <MapPin className="h-3.5 w-3.5 text-gold" /> Connaught Place, New Delhi
            </span>
          </div>
          <Words
            id="hero-title"
            as="h1"
            text="Websites that look premium and bring you clients."
            italicLast
            className="font-display block t-hero"
          />
          <p
            data-hero-sub
            className="mt-7 max-w-lg text-base leading-relaxed text-ivory/65 md:text-lg"
          >
            Business sites, online stores and 3D experiences, designed and built by a studio that
            has shipped 250+ websites for brands across India.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <WhatsAppLink
              source="hero_cta"
              message="Hi Scale Flow, I want a website for my business. Please share details."
              className={btnLarge + " !bg-[linear-gradient(135deg,#25D366,#128C7E)] !text-white"}
            >
              <WhatsAppIcon className="h-5 w-5" /> <SlideLabel>Chat on WhatsApp</SlideLabel>
            </WhatsAppLink>
            <a
              data-hero-cta
              href="#work"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-ivory/80 hover:text-gold"
            >
              See our work
              <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
            </a>
          </div>
          <ul
            data-hero-meta
            className="mt-6 hidden flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-ivory/70 sm:flex"
          >
            {["Clear starting prices", "No obligation", "Quick reply on WhatsApp"].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-gold" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative min-w-0 lg:col-span-6">
          <HeroStack projects={items.map((i) => i.project)} labels={items.map((i) => i.label)} />
          <div
            aria-hidden
            className="animate-float absolute -left-4 top-[4%] z-20 hidden items-center gap-3 rounded-2xl border border-white/70 bg-white/85 py-2.5 pl-2.5 pr-4 shadow-deep backdrop-blur-xl sm:flex"
          >
            <span className="flex -space-x-2">
              {[
                ["SG", "oklch(0.62 0.12 65)"],
                ["PA", "oklch(0.58 0.1 30)"],
                ["CS", "oklch(0.55 0.08 200)"],
              ].map(([t, c]) => (
                <span
                  key={t}
                  className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white"
                  style={{ background: c }}
                >
                  {t}
                </span>
              ))}
            </span>
            <span>
              <span className="flex items-center gap-1.5">
                <span className="flex text-[#F5A623]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </span>
                <span className="text-sm font-bold text-ivory">5.0</span>
              </span>
              <span className="block text-[11px] text-ivory/60">50+ clients came back to us</span>
            </span>
          </div>
          <div
            aria-hidden
            className="animate-float absolute -left-6 bottom-[20%] z-20 hidden items-center gap-3 rounded-2xl border border-white/70 bg-white/85 py-2.5 pl-2.5 pr-4 shadow-deep backdrop-blur-xl [animation-delay:-3s] md:flex"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[linear-gradient(135deg,oklch(0.75_0.12_70),oklch(0.55_0.1_55))] text-white">
              <Rocket className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-[11px] text-ivory/55">Average delivery</span>
              <span className="block text-sm font-bold text-ivory">7–14 days</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 01.5 — PROOF BAR: four stat cards with count-up */
function CountUp({
  to,
  suffix = "",
  decimals = 0,
}: {
  to: number;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    setVal(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (t: number) => {
          const k = Math.min(1, (t - start) / 1400);
          setVal(to * (1 - Math.pow(1 - k, 3)));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);
  return (
    <span ref={ref}>
      {val.toFixed(decimals)}
      {suffix}
    </span>
  );
}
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
  const stats = [
    { icon: Globe, num: <CountUp to={250} suffix="+" />, label: "Websites delivered" },
    { icon: Repeat, num: <CountUp to={50} suffix="+" />, label: "Repeat clients" },
    {
      icon: Rocket,
      num: (
        <span>
          <CountUp to={7} />–<CountUp to={14} />
        </span>
      ),
      label: "Days average delivery",
    },
  ];
  return (
    <section ref={ref} className="px-5 pb-12 md:px-12 md:pb-16" aria-label="Scale Flow in numbers">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {stats.map(({ icon: Icon, num, label }) => (
          <div key={label} data-reveal className="card-soft relative overflow-hidden p-5 md:p-6">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/12 text-gold">
              <Icon className="h-4.5 w-4.5" />
            </span>
            <p className="font-display mt-4 text-4xl text-ivory md:text-5xl">{num}</p>
            <p className="mt-1 text-sm text-ivory/55">{label}</p>
          </div>
        ))}
        <Link
          to="/testimonials"
          data-reveal
          className="group relative overflow-hidden rounded-[1.25rem] bg-[linear-gradient(145deg,oklch(0.26_0.01_260),oklch(0.17_0.005_260))] p-5 text-white shadow-deep md:p-6"
        >
          <span
            aria-hidden
            className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold/40 blur-3xl"
          />
          <span className="relative flex text-[#F5A623]">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-current" />
            ))}
          </span>
          <p className="font-display relative mt-4 text-4xl md:text-5xl">
            <CountUp to={5} decimals={1} />
            <span className="text-2xl text-white/50">/5</span>
          </p>
          <p className="relative mt-1 flex items-center justify-between text-sm text-white/70">
            Client rating
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5C26B]">
              Reviews{" "}
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </span>
          </p>
        </Link>
      </div>
      <div
        data-reveal
        className="mx-auto mt-6 hidden max-w-7xl flex-wrap items-center justify-center gap-2 md:flex"
      >
        <span className="mr-1 text-xs text-grey">Built for</span>
        {INDUSTRIES.map((n) => (
          <span key={n} className="chip">
            {n}
          </span>
        ))}
      </div>
    </section>
  );
}

/* 01.7 — project strip: real screenshot tiles (row 1) and what we build (row 2), opposite directions */
function ProjectStrip({ projects }: { projects: Project[] }) {
  const shots = projects.filter((p) => p.coverImage).slice(0, 14);
  if (shots.length < 6) return null;
  const words = [
    "Business websites",
    "Online stores",
    "3D experiences",
    "Real estate",
    "Healthcare",
    "D2C brands",
    "Travel",
    "Cosmetics",
  ];
  return (
    <section
      aria-label="Recent projects"
      className="relative space-y-6 overflow-hidden py-10 md:py-14"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-midnight to-transparent md:w-40" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-midnight to-transparent md:w-40" />
      <div
        className="flex w-max gap-4 hover:[animation-play-state:paused] md:gap-5"
        style={{ animation: `marquee ${shots.length * 4.5}s linear infinite` }}
      >
        {[...shots, ...shots].map((p, i) => (
          <Link
            key={p.id + i}
            to="/work/$slug"
            params={{ slug: p.slug }}
            tabIndex={i >= shots.length ? -1 : undefined}
            aria-hidden={i >= shots.length || undefined}
            className="group relative block w-56 shrink-0 overflow-hidden rounded-2xl border border-ivory/10 bg-white p-1.5 shadow-[var(--shadow-soft)] transition-transform duration-500 hover:-translate-y-1 md:w-72"
          >
            <div className="overflow-hidden rounded-xl">
              <img
                src={p.coverImage}
                alt=""
                loading="lazy"
                decoding="async"
                width="288"
                height="180"
                className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <span className="flex items-center justify-between gap-2 px-2 pb-1 pt-2.5">
              <span className="truncate text-sm font-semibold">{p.title}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ivory/40 transition-colors group-hover:text-gold" />
            </span>
          </Link>
        ))}
      </div>
      <div
        aria-hidden
        className="flex w-max items-center gap-8"
        style={{ animation: `marquee-rev ${words.length * 5}s linear infinite` }}
      >
        {[...words, ...words, ...words].map((w, i) => (
          <span key={i} className="flex items-center gap-8 whitespace-nowrap">
            <span
              className={cn(
                "font-display text-3xl md:text-5xl",
                i % 2 ? "font-serif-accent text-gold/80" : "text-ivory/25",
              )}
            >
              {w}
            </span>
            <Sparkles className="h-5 w-5 text-gold/40" />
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
      className="scroll-mt-24 px-5 py-10 md:px-12 md:py-16"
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
        <Rail
          label="projects"
          trackClassName="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3 lg:grid-rows-[auto_auto_auto] [&::-webkit-scrollbar]:hidden"
        >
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
                  "group card-soft flex w-[84vw] shrink-0 snap-start flex-col overflow-hidden p-2.5 transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-deep sm:w-[60vw] md:w-auto",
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
        </Rail>
      </div>
    </section>
  );
}

/** Section eyebrow: "(02) — Selected work" → numbered pill. */
function Eyebrow({ n, className }: { n: string; className?: string | undefined }) {
  const m = n.match(/^\((\d+)\)\s*—\s*(.*)$/);
  const num = m?.[1];
  const text = m?.[2] ?? n;
  return (
    <div data-reveal className={cn("mb-5 flex", className)}>
      <span className="inline-flex items-center gap-2.5 rounded-full border border-gold/25 bg-white/80 py-1 pl-1 pr-4 shadow-[var(--shadow-soft)]">
        {num && (
          <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-gold px-2 text-xs font-bold text-white">
            {num}
          </span>
        )}
        <span className="text-sm font-semibold tracking-wide text-gold">{text}</span>
      </span>
    </div>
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
        "mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-10",
        center && "flex-col items-center text-center",
      )}
    >
      <div className={cn("max-w-2xl", center && "mx-auto")}>
        <Eyebrow n={n} className={center ? "justify-center" : undefined} />
        <Words id={id} as="h2" italicLast text={title} className="font-display block t-h2" />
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

/* 03 — INDUSTRIES: swipeable on phones, bento grid on desktop; each card opens the filtered portfolio */
const INDUSTRY_CARDS: { name: string; slugs: string[]; line: string }[] = [
  { name: "3D Interactive", slugs: ["3d-interactive"], line: "Scroll-driven product stories" },
  { name: "E-commerce", slugs: ["e-commerce"], line: "Stores built to sell on mobile" },
  { name: "Real Estate", slugs: ["real-estate-interiors"], line: "Projects, plots & interiors" },
  { name: "Business", slugs: ["business"], line: "Services that win enquiries" },
  { name: "Fashion", slugs: ["fashion"], line: "Collections & lookbooks" },
  { name: "Travel", slugs: ["travel"], line: "Itineraries & bookings" },
  { name: "Product Catalogue", slugs: ["catalogue"], line: "Catalogues with quote requests" },
  { name: "Creative", slugs: ["creative"], line: "Portfolios that stand out" },
];
function Industries({ projects }: { projects: Project[] }) {
  const { categories } = useDB();
  const ref = useReveal<HTMLElement>([projects.length]);
  const cards = INDUSTRY_CARDS.map((c) => {
    const cats = categories.filter((k) => c.slugs.includes(k.slug));
    const list = projects.filter((p) => cats.some((k) => k.id === p.categoryId));
    const cover = list.find((p) => p.coverImage && p.featured) ?? list.find((p) => p.coverImage);
    return { ...c, slug: cats[0]?.slug, count: list.length, cover };
  }).filter((c) => c.count > 0 && c.cover && c.slug);
  if (!cards.length) return null;
  return (
    <section ref={ref} className="surface-dark py-10 md:py-16" aria-labelledby="ind-title">
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <SectionHead
          n="(03) — What we build"
          id="ind-title"
          title="Built for your industry."
          sub="Pick your field and see real websites we have shipped for it."
          aside={
            <span className="hidden text-xs text-grey md:inline">Swipe or click a card →</span>
          }
        />
      </div>
      <Rail
        label="industries"
        trackClassName="flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:none] md:mx-auto md:grid md:max-w-7xl md:grid-cols-4 md:gap-5 md:overflow-visible md:px-12 [&::-webkit-scrollbar]:hidden"
      >
        {cards.map((c, i) => (
          <Link
            key={c.name}
            to="/work"
            search={{ category: c.slug ?? "" }}
            data-reveal
            className={cn(
              "group card-soft relative flex w-[78vw] shrink-0 snap-start flex-col overflow-hidden p-2 transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-deep sm:w-[46vw] md:w-auto",
            )}
          >
            <div className="relative overflow-hidden rounded-[14px] bg-navy">
              <img
                src={c.cover!.coverImage}
                alt={`${c.name} website by Scale Flow`}
                loading="lazy"
                decoding="async"
                className={cn(
                  "w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]",
                  "aspect-[4/3]",
                )}
              />
              <span className="chip absolute left-3 top-3 !bg-white/90">
                {c.count} {c.count === 1 ? "project" : "projects"}
              </span>
            </div>
            <div className="flex items-end justify-between gap-3 px-3 pb-2 pt-4">
              <div>
                <h3 className="font-display text-xl">{c.name}</h3>
                <p className="mt-1 text-sm text-ivory/55">{c.line}</p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ivory/15 transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-white">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </Rail>
    </section>
  );
}

/* 04 — PROCESS: sticky 3D stacking cards */
function Process() {
  const ref = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="section-pad" aria-labelledby="process-title">
      <div className="mx-auto max-w-5xl">
        <SectionHead
          n="(04) — How we work"
          id="process-title"
          title="From first call to launch in 4 steps."
          sub="You always know where your project stands. Most websites go live in 7–14 days."
        />
        <ProcessStack />
      </div>
    </section>
  );
}

/* 05 — REVIEWS: rating banner + every review in one compact collage (no sideways scroll) */
const HOME_TESTIMONIAL_IDS = ["test-swayam-goyal", "test-being-you-always", "test-ezymiles"];
function HomeTestimonials() {
  const { testimonials } = useDB();
  const ref = useReveal<HTMLElement>([testimonials.length]);
  const live = testimonials.filter((t) => t.published);
  // best three first, then the rest
  const first = HOME_TESTIMONIAL_IDS.map((id) => live.find((t) => t.id === id)).filter(
    (t): t is NonNullable<typeof t> => !!t,
  );
  const list = [...first, ...live.filter((t) => !first.includes(t))];
  if (!list.length) return null;
  const avg = live.reduce((s, t) => s + (t.rating ?? 5), 0) / Math.max(live.length, 1);
  const initials = (n: string) =>
    n
      .replace(/^(CA|Dr\.?)\s+/i, "")
      .split(/[\s&]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("");
  const hues = [
    "oklch(0.62 0.12 65)",
    "oklch(0.58 0.1 30)",
    "oklch(0.55 0.08 200)",
    "oklch(0.55 0.1 150)",
    "oklch(0.5 0.09 280)",
  ];
  return (
    <section ref={ref} className="surface-dark section-pad" aria-labelledby="reviews-title">
      <div className="mx-auto max-w-7xl">
        <SectionHead n="(05) — Reviews" id="reviews-title" title="What our clients say." />
        {/* rating banner */}
        <div
          data-reveal
          className="card-soft mb-4 flex flex-wrap items-center justify-between gap-4 p-4 md:mb-5 md:p-5"
        >
          <div className="flex items-center gap-4">
            <span className="font-display text-4xl leading-none md:text-5xl">{avg.toFixed(1)}</span>
            <span>
              <span className="flex text-gold">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </span>
              <span className="mt-1 flex items-center gap-1.5 text-xs text-ivory/60">
                <ShieldCheck className="h-3.5 w-3.5 text-gold" /> From 100+ happy clients
              </span>
            </span>
          </div>
          <Link
            to="/testimonials"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold hover:underline"
          >
            Read all reviews <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {/* collage */}
        <div className="columns-2 gap-3 md:columns-3 md:gap-4 lg:columns-4">
          {list.map((t, i) => (
            <figure key={t.id} className="card-soft mb-3 break-inside-avoid p-3.5 md:mb-4 md:p-5">
              <div className="flex items-center gap-2.5">
                {t.avatarUrl ? (
                  <img
                    src={t.avatarUrl}
                    alt={t.clientName}
                    className="h-8 w-8 shrink-0 rounded-full object-cover md:h-10 md:w-10"
                    loading="lazy"
                    width="40"
                    height="40"
                  />
                ) : (
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white md:h-10 md:w-10 md:text-sm"
                    style={{ background: hues[i % hues.length] }}
                  >
                    {initials(t.clientName)}
                  </span>
                )}
                <span className="min-w-0">
                  <span className="flex items-center gap-1 truncate text-[13px] font-semibold md:text-sm">
                    <span className="truncate">{t.clientName}</span>
                    <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[oklch(0.55_0.14_150)]" />
                  </span>
                  <span className="block truncate text-[11px] text-ivory/55 md:text-xs">
                    {t.role}
                  </span>
                </span>
              </div>
              <span className="mt-2.5 flex text-gold">
                {Array.from({ length: Math.round(t.rating ?? 5) }).map((_, k) => (
                  <Star key={k} className="h-3 w-3 fill-current md:h-3.5 md:w-3.5" />
                ))}
              </span>
              <blockquote
                className={cn(
                  "mt-2 text-[12.5px] leading-relaxed text-ivory/80 md:text-[14px]",
                  i % 3 === 1 ? "line-clamp-6 md:line-clamp-[8]" : "line-clamp-4 md:line-clamp-6",
                )}
              >
                “{t.quote}”
              </blockquote>
              {t.websiteUrl && (
                <a
                  href={t.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex max-w-full items-center gap-1 truncate text-[11px] font-semibold text-gold hover:underline md:text-xs"
                >
                  <Globe className="h-3 w-3 shrink-0" />
                  <span className="truncate">{t.projectTitle}</span>
                </a>
              )}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 06 — PRICING: 3 packages from the quote data (prices stay in the admin-managed packages) */
const PRICING: {
  id: string;
  label: string;
  popular?: boolean;
  custom?: boolean;
  points: string[];
}[] = [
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
  {
    id: "custom-card",
    label: "Fully Customized",
    custom: true,
    points: [
      "Built around your exact idea",
      "Custom features, dashboards, logins",
      "Any integration you need",
      "Tell us on WhatsApp, get a quote",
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
      className="scroll-mt-24 section-pad"
      aria-labelledby="pricing-title"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHead
          n="(06) — Pricing"
          id="pricing-title"
          title="Clear prices. No surprises."
          sub="Pick a starting point, then message us on WhatsApp. We reply with your exact price."
          center
        />
        <Rail
          label="packages"
          trackClassName="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 pt-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:items-stretch md:gap-5 lg:grid-cols-4 md:overflow-visible md:px-0 md:pb-0 md:pt-0 [&::-webkit-scrollbar]:hidden"
        >
          {PRICING.map((c) => {
            const pkg = packages.find((p) => p.id === c.id);
            if (pkg && !pkg.enabled) return null;
            return (
              <div
                key={c.id}
                data-reveal
                className={cn(
                  "card-soft relative flex w-[82vw] shrink-0 snap-center flex-col p-6 sm:w-[60vw] md:w-auto md:p-8",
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
                <p className="mt-5 text-sm text-ivory/55">{c.custom ? "Price" : "Starting from"}</p>
                <p className="font-display mt-1 text-[2.4rem] leading-none">
                  {c.custom ? "Custom quote" : pkg?.price != null ? formatINR(pkg.price) : "Custom"}
                </p>
                <p className="mt-1 text-xs text-grey">
                  {c.custom ? "Based on your requirements" : "+ 18% GST"}
                </p>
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
                <WhatsAppLink
                  source={`pricing_${c.id}`}
                  message={
                    c.custom
                      ? "Hi Scale Flow, I want a fully customized website. Here is my requirement:"
                      : `Hi Scale Flow, I'm interested in the ${c.label} website (starting ${pkg?.price != null ? formatINR(pkg.price) : ""}). Please share details.`
                  }
                  className={cn(
                    "mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition",
                    "bg-[linear-gradient(135deg,#25D366,#128C7E)] text-white shadow-[0_12px_28px_-12px_rgba(18,140,126,0.9)] hover:brightness-105",
                  )}
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Enquire on WhatsApp
                </WhatsAppLink>
              </div>
            );
          })}
        </Rail>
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
          <Link to="/terms" className="text-xs text-grey underline-offset-4 hover:underline">
            Terms &amp; Conditions apply
          </Link>
        </div>
      </div>
    </section>
  );
}

/* 07 — WHY SCALE FLOW: a plain comparison anyone can read in 5 seconds */
const COMPARE: { k: string; us: string; them: string }[] = [
  { k: "Delivery", us: "Live in 7–14 days", them: "Weeks of back-and-forth" },
  {
    k: "Who you talk to",
    us: "The people building your site, on WhatsApp",
    them: "An account manager",
  },
  { k: "Design", us: "Custom design for your brand", them: "A reused template" },
  { k: "Price", us: "Clear starting prices from ₹15,000", them: "Quote only after many calls" },
  { k: "After launch", us: "6 months of free support", them: "Paid from day one" },
  { k: "Speed & SEO", us: "Fast on mobile data, SEO-ready", them: "Heavy pages, extra plugins" },
];
function WhyUs() {
  const ref = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="section-pad" aria-labelledby="why-title">
      <div className="mx-auto max-w-5xl">
        <SectionHead
          n="(07) — Why Scale Flow"
          id="why-title"
          title="Why businesses choose us."
          sub="Delhi's website maker and web developer in Connaught Place, serving businesses across India."
          center
        />
        {/* phones: one compact row per point */}
        <ul data-reveal className="card-soft divide-y divide-ivory/10 overflow-hidden md:hidden">
          {COMPARE.map((r) => (
            <li key={r.k} className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3.5">
              <span className="min-w-0">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-ivory/45">
                  {r.k}
                </span>
                <span className="mt-1 flex items-start gap-1.5 text-[14px] font-semibold leading-snug">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {r.us}
                </span>
                <span className="mt-1 flex items-start gap-1.5 text-[12px] leading-snug text-ivory/45">
                  <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ivory/25" />
                  <span className="line-through decoration-ivory/25">{r.them}</span>
                </span>
              </span>
            </li>
          ))}
          <li className="flex items-center justify-between gap-2 bg-[oklch(0.985_0.012_78)] px-4 py-2.5 text-[11px] text-ivory/55">
            <span className="flex items-center gap-1.5 font-semibold text-gold">
              <CheckCircle2 className="h-3.5 w-3.5" /> Scale Flow
            </span>
            <span className="flex items-center gap-1.5">
              <XCircle className="h-3.5 w-3.5 text-ivory/30" /> Typical agency
            </span>
          </li>
        </ul>
        <div data-reveal className="card-soft hidden overflow-hidden md:block">
          <div className="grid grid-cols-[1fr_1fr] border-b border-ivory/10 text-sm font-semibold md:grid-cols-[0.8fr_1.2fr_1fr]">
            <span className="hidden px-6 py-4 text-ivory/50 md:block">&nbsp;</span>
            <span className="flex items-center gap-2 bg-[linear-gradient(180deg,oklch(0.97_0.02_75),oklch(0.99_0.01_80))] px-4 py-4 text-gold md:px-6">
              <img
                src="/brand/scaleflow-mark-light.png"
                alt=""
                className="h-4 w-auto"
                width="28"
                height="16"
              />
              Scale Flow
            </span>
            <span className="px-4 py-4 text-ivory/50 md:px-6">Typical agency / template</span>
          </div>
          {COMPARE.map((r) => (
            <div
              key={r.k}
              className="grid grid-cols-[1fr_1fr] border-b border-ivory/10 last:border-b-0 md:grid-cols-[0.8fr_1.2fr_1fr]"
            >
              <span className="col-span-2 px-4 pt-4 text-xs font-semibold uppercase tracking-wider text-ivory/45 md:col-span-1 md:px-6 md:py-5 md:text-sm md:normal-case md:tracking-normal md:text-ivory/70">
                {r.k}
              </span>
              <span className="flex items-start gap-2 bg-[oklch(0.985_0.012_78)] px-4 py-3 text-sm font-semibold md:px-6 md:py-5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {r.us}
              </span>
              <span className="flex items-start gap-2 px-4 py-3 text-sm text-ivory/50 md:px-6 md:py-5">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-ivory/25" /> {r.them}
              </span>
            </div>
          ))}
        </div>
        <p
          data-reveal
          className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-grey"
        >
          <MapPin className="h-3.5 w-3.5" /> Connaught Place · South Delhi · Gurugram · Noida ·
          Pan-India
        </p>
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
      className="surface-light px-5 py-10 md:px-12 md:py-16"
      aria-labelledby="faq-title"
    >
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <Eyebrow n="(08) — Answers" className="justify-center" />
          <Words
            id="faq-title"
            as="h2"
            text="Frequently Asked Questions."
            italicLast
            className="font-display block t-h2"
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
              className="group card-soft p-6 shadow-[var(--shadow-soft)] transition-colors duration-300 hover:border-gold/30 [&_summary::-webkit-details-marker]:hidden"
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
