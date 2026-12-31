import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  Plus,
  Replace,
  Shuffle,
  RotateCcw,
  Star,
  Trash2,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { update, uid, useDB } from "@/data/store";
import { siteDefaults } from "@/data/site-defaults";
import type { SiteContent, SiteFaq, SiteHeading, SiteSectionKey } from "@/data/types";
import {
  aBtn,
  aBtnDanger,
  aBtnGhost,
  ACard,
  AField,
  aInput,
  OrderButtons,
} from "@/components/admin/kit";
import { usePreview } from "@/components/admin/preview";
import { autoHeroSlides, HERO_LABEL_MAX, HERO_MAX, randomHeroSlides } from "@/lib/hero";
import { formatINR } from "@/lib/quote";
import { cn } from "@/lib/utils";

type Tab = "homepage" | "pricing" | "pages" | "contact";
const TABS: Tab[] = ["homepage", "pricing", "pages", "contact"];
const LEGACY: Record<string, Tab> = { work: "pages", about: "pages", terms: "pages" };

export const Route = createFileRoute("/admin/site")({
  validateSearch: (search: Record<string, unknown>): { tab?: Tab } => {
    const t = String(search["tab"] ?? "");
    if (TABS.includes(t as Tab)) return { tab: t as Tab };
    if (LEGACY[t]) return { tab: LEGACY[t] };
    return {};
  },
  component: SiteContentAdmin,
});

const TAB_INFO: Record<Tab, { title: string; desc: string; path: string }> = {
  homepage: {
    title: "Homepage",
    desc: "Every part of your homepage, in the order visitors see it.",
    path: "/",
  },
  pricing: {
    title: "Pricing",
    desc: "Prices, the four package cards and the Pricing page.",
    path: "/pricing",
  },
  pages: {
    title: "Other pages",
    desc: "Work, About and Terms pages.",
    path: "/about",
  },
  contact: {
    title: "Contact",
    desc: "Phone, Instagram, the Contact page heading and the footer on every page.",
    path: "/contact",
  },
};

/** Wraps an editor box: focusing anything inside shows that part of the site in the preview. */
function Spot({
  path,
  selector,
  children,
}: {
  path: string;
  selector?: string;
  children: ReactNode;
}) {
  const { show } = usePreview();
  return (
    <div
      onFocusCapture={() => show({ path, selector })}
      onMouseDown={() => show({ path, selector })}
    >
      {children}
    </div>
  );
}

function move<T>(list: T[], i: number, d: -1 | 1): T[] {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j]!, next[i]!];
  return next;
}

/* ---------- homepage map: every part of the homepage, in the order visitors see it ---------- */

type HomeKey =
  | "heroText"
  | "heroSlides"
  | "numbers"
  | "strip"
  | "work"
  | "industries"
  | "process"
  | "reviews"
  | "pricing"
  | "why"
  | "faq";

const HOME_SECTIONS: { key: HomeKey; name: string; what: string }[] = [
  {
    key: "heroText",
    name: "Top banner — text",
    what: "The very first thing visitors see: the big heading, the line under it and the green WhatsApp button.",
  },
  {
    key: "heroSlides",
    name: "Top banner — websites",
    what: "The website screenshots that slide on the right of the banner, with the small buttons under them.",
  },
  {
    key: "numbers",
    name: "Numbers cards",
    what: "The 4 cards right under the banner (websites delivered, repeat clients, delivery days, rating).",
  },
  {
    key: "strip",
    name: "Moving strip",
    what: "Project screenshots and big words that keep sliding across the screen.",
  },
  {
    key: "work",
    name: "Our work",
    what: "A grid of 6 projects. Mark a project ⭐ Featured in Projects to show it here.",
  },
  {
    key: "industries",
    name: "Industries",
    what: "Dark section with one card per industry. Each card opens your Work page for that industry.",
  },
  {
    key: "process",
    name: "How we work",
    what: "The steps from first call to launch.",
  },
  {
    key: "reviews",
    name: "Reviews",
    what: "Client reviews in a collage. The reviews themselves are added in Reviews.",
  },
  {
    key: "pricing",
    name: "Pricing",
    what: "The four package cards. Prices and card text are in the Pricing screen.",
  },
  {
    key: "why",
    name: "Why Scale Flow",
    what: "Scale Flow vs a typical agency, row by row.",
  },
  {
    key: "faq",
    name: "Questions (FAQ)",
    what: "Questions and answers near the bottom of the homepage.",
  },
];

const ROWS: HomeKey[][] = [
  ["heroText", "heroSlides"],
  ["numbers"],
  ["strip"],
  ["work"],
  ["industries"],
  ["process"],
  ["reviews"],
  ["pricing"],
  ["why"],
  ["faq"],
];

/** A tiny drawing of the homepage with the part being edited filled in gold. */
function MiniPage({ active, className }: { active: HomeKey; className?: string }) {
  const W = 46;
  let y = 3;
  const parts: ReactNode[] = [];
  ROWS.forEach((row, r) => {
    const h = r === 0 ? 14 : 5;
    const w = (W - 6 - (row.length - 1) * 2) / row.length;
    row.forEach((k, c) => {
      parts.push(
        <rect
          key={k}
          x={3 + c * (w + 2)}
          y={y}
          width={w}
          height={h}
          rx={1.5}
          fill={k === active ? "#C8963E" : "#E9E2D6"}
        />,
      );
    });
    y += h + 2;
  });
  return (
    <svg
      viewBox={`0 0 ${W} ${y + 1}`}
      className={cn(
        "h-[76px] w-auto shrink-0 rounded-lg border border-[#ECE6DC] bg-white",
        className,
      )}
      aria-hidden
    >
      {parts}
    </svg>
  );
}

function useShowSection() {
  const { show } = usePreview();
  return (k: HomeKey) => {
    const sec = HOME_SECTIONS.find((x) => x.key === k);
    show({ path: "/", selector: `[data-sf="${k}"]`, label: sec?.name });
  };
}

/** Clickable list of every homepage part — the quickest way to find what to edit. */
function HomeMap() {
  const showSection = useShowSection();
  return (
    <div className="rounded-2xl border border-[#ECE6DC] bg-[#FBF8F3] p-4 sm:p-5">
      <p className="text-sm font-semibold text-[#1B1712]">Your homepage, top to bottom</p>
      <p className="mt-0.5 text-sm text-[#7A7064]">
        Tap a part to jump to it. The gold block shows where it sits on the page.
      </p>
      <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3">
        {HOME_SECTIONS.map((sec, i) => (
          <li key={sec.key}>
            <button
              type="button"
              onClick={() => {
                document
                  .getElementById(`sec-${sec.key}`)
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
                showSection(sec.key);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl border border-[#ECE6DC] bg-white p-2 text-left transition hover:border-[#A0702F]"
            >
              <MiniPage active={sec.key} className="!h-11 border-0" />
              <span className="min-w-0">
                <span className="block text-[11px] font-bold text-[#A0702F]">{i + 1}</span>
                <span className="block text-[13px] font-semibold leading-tight text-[#1B1712]">
                  {sec.name}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** One homepage part: a picture of where it is, what it is in plain words, and its fields. */
function SectionCard({ k, children }: { k: HomeKey; children: ReactNode }) {
  const i = HOME_SECTIONS.findIndex((x) => x.key === k);
  const sec = HOME_SECTIONS[i]!;
  const showSection = useShowSection();
  const go = () => showSection(k);
  return (
    <section
      id={`sec-${k}`}
      className="scroll-mt-32 lg:scroll-mt-24"
      onFocusCapture={go}
      onMouseDown={go}
      aria-labelledby={`sec-${k}-t`}
    >
      <ACard>
        <div className="mb-5 flex items-start gap-4 border-b border-[#F1ECE3] pb-5">
          <MiniPage active={k} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[#A0702F]">
              Part {i + 1} of {HOME_SECTIONS.length}
            </p>
            <h2
              id={`sec-${k}-t`}
              className="font-display mt-0.5 text-xl font-semibold text-slate-900"
            >
              {sec.name}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">{sec.what}</p>
            <button
              type="button"
              onClick={go}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#A0702F] hover:underline"
            >
              <Eye className="h-3.5 w-3.5" /> Show me on the website
            </button>
          </div>
        </div>
        {children}
      </ACard>
    </section>
  );
}

/** The heading (and optional line under it) of one homepage section. */
function HeadingFields({ d, set, k, hasSub }: TabProps & { k: SiteSectionKey; hasSub: boolean }) {
  const v = d.sections[k];
  const patch = (p: Partial<SiteHeading>) =>
    set("sections", { ...d.sections, [k]: { ...v, ...p } });
  return (
    <div className="space-y-4">
      <AField label="Section heading" hint="The last word is shown in the gold italic style.">
        <input
          className={aInput}
          value={v.title}
          onChange={(e) => patch({ title: e.target.value })}
        />
      </AField>
      {hasSub && (
        <AField label="Line under the heading">
          <textarea
            rows={2}
            className={aInput}
            value={v.sub}
            onChange={(e) => patch({ sub: e.target.value })}
          />
        </AField>
      )}
    </div>
  );
}

/** For parts whose items live in another admin screen. */
function ElsewhereNote({ text, children }: { text: string; children: ReactNode }) {
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[#D9C9AF] bg-[#FBF8F3] px-4 py-3">
      <p className="text-sm text-[#5F564B]">{text}</p>
      {children}
    </div>
  );
}

function Bare({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

function SiteContentAdmin() {
  const db = useDB();
  const { tab: searchTab } = Route.useSearch();
  const tab: Tab = searchTab ?? "homepage";
  const [d, setD] = useState<SiteContent>(db.site);
  useEffect(() => setD(db.site), [db.site]);
  // Package prices + admin panel price live in packages/features; edited here for convenience.
  const priceSnapshot = () => ({
    packages: Object.fromEntries(db.packages.map((p) => [p.id, p.price])) as Record<
      string,
      number | null
    >,
    admin: db.features.find((f) => f.id === "admin")?.price ?? null,
  });
  const [prices, setPrices] = useState(priceSnapshot);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setPrices(priceSnapshot()), [db.packages, db.features]);
  const pricesDirty = JSON.stringify(prices) !== JSON.stringify(priceSnapshot());
  const dirty = pricesDirty || JSON.stringify(d) !== JSON.stringify(db.site);

  const { setDraft } = usePreview();
  const applyPrices = (x: typeof db, pr: typeof prices) => ({
    packages: x.packages.map((p) =>
      p.id in pr.packages ? { ...p, price: pr.packages[p.id] ?? null } : p,
    ),
    features: x.features.map((f) => (f.id === "admin" ? { ...f, price: pr.admin } : f)),
  });

  // Live preview: show the draft while typing.
  useEffect(() => {
    setDraft({ site: d, ...applyPrices(db, prices) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d, prices, db.packages, db.features]);
  useEffect(() => () => setDraft(null), [setDraft]);

  // Autosave a moment after typing stops; keep earlier versions for Undo.
  const [history, setHistory] = useState<{ site: SiteContent; prices: Prices }[]>([]);
  const [status, setStatus] = useState<"saved" | "saving" | "error">("saved");
  const save = (nextSite = d, nextPrices = prices, remember = true) => {
    if (remember) setHistory((h) => [...h.slice(-19), { site: db.site, prices: priceSnapshot() }]);
    setStatus("saving");
    const ok = update((x) => ({ ...x, site: nextSite, ...applyPrices(x, nextPrices) }));
    setStatus(ok ? "saved" : "error");
    if (!ok) toast.error("Could not save. Please try again.");
  };
  useEffect(() => {
    if (!dirty) return;
    const t = window.setTimeout(() => save(), 1500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d, prices, dirty]);
  const undo = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory((h) => h.slice(0, -1));
    setD(prev.site);
    setPrices(prev.prices);
    save(prev.site, prev.prices, false);
    toast("Change undone.");
  };

  const set = <K extends keyof SiteContent>(k: K, v: SiteContent[K]) =>
    setD((p) => ({ ...p, [k]: v }));

  const resetTab = () => {
    const map: Record<Tab, (keyof SiteContent)[]> = {
      homepage: [
        "heroSlides",
        "hero",
        "stats",
        "rating",
        "repeatClientsLabel",
        "sections",
        "industries",
        "builtFor",
        "stripWords",
        "compare",
        "process",
        "homeFaqs",
      ],
      pricing: ["pricingCards", "pricingPage", "pricingFaqs"],
      pages: ["workPage", "about", "terms"],
      contact: ["contact", "contactPage", "footer"],
    };
    if (!window.confirm("Put back the original text for this page? You can Undo afterwards."))
      return;
    setD((p) => {
      const next = { ...p } as Record<string, unknown>;
      for (const k of map[tab]) next[k] = siteDefaults[k];
      return next as unknown as SiteContent;
    });
  };

  const info = TAB_INFO[tab];
  return (
    <div>
      {/* sticky header: title · Undo · Saved */}
      <div className="sticky top-[57px] z-10 -mx-4 -mt-4 lg:top-0 mb-6 flex items-center justify-between gap-3 border-b border-[#ECE6DC] bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:-mt-6 sm:px-6 lg:-mx-8 lg:-mt-8 lg:px-8">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#1B1712]">
            {info.title}
          </h1>
          <p className="mt-0.5 truncate text-sm text-[#7A7064]">{info.desc}</p>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <button
            type="button"
            onClick={undo}
            disabled={!history.length}
            className="flex items-center gap-1.5 text-sm font-semibold text-[#7A7064] hover:text-[#1B1712] disabled:opacity-35"
          >
            <Undo2 className="h-4 w-4" /> Undo
          </button>
          <span
            className={cn(
              "flex items-center gap-1.5 text-sm font-semibold",
              status === "error"
                ? "text-rose-600"
                : dirty || status === "saving"
                  ? "text-amber-700"
                  : "text-emerald-700",
            )}
            aria-live="polite"
          >
            {status === "error" ? (
              "Not saved"
            ) : dirty || status === "saving" ? (
              "Saving…"
            ) : (
              <>
                <Check className="h-4 w-4" /> Saved
              </>
            )}
          </span>
        </div>
      </div>

      {tab === "homepage" && (
        <div className="space-y-6">
          <HomeMap />
          <SectionCard k="heroText">
            <HeroTextBody d={d} set={set} />
          </SectionCard>
          <SectionCard k="heroSlides">
            <HeroSlidesBody d={d} set={set} />
          </SectionCard>
          <SectionCard k="numbers">
            <NumbersBody d={d} set={set} />
          </SectionCard>
          <SectionCard k="strip">
            <LinesField
              label="Big sliding words"
              value={d.stripWords}
              onChange={(v) => set("stripWords", v)}
              hint="One word or phrase per line."
            />
            <ElsewhereNote text="The screenshots in this strip come from your live projects automatically.">
              <Link to="/admin/projects" className={aBtnGhost + " !py-1.5 !text-xs"}>
                Open Projects <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </ElsewhereNote>
          </SectionCard>
          <SectionCard k="work">
            <HeadingFields d={d} set={set} k="work" hasSub={false} />
            <ElsewhereNote text="Which 6 projects show here: mark them ⭐ Featured in Projects.">
              <Link to="/admin/projects" className={aBtnGhost + " !py-1.5 !text-xs"}>
                Open Projects <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </ElsewhereNote>
          </SectionCard>
          <SectionCard k="industries">
            <HeadingFields d={d} set={set} k="industries" hasSub />
            <div className="mt-6">
              <IndustriesBody d={d} set={set} />
            </div>
          </SectionCard>
          <SectionCard k="process">
            <HeadingFields d={d} set={set} k="process" hasSub />
            <div className="mt-6">
              <ProcessBody d={d} set={set} />
            </div>
          </SectionCard>
          <SectionCard k="reviews">
            <HeadingFields d={d} set={set} k="reviews" hasSub={false} />
            <ElsewhereNote text="Add, hide or reorder the reviews themselves in Reviews.">
              <Link to="/admin/testimonials" className={aBtnGhost + " !py-1.5 !text-xs"}>
                Open Reviews <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </ElsewhereNote>
          </SectionCard>
          <SectionCard k="pricing">
            <HeadingFields d={d} set={set} k="pricing" hasSub />
            <ElsewhereNote text="Prices and what each package card says are in the Pricing screen.">
              <Link
                to="/admin/site"
                search={{ tab: "pricing" }}
                className={aBtnGhost + " !py-1.5 !text-xs"}
              >
                Open Pricing <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </ElsewhereNote>
          </SectionCard>
          <SectionCard k="why">
            <HeadingFields d={d} set={set} k="why" hasSub />
            <div className="mt-6">
              <WhyBody d={d} set={set} />
            </div>
          </SectionCard>
          <SectionCard k="faq">
            <HeadingFields d={d} set={set} k="faq" hasSub />
            <p className="mb-2 mt-6 text-sm font-semibold text-[#1B1712]">Questions</p>
            <FaqEditor
              bare
              title="Questions on the homepage"
              items={d.homeFaqs}
              onChange={(v) => set("homeFaqs", v)}
            />
          </SectionCard>
        </div>
      )}
      {tab === "pricing" && (
        <div className="space-y-6">
          <Spot path="/pricing" selector="[aria-label='Packages']">
            <PricesCard prices={prices} setPrices={setPrices} d={d} set={set} />
          </Spot>
          <Spot path="/pricing" selector="[aria-label='Packages']">
            <PricingTab d={d} set={set} />
          </Spot>
          <Spot path="/pricing" selector="#inc-title">
            <PricingPageCard d={d} set={set} />
          </Spot>
          <Spot path="/pricing" selector="#pfaq-title">
            <FaqEditor
              title="Questions on the Pricing page"
              items={d.pricingFaqs}
              onChange={(v) => set("pricingFaqs", v)}
            />
          </Spot>
        </div>
      )}
      {tab === "pages" && (
        <div className="space-y-6">
          <Spot path="/work" selector="h1">
            <HeadingCard
              title="Work page"
              where="The top of joinscaleflow.in/work. Projects themselves are in Projects."
              value={d.workPage}
              onChange={(v) => set("workPage", v)}
            />
          </Spot>
          <Spot path="/about" selector="h1">
            <AboutTab d={d} set={set} />
          </Spot>
          <Spot path="/terms" selector="h1">
            <TermsTab d={d} set={set} />
          </Spot>
        </div>
      )}
      {tab === "contact" && (
        <div className="space-y-6">
          <Spot path="/contact" selector="h1">
            <ContactTab d={d} set={set} />
          </Spot>
          <Spot path="/contact" selector="h1">
            <HeadingCard
              title="Contact page"
              where="The heading at the top of the Contact page."
              value={d.contactPage}
              onChange={(v) => set("contactPage", v)}
            />
          </Spot>
          <Spot path="/contact" selector="footer">
            <FooterCard d={d} set={set} />
          </Spot>
        </div>
      )}

      <div className="mt-8 flex justify-end">
        <button className={aBtnGhost} onClick={resetTab}>
          <RotateCcw className="h-4 w-4" /> Put back the original text
        </button>
      </div>
    </div>
  );
}

type TabProps = {
  d: SiteContent;
  set: <K extends keyof SiteContent>(k: K, v: SiteContent[K]) => void;
};

function Row({
  children,
  index,
  total,
  onMove,
  onRemove,
  label,
}: {
  children: ReactNode;
  index: number;
  total: number;
  onMove: (d: -1 | 1) => void;
  onRemove: () => void;
  label: string;
}) {
  return (
    <li className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label} {index + 1}
        </span>
        <span className="flex gap-1">
          <OrderButtons onMove={onMove} first={index === 0} last={index === total - 1} />
          <button
            type="button"
            className={aBtnDanger + " !px-2.5 !py-1.5"}
            onClick={onRemove}
            aria-label={`Delete ${label} ${index + 1}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </span>
      </div>
      <div className="space-y-3">{children}</div>
    </li>
  );
}

/** One line per item — easiest way to edit bullet points. */
function LinesField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  hint?: string;
}) {
  return (
    <AField label={label} hint={hint ?? "One point per line."}>
      <textarea
        rows={Math.max(3, value.length + 1)}
        className={aInput}
        value={value.join("\n")}
        onChange={(e) => onChange(e.target.value.split("\n"))}
        onBlur={(e) =>
          onChange(
            e.target.value
              .split("\n")
              .map((x) => x.trim())
              .filter(Boolean),
          )
        }
      />
    </AField>
  );
}

function HeroTextBody({ d, set }: TabProps) {
  const h = d.hero;
  const setHero = (patch: Partial<SiteContent["hero"]>) => set("hero", { ...h, ...patch });
  return (
    <div className="space-y-4">
      <AField label="Main heading" hint="The last word is shown in the gold italic style.">
        <input
          className={aInput}
          value={h.headline}
          onChange={(e) => setHero({ headline: e.target.value })}
        />
      </AField>
      <AField label="Sub-line under the heading">
        <textarea
          rows={3}
          className={aInput}
          value={h.sub}
          onChange={(e) => setHero({ sub: e.target.value })}
        />
      </AField>
      <div className="grid gap-4 sm:grid-cols-2">
        <AField label="Button text (opens WhatsApp)">
          <input
            className={aInput}
            value={h.ctaLabel}
            onChange={(e) => setHero({ ctaLabel: e.target.value })}
          />
        </AField>
        <AField label="Experience badge">
          <input
            className={aInput}
            value={h.yearsLabel}
            onChange={(e) => setHero({ yearsLabel: e.target.value })}
            placeholder="5+ years"
          />
        </AField>
      </div>
      <LinesField
        label="Trust points under the button"
        value={h.trust}
        onChange={(v) => setHero({ trust: v })}
      />
      <AField label="Small rating badge (floats over the websites)">
        <input
          className={aInput}
          value={d.repeatClientsLabel}
          onChange={(e) => set("repeatClientsLabel", e.target.value)}
        />
      </AField>
    </div>
  );
}

function NumbersBody({ d, set }: TabProps) {
  return (
    <>
      <ul className="space-y-3">
        {d.stats.map((st, i) => {
          const patch = (p: Partial<typeof st>) =>
            set(
              "stats",
              d.stats.map((x) => (x.id === st.id ? { ...x, ...p } : x)),
            );
          return (
            <Row
              key={st.id}
              label="Card"
              index={i}
              total={d.stats.length}
              onMove={(dir) => set("stats", move(d.stats, i, dir))}
              onRemove={() =>
                set(
                  "stats",
                  d.stats.filter((x) => x.id !== st.id),
                )
              }
            >
              <div className="grid grid-cols-3 gap-3">
                <AField label="Number">
                  <input
                    type="number"
                    min={0}
                    className={aInput}
                    value={st.value}
                    onChange={(e) => patch({ value: Number(e.target.value) || 0 })}
                  />
                </AField>
                <AField label="To (optional)" hint="For a range like 7–14">
                  <input
                    type="number"
                    min={0}
                    className={aInput}
                    value={st.valueTo ?? ""}
                    onChange={(e) =>
                      patch({
                        valueTo: e.target.value === "" ? undefined : Number(e.target.value),
                      })
                    }
                  />
                </AField>
                <AField label="After number">
                  <input
                    className={aInput}
                    value={st.suffix}
                    placeholder="+"
                    onChange={(e) => patch({ suffix: e.target.value })}
                  />
                </AField>
              </div>
              <AField label="Label">
                <input
                  className={aInput}
                  value={st.label}
                  onChange={(e) => patch({ label: e.target.value })}
                />
              </AField>
            </Row>
          );
        })}
      </ul>
      {d.stats.length < 3 && (
        <button
          className={aBtnGhost + " mt-3"}
          onClick={() =>
            set("stats", [
              ...d.stats,
              { id: `stat-${uid()}`, value: 0, suffix: "+", label: "New stat" },
            ])
          }
        >
          <Plus className="h-4 w-4" /> Add card
        </button>
      )}
      <div className="mt-5 grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2 xl:grid-cols-1">
        <AField label="Client rating (out of 5)">
          <input
            type="number"
            min={1}
            max={5}
            step={0.1}
            className={aInput}
            value={d.rating}
            onChange={(e) => set("rating", Math.min(5, Math.max(1, Number(e.target.value) || 5)))}
          />
        </AField>
      </div>
      <div className="mt-5 border-t border-slate-200 pt-5">
        <LinesField
          label="“Built for” tags (small chips under the cards)"
          value={d.builtFor}
          onChange={(v) => set("builtFor", v)}
          hint="One tag per line. Shown on computer only."
        />
      </div>
    </>
  );
}

function PricingTab({ d, set }: TabProps) {
  const { packages } = useDB();
  const cards = d.pricingCards;
  const patch = (id: string, p: Partial<(typeof cards)[number]>) =>
    set(
      "pricingCards",
      cards.map((c) => (c.id === id ? { ...c, ...p } : c)),
    );
  return (
    <div>
      <p className="mb-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
        Change prices in the Prices box above. Here you change what each card says. These cards show
        on the homepage and the Pricing page.
      </p>
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
        {cards.map((c, i) => {
          const pkg = packages.find((p) => p.id === c.packageId);
          return (
            <li
              key={c.id}
              className={cn(
                "rounded-xl border bg-white p-5 shadow-xs",
                c.visible ? "border-slate-200" : "border-dashed border-slate-300 opacity-70",
              )}
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  Card {i + 1}
                  {c.popular && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                      Most popular
                    </span>
                  )}
                </span>
                <span className="flex flex-wrap gap-1">
                  <OrderButtons
                    onMove={(dir) => set("pricingCards", move(cards, i, dir))}
                    first={i === 0}
                    last={i === cards.length - 1}
                  />
                  <button
                    type="button"
                    className={aBtnGhost + " !px-2.5 !py-1.5"}
                    onClick={() => patch(c.id, { visible: !c.visible })}
                  >
                    {c.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    {c.visible ? "Shown" : "Hidden"}
                  </button>
                  <button
                    type="button"
                    className={aBtnDanger + " !px-2.5 !py-1.5"}
                    onClick={() => {
                      if (window.confirm(`Delete the "${c.label}" card?`))
                        set(
                          "pricingCards",
                          cards.filter((x) => x.id !== c.id),
                        );
                    }}
                    aria-label="Delete card"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </span>
              </div>
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <AField label="Card name">
                    <input
                      className={aInput}
                      value={c.label}
                      onChange={(e) => patch(c.id, { label: e.target.value })}
                    />
                  </AField>
                  <AField
                    label="Price from package"
                    hint={
                      pkg
                        ? `Shows ${pkg.price != null ? formatINR(pkg.price) : "Custom"}`
                        : "Shows “Custom quote”"
                    }
                  >
                    <select
                      className={aInput}
                      value={c.packageId}
                      onChange={(e) => patch(c.id, { packageId: e.target.value })}
                    >
                      <option value="">No price — Custom quote</option>
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.price != null ? formatINR(p.price) : "Custom"})
                        </option>
                      ))}
                    </select>
                  </AField>
                </div>
                <LinesField
                  label="Points on the card"
                  value={c.points}
                  onChange={(v) => patch(c.id, { points: v })}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <AField label="Button text (opens WhatsApp)">
                    <input
                      className={aInput}
                      value={c.buttonLabel}
                      onChange={(e) => patch(c.id, { buttonLabel: e.target.value })}
                    />
                  </AField>
                  <label className="flex items-center gap-2 self-end pb-2.5 text-sm font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={c.popular}
                      onChange={(e) =>
                        set(
                          "pricingCards",
                          cards.map((x) => ({
                            ...x,
                            popular:
                              x.id === c.id
                                ? e.target.checked
                                : e.target.checked
                                  ? false
                                  : x.popular,
                          })),
                        )
                      }
                    />
                    <Star className="h-4 w-4 text-amber-600" /> Mark as “Most popular”
                  </label>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <button
        className={aBtnGhost + " mt-4"}
        onClick={() =>
          set("pricingCards", [
            ...cards,
            {
              id: `card-${uid()}`,
              packageId: "",
              label: "New package",
              points: ["Point one", "Point two"],
              popular: false,
              visible: false,
              buttonLabel: "Enquire on WhatsApp",
            },
          ])
        }
      >
        <Plus className="h-4 w-4" /> Add card
      </button>
    </div>
  );
}

function FaqEditor({
  title,
  items,
  onChange,
  bare,
}: {
  title: string;
  items: SiteFaq[];
  onChange: (v: SiteFaq[]) => void;
  bare?: boolean;
}) {
  const Wrap = bare ? Bare : ACard;
  return (
    <Wrap>
      {!bare && <h2 className="font-display text-xl font-semibold text-slate-900">{title}</h2>}
      <ul className={bare ? "space-y-3" : "mt-5 space-y-3"}>
        {items.map((f, i) => (
          <Row
            key={f.id}
            label="Question"
            index={i}
            total={items.length}
            onMove={(dir) => onChange(move(items, i, dir))}
            onRemove={() => onChange(items.filter((x) => x.id !== f.id))}
          >
            <AField label="Question">
              <input
                className={aInput}
                value={f.q}
                onChange={(e) =>
                  onChange(items.map((x) => (x.id === f.id ? { ...x, q: e.target.value } : x)))
                }
              />
            </AField>
            <AField label="Answer">
              <textarea
                rows={3}
                className={aInput}
                value={f.a}
                onChange={(e) =>
                  onChange(items.map((x) => (x.id === f.id ? { ...x, a: e.target.value } : x)))
                }
              />
            </AField>
          </Row>
        ))}
      </ul>
      <button
        className={aBtnGhost + " mt-3"}
        onClick={() =>
          onChange([...items, { id: `faq-${uid()}`, q: "New question?", a: "Answer." }])
        }
      >
        <Plus className="h-4 w-4" /> Add question
      </button>
    </Wrap>
  );
}

function WhyBody({ d, set }: TabProps) {
  const rows = d.compare;
  return (
    <>
      <p className="mb-2 text-sm font-semibold text-[#1B1712]">Comparison rows</p>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
        {rows.map((r, i) => {
          const patch = (p: Partial<typeof r>) =>
            set(
              "compare",
              rows.map((x) => (x.id === r.id ? { ...x, ...p } : x)),
            );
          return (
            <Row
              key={r.id}
              label="Row"
              index={i}
              total={rows.length}
              onMove={(dir) => set("compare", move(rows, i, dir))}
              onRemove={() =>
                set(
                  "compare",
                  rows.filter((x) => x.id !== r.id),
                )
              }
            >
              <AField label="Topic">
                <input
                  className={aInput}
                  value={r.k}
                  onChange={(e) => patch({ k: e.target.value })}
                />
              </AField>
              <div className="grid gap-3 sm:grid-cols-2">
                <AField label="✅ Scale Flow">
                  <input
                    className={aInput}
                    value={r.us}
                    onChange={(e) => patch({ us: e.target.value })}
                  />
                </AField>
                <AField label="❌ Typical agency">
                  <input
                    className={aInput}
                    value={r.them}
                    onChange={(e) => patch({ them: e.target.value })}
                  />
                </AField>
              </div>
            </Row>
          );
        })}
      </ul>
      <button
        className={aBtnGhost + " mt-3"}
        onClick={() =>
          set("compare", [...rows, { id: `cmp-${uid()}`, k: "New topic", us: "", them: "" }])
        }
      >
        <Plus className="h-4 w-4" /> Add row
      </button>
    </>
  );
}

function ProcessBody({ d, set }: TabProps) {
  const steps = d.process;
  return (
    <>
      <p className="mb-2 text-sm font-semibold text-[#1B1712]">
        Steps <span className="font-normal text-slate-500">(also shown on the About page)</span>
      </p>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
        {steps.map((st, i) => {
          const patch = (p: Partial<typeof st>) =>
            set(
              "process",
              steps.map((x) => (x.id === st.id ? { ...x, ...p } : x)),
            );
          return (
            <Row
              key={st.id}
              label="Step"
              index={i}
              total={steps.length}
              onMove={(dir) => set("process", move(steps, i, dir))}
              onRemove={() =>
                set(
                  "process",
                  steps.filter((x) => x.id !== st.id),
                )
              }
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <AField label="Step name">
                  <input
                    className={aInput}
                    value={st.t}
                    onChange={(e) => patch({ t: e.target.value })}
                  />
                </AField>
                <AField label="When">
                  <input
                    className={aInput}
                    value={st.when}
                    placeholder="Day 1"
                    onChange={(e) => patch({ when: e.target.value })}
                  />
                </AField>
              </div>
              <AField label="Description">
                <textarea
                  rows={2}
                  className={aInput}
                  value={st.d}
                  onChange={(e) => patch({ d: e.target.value })}
                />
              </AField>
              <AField label="What the client gets">
                <input
                  className={aInput}
                  value={st.o}
                  onChange={(e) => patch({ o: e.target.value })}
                />
              </AField>
            </Row>
          );
        })}
      </ul>
      {steps.length < 6 && (
        <button
          className={aBtnGhost + " mt-3"}
          onClick={() =>
            set("process", [
              ...steps,
              { id: `step-${uid()}`, t: "New step", d: "", o: "", when: "" },
            ])
          }
        >
          <Plus className="h-4 w-4" /> Add step
        </button>
      )}
    </>
  );
}

function ContactTab({ d, set }: TabProps) {
  const c = d.contact;
  const patch = (p: Partial<SiteContent["contact"]>) => set("contact", { ...c, ...p });
  return (
    <div className="grid gap-5 ">
      <ACard>
        <h2 className="font-display text-xl font-semibold text-slate-900">Contact & social</h2>
        <div className="mt-5 space-y-4">
          <AField
            label="Phone number for calls"
            hint="Used by every “Call” button. Leave empty to use the WhatsApp number."
          >
            <input
              className={aInput}
              value={c.phone}
              placeholder="+91 98737 21207"
              onChange={(e) => patch({ phone: e.target.value })}
            />
          </AField>
          <AField label="Instagram link">
            <input
              className={aInput}
              value={c.instagram}
              placeholder="https://www.instagram.com/…"
              onChange={(e) => patch({ instagram: e.target.value })}
            />
          </AField>
          <AField
            label="Google Maps link"
            hint="Optional. Leave empty to open Maps with your address."
          >
            <input
              className={aInput}
              value={c.mapsUrl}
              placeholder="https://maps.app.goo.gl/…"
              onChange={(e) => patch({ mapsUrl: e.target.value })}
            />
          </AField>
          <AField label="Working hours (Contact page)">
            <input
              className={aInput}
              value={c.hours}
              onChange={(e) => patch({ hours: e.target.value })}
            />
          </AField>
        </div>
      </ACard>
      <ACard>
        <h2 className="font-display text-xl font-semibold text-slate-900">Also in Settings</h2>
        <p className="mt-2 text-sm text-slate-600">
          Your WhatsApp number, email and office address are set in Settings, and used across the
          whole website.
        </p>
        <Link to="/admin/settings" className={aBtnGhost + " mt-4"}>
          Open Settings
        </Link>
      </ACard>
    </div>
  );
}

/* ---------- new page sections ---------- */

function CardHead({ title, where }: { title: string; where?: string }) {
  return (
    <div className="mb-5">
      <h2 className="font-display text-xl font-semibold text-slate-900">{title}</h2>
      {where && <p className="mt-1 text-sm text-slate-500">{where}</p>}
    </div>
  );
}

function HeadingCard({
  title,
  where,
  value,
  onChange,
}: {
  title: string;
  where: string;
  value: SiteHeading;
  onChange: (v: SiteHeading) => void;
}) {
  return (
    <ACard>
      <CardHead title={title} where={where} />
      <div className="space-y-4">
        <AField label="Heading" hint="The last word is shown in the gold italic style.">
          <input
            className={aInput}
            value={value.title}
            onChange={(e) => onChange({ ...value, title: e.target.value })}
          />
        </AField>
        <AField label="Line under the heading">
          <textarea
            rows={2}
            className={aInput}
            value={value.sub}
            onChange={(e) => onChange({ ...value, sub: e.target.value })}
          />
        </AField>
      </div>
    </ACard>
  );
}

function IndustriesBody({ d, set }: TabProps) {
  const { categories } = useDB();
  const list = d.industries;
  return (
    <>
      <p className="mb-2 text-sm font-semibold text-[#1B1712]">Industry cards</p>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
        {list.map((ind, i) => {
          const patch = (p: Partial<typeof ind>) =>
            set(
              "industries",
              list.map((x) => (x.id === ind.id ? { ...x, ...p } : x)),
            );
          return (
            <Row
              key={ind.id}
              label="Card"
              index={i}
              total={list.length}
              onMove={(dir) => set("industries", move(list, i, dir))}
              onRemove={() =>
                set(
                  "industries",
                  list.filter((x) => x.id !== ind.id),
                )
              }
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <AField label="Name">
                  <input
                    className={aInput}
                    value={ind.name}
                    onChange={(e) => patch({ name: e.target.value })}
                  />
                </AField>
                <AField label="Opens category">
                  <select
                    className={aInput}
                    value={ind.categorySlug}
                    onChange={(e) => patch({ categorySlug: e.target.value })}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </AField>
              </div>
              <AField label="Short line">
                <input
                  className={aInput}
                  value={ind.line}
                  onChange={(e) => patch({ line: e.target.value })}
                />
              </AField>
            </Row>
          );
        })}
      </ul>
      <button
        className={aBtnGhost + " mt-3"}
        onClick={() =>
          set("industries", [
            ...list,
            {
              id: `ind-${uid()}`,
              name: "New industry",
              line: "",
              categorySlug: categories[0]?.slug ?? "",
            },
          ])
        }
      >
        <Plus className="h-4 w-4" /> Add card
      </button>
      <p className="mt-2 text-xs text-slate-500">
        A card only shows when that category has at least one live project with a screenshot.
      </p>
    </>
  );
}

type Prices = { packages: Record<string, number | null>; admin: number | null };

function PricesCard({
  prices,
  setPrices,
  d,
  set,
}: TabProps & { prices: Prices; setPrices: (p: Prices) => void }) {
  const { packages } = useDB();
  const used = new Set(d.pricingCards.map((c) => c.packageId).filter(Boolean));
  const shown = packages.filter((p) => used.has(p.id));
  const pp = d.pricingPage;
  const num = (v: string) => (v === "" ? null : Math.max(0, Math.round(Number(v) || 0)));
  return (
    <ACard className="border-amber-200 bg-amber-50/40">
      <CardHead
        title="Prices"
        where="Starting prices on the pricing cards, plus add-on prices. Changes show on the homepage, Pricing page and Terms."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <AField
            key={p.id}
            label={`${d.pricingCards.find((c) => c.packageId === p.id)?.label ?? p.name} (₹)`}
          >
            <input
              type="number"
              min={0}
              step={500}
              className={aInput}
              value={prices.packages[p.id] ?? ""}
              placeholder="Custom"
              onChange={(e) =>
                setPrices({
                  ...prices,
                  packages: { ...prices.packages, [p.id]: num(e.target.value) },
                })
              }
            />
          </AField>
        ))}
        <AField label="Admin panel add-on (₹)">
          <input
            type="number"
            min={0}
            step={500}
            className={aInput}
            value={prices.admin ?? ""}
            onChange={(e) => setPrices({ ...prices, admin: num(e.target.value) })}
          />
        </AField>
        <AField label="Per integration (₹)">
          <input
            type="number"
            min={0}
            step={500}
            className={aInput}
            value={pp.integrationPrice}
            onChange={(e) =>
              set("pricingPage", { ...pp, integrationPrice: num(e.target.value) ?? 0 })
            }
          />
        </AField>
        <AField label="GST (%)">
          <input
            type="number"
            min={0}
            max={100}
            className={aInput}
            value={pp.gstPercent}
            onChange={(e) => set("pricingPage", { ...pp, gstPercent: num(e.target.value) ?? 0 })}
          />
        </AField>
      </div>
      <p className="mt-3 text-xs text-slate-600">
        Tip: if you change a price, also update the FAQ and Terms text that mention it.
      </p>
    </ACard>
  );
}

function PricingPageCard({ d, set }: TabProps) {
  const pp = d.pricingPage;
  const patch = (p: Partial<typeof pp>) => set("pricingPage", { ...pp, ...p });
  const inc = pp.included;
  return (
    <ACard>
      <CardHead
        title="Pricing page text"
        where="joinscaleflow.in/pricing — heading, “Included in every package” and the last box."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
        <AField label="Page heading">
          <input
            className={aInput}
            value={pp.title}
            onChange={(e) => patch({ title: e.target.value })}
          />
        </AField>
        <AField label="Line under the heading">
          <textarea
            rows={2}
            className={aInput}
            value={pp.sub}
            onChange={(e) => patch({ sub: e.target.value })}
          />
        </AField>
      </div>
      <p className="mb-3 mt-6 text-sm font-semibold text-slate-800">Included in every package</p>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
        {inc.map((it, i) => (
          <Row
            key={it.id}
            label="Item"
            index={i}
            total={inc.length}
            onMove={(dir) => patch({ included: move(inc, i, dir) })}
            onRemove={() => patch({ included: inc.filter((x) => x.id !== it.id) })}
          >
            <input
              className={aInput}
              value={it.t}
              aria-label="Title"
              onChange={(e) =>
                patch({
                  included: inc.map((x) => (x.id === it.id ? { ...x, t: e.target.value } : x)),
                })
              }
            />
            <input
              className={aInput}
              value={it.d}
              aria-label="Description"
              placeholder="Short description"
              onChange={(e) =>
                patch({
                  included: inc.map((x) => (x.id === it.id ? { ...x, d: e.target.value } : x)),
                })
              }
            />
          </Row>
        ))}
      </ul>
      <button
        className={aBtnGhost + " mt-3"}
        onClick={() => patch({ included: [...inc, { id: `inc-${uid()}`, t: "New item", d: "" }] })}
      >
        <Plus className="h-4 w-4" /> Add item
      </button>
      <div className="mt-6 grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2 xl:grid-cols-1">
        <AField label="Last box — heading">
          <input
            className={aInput}
            value={pp.ctaTitle}
            onChange={(e) => patch({ ctaTitle: e.target.value })}
          />
        </AField>
        <AField label="Last box — text">
          <textarea
            rows={2}
            className={aInput}
            value={pp.ctaSub}
            onChange={(e) => patch({ ctaSub: e.target.value })}
          />
        </AField>
      </div>
    </ACard>
  );
}

function AboutTab({ d, set }: TabProps) {
  const ab = d.about;
  const patch = (p: Partial<typeof ab>) => set("about", { ...ab, ...p });
  return (
    <div className="space-y-5">
      <ACard>
        <CardHead
          title="About page"
          where="joinscaleflow.in/about — heading, story and the 4 number boxes."
        />
        <div className="space-y-4">
          <AField label="Heading">
            <input
              className={aInput}
              value={ab.title}
              onChange={(e) => patch({ title: e.target.value })}
            />
          </AField>
          <AField label="Your story">
            <textarea
              rows={6}
              className={aInput}
              value={ab.story}
              onChange={(e) => patch({ story: e.target.value })}
            />
          </AField>
        </div>
        <p className="mb-3 mt-6 text-sm font-semibold text-slate-800">Number boxes</p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {ab.stats.map((st, i) => (
            <Row
              key={st.id}
              label="Box"
              index={i}
              total={ab.stats.length}
              onMove={(dir) => patch({ stats: move(ab.stats, i, dir) })}
              onRemove={() => patch({ stats: ab.stats.filter((x) => x.id !== st.id) })}
            >
              <div className="grid grid-cols-[1fr_2fr] gap-3">
                <input
                  className={aInput}
                  value={st.value}
                  aria-label="Number"
                  placeholder="250+"
                  onChange={(e) =>
                    patch({
                      stats: ab.stats.map((x) =>
                        x.id === st.id ? { ...x, value: e.target.value } : x,
                      ),
                    })
                  }
                />
                <input
                  className={aInput}
                  value={st.label}
                  aria-label="Label"
                  onChange={(e) =>
                    patch({
                      stats: ab.stats.map((x) =>
                        x.id === st.id ? { ...x, label: e.target.value } : x,
                      ),
                    })
                  }
                />
              </div>
            </Row>
          ))}
        </ul>
        {ab.stats.length < 4 && (
          <button
            className={aBtnGhost + " mt-3"}
            onClick={() =>
              patch({ stats: [...ab.stats, { id: `ab-${uid()}`, value: "", label: "" }] })
            }
          >
            <Plus className="h-4 w-4" /> Add box
          </button>
        )}
      </ACard>
      <p className="text-sm text-slate-500">
        The “How we work” steps on the About page are the same as on the homepage — edit them in the
        Homepage tab.
      </p>
    </div>
  );
}

function FooterCard({ d, set }: TabProps) {
  const f = d.footer;
  const patch = (p: Partial<typeof f>) => set("footer", { ...f, ...p });
  return (
    <ACard>
      <CardHead
        title="Footer"
        where="The big box at the bottom of every page, and the short text under your logo."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <AField label="Small line above heading">
          <input
            className={aInput}
            value={f.eyebrow}
            onChange={(e) => patch({ eyebrow: e.target.value })}
          />
        </AField>
        <AField label="Heading">
          <input
            className={aInput}
            value={f.title}
            onChange={(e) => patch({ title: e.target.value })}
          />
        </AField>
        <AField label="Gold italic words">
          <input
            className={aInput}
            value={f.accent}
            onChange={(e) => patch({ accent: e.target.value })}
          />
        </AField>
      </div>
      <AField label="Text under the logo" className="mt-4">
        <textarea
          rows={2}
          className={aInput}
          value={f.about}
          onChange={(e) => patch({ about: e.target.value })}
        />
      </AField>
    </ACard>
  );
}

function TermsTab({ d, set }: TabProps) {
  const list = d.terms;
  return (
    <ACard>
      <CardHead
        title="Terms & Conditions"
        where="joinscaleflow.in/terms — points are numbered automatically."
      />
      <ul className="space-y-3">
        {list.map((t, i) => (
          <Row
            key={t.id}
            label="Point"
            index={i}
            total={list.length}
            onMove={(dir) => set("terms", move(list, i, dir))}
            onRemove={() =>
              set(
                "terms",
                list.filter((x) => x.id !== t.id),
              )
            }
          >
            <input
              className={aInput}
              value={t.h}
              aria-label="Heading"
              onChange={(e) =>
                set(
                  "terms",
                  list.map((x) => (x.id === t.id ? { ...x, h: e.target.value } : x)),
                )
              }
            />
            <textarea
              rows={2}
              className={aInput}
              value={t.p}
              aria-label="Text"
              onChange={(e) =>
                set(
                  "terms",
                  list.map((x) => (x.id === t.id ? { ...x, p: e.target.value } : x)),
                )
              }
            />
          </Row>
        ))}
      </ul>
      <button
        className={aBtnGhost + " mt-3"}
        onClick={() => set("terms", [...list, { id: `t-${uid()}`, h: "New point", p: "" }])}
      >
        <Plus className="h-4 w-4" /> Add point
      </button>
    </ACard>
  );
}

/* ---------- Hero slideshow websites ---------- */

function HeroSlidesBody({ d, set }: TabProps) {
  const { projects, categories } = useDB();
  /** null = picker closed, "add" = adding a new one, number = replacing that slot. */
  const [picking, setPicking] = useState<null | "add" | number>(null);
  const [q, setQ] = useState("");
  const slides = d.heroSlides;
  const manual = slides.length > 0;
  const live = projects
    .filter((p) => p.published && p.coverImage)
    .sort((a, b) => a.order - b.order);
  const byId = (id: string) => projects.find((p) => p.id === id);
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? "";
  const auto = autoHeroSlides(projects, categories);
  const shown = manual ? slides : auto;
  const setSlides = (v: typeof slides) => set("heroSlides", v.slice(0, HERO_MAX));
  const replacing = typeof picking === "number" ? slides[picking] : undefined;
  const openPicker = (v: "add" | number) => {
    setQ("");
    setPicking((cur) => (cur === v ? null : v));
    window.setTimeout(
      () =>
        document
          .getElementById("hero-picker")
          ?.scrollIntoView({ behavior: "smooth", block: "nearest" }),
      50,
    );
  };
  const choose = (projectId: string) => {
    if (typeof picking === "number") {
      setSlides(slides.map((x, j) => (j === picking ? { projectId, label: "" } : x)));
    } else {
      setSlides([...slides, { projectId, label: "" }]);
    }
    setPicking(null);
  };
  const options = live.filter(
    (p) =>
      !slides.some((s) => s.projectId === p.id) &&
      (!q || `${p.title} ${catName(p.categoryId)}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <>
      {/* mode */}
      <div className="grid gap-2 sm:grid-cols-2">
        {[
          { on: !manual, t: "Automatic", d: "One website for each industry, picked for you." },
          { on: manual, t: "I'll choose", d: "Pick the websites, their order and button names." },
        ].map((m, i) => (
          <button
            key={m.t}
            type="button"
            onClick={() => {
              if (i === 0) {
                if (
                  manual &&
                  !window.confirm("Go back to automatic? Your chosen list will be cleared.")
                )
                  return;
                setSlides([]);
                setPicking(null);
              } else if (!manual) {
                setSlides(auto.slice(0, HERO_MAX));
              }
            }}
            className={cn(
              "rounded-2xl border-2 p-4 text-left transition-colors",
              m.on ? "border-[#A0702F] bg-[#FBF5EA]" : "border-[#ECE6DC] hover:border-[#D9C9AF]",
            )}
          >
            <span className="flex items-center gap-2 text-[15px] font-semibold text-[#1B1712]">
              <span
                className={cn(
                  "flex h-4 w-4 items-center justify-center rounded-full border-2",
                  m.on ? "border-[#A0702F]" : "border-[#C9BCA8]",
                )}
              >
                {m.on && <span className="h-2 w-2 rounded-full bg-[#A0702F]" />}
              </span>
              {m.t}
            </span>
            <span className="mt-1 block text-sm text-[#7A7064]">{m.d}</span>
          </button>
        ))}
      </div>

      {/* random */}
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-[#D9C9AF] bg-[#FBF8F3] p-3">
        <button
          type="button"
          className={aBtn}
          onClick={() => {
            setPicking(null);
            setSlides(randomHeroSlides(projects, categories));
          }}
        >
          <Shuffle className="h-4 w-4" /> Pick random websites
        </button>
        <p className="min-w-[12rem] flex-1 text-xs leading-relaxed text-[#7A7064]">
          Every click picks a new random set (one per industry). Press again until you like it.
        </p>
      </div>

      {/* list */}
      <p className="mb-2 mt-5 text-sm font-semibold text-[#1B1712]">
        {manual ? `Your websites (${slides.length} of ${HERO_MAX})` : "Showing now"}
      </p>
      <ol className="space-y-2">
        {shown.map((s, i) => {
          const p = byId(s.projectId);
          if (!p) return null;
          return (
            <li
              key={s.projectId}
              className={cn(
                "flex flex-wrap items-center gap-3 rounded-2xl border bg-white p-2.5 sm:flex-nowrap",
                picking === i ? "border-[#A0702F] ring-2 ring-[#A0702F]/20" : "border-[#ECE6DC]",
              )}
            >
              <span className="w-5 shrink-0 text-center text-xs font-bold text-[#9A8F80]">
                {i + 1}
              </span>
              {manual ? (
                <button
                  type="button"
                  onClick={() => openPicker(i)}
                  className="group relative shrink-0 overflow-hidden rounded-lg"
                  aria-label={`Change ${p.title} to another website`}
                  title="Change to another website"
                >
                  <img
                    src={p.coverImage}
                    alt=""
                    className="h-12 w-20 object-cover object-top"
                    loading="lazy"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-[11px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                    Change
                  </span>
                </button>
              ) : (
                <img
                  src={p.coverImage}
                  alt=""
                  className="h-12 w-20 shrink-0 rounded-lg object-cover object-top"
                  loading="lazy"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#1B1712]">{p.title}</p>
                {manual ? (
                  <input
                    className={aInput + " mt-1 !py-1.5 !text-sm"}
                    value={s.label}
                    maxLength={HERO_LABEL_MAX}
                    placeholder={catName(p.categoryId) || "Button name"}
                    aria-label={`Button name for ${p.title}`}
                    onChange={(e) =>
                      setSlides(
                        slides.map((x) =>
                          x.projectId === s.projectId ? { ...x, label: e.target.value } : x,
                        ),
                      )
                    }
                  />
                ) : (
                  <p className="truncate text-xs text-[#7A7064]">
                    Button: {s.label || catName(p.categoryId)}
                  </p>
                )}
              </div>
              {manual && (
                <span className="ml-auto flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => openPicker(i)}
                    className={cn(
                      aBtnGhost,
                      "!px-2.5 !py-1.5 !text-xs",
                      picking === i && "!border-[#A0702F] !bg-[#FBF5EA]",
                    )}
                  >
                    <Replace className="h-3.5 w-3.5" /> Change
                  </button>
                  <OrderButtons
                    onMove={(dir) => setSlides(move(slides, i, dir))}
                    first={i === 0}
                    last={i === slides.length - 1}
                  />
                  <button
                    type="button"
                    disabled={slides.length <= 1}
                    onClick={() => setSlides(slides.filter((x) => x.projectId !== s.projectId))}
                    className={aBtnDanger + " !px-2.5 !py-1.5"}
                    aria-label={`Remove ${p.title}`}
                    title={slides.length <= 1 ? "Keep at least one website" : "Remove"}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ol>

      {manual && (
        <>
          {slides.length < HERO_MAX ? (
            <button type="button" className={aBtnGhost + " mt-3"} onClick={() => openPicker("add")}>
              <Plus className="h-4 w-4" /> {picking === "add" ? "Close" : "Add a website"}
            </button>
          ) : (
            <p className="mt-3 text-sm text-[#7A7064]">
              All {HERO_MAX} places are full. Press <b>Change</b> on a website to swap it.
            </p>
          )}
          {picking !== null && (
            <div
              id="hero-picker"
              className="mt-3 scroll-mt-28 rounded-2xl border-2 border-[#A0702F] bg-[#FBF8F3] p-3"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#1B1712]">
                  {replacing
                    ? `Pick a website to show instead of “${byId(replacing.projectId)?.title ?? ""}”`
                    : "Pick a website to add"}
                </p>
                <button
                  type="button"
                  className={aBtnGhost + " !px-2.5 !py-1 !text-xs"}
                  onClick={() => setPicking(null)}
                >
                  Cancel
                </button>
              </div>
              <input
                className={aInput}
                placeholder="Search your projects…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search projects"
              />
              <ul className="mt-3 grid max-h-80 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
                {options.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => choose(p.id)}
                      className="group w-full overflow-hidden rounded-xl border border-[#ECE6DC] bg-white text-left transition hover:border-[#A0702F]"
                    >
                      <img
                        src={p.coverImage}
                        alt=""
                        className="aspect-[16/10] w-full object-cover object-top"
                        loading="lazy"
                      />
                      <span className="block truncate px-2 pt-1.5 text-xs font-semibold text-[#1B1712]">
                        {p.title}
                      </span>
                      <span className="block truncate px-2 pb-1.5 text-[11px] text-[#9A8F80]">
                        {catName(p.categoryId)}
                      </span>
                    </button>
                  </li>
                ))}
                {options.length === 0 && (
                  <li className="col-span-full py-6 text-center text-sm text-[#7A7064]">
                    {q
                      ? "No website matches that search."
                      : "Every website is already in the list."}
                  </li>
                )}
              </ul>
            </div>
          )}
        </>
      )}
      <p className="mt-4 text-xs leading-relaxed text-[#9A8F80]">
        Only live projects with a screenshot can be shown. Button names: up to {HERO_LABEL_MAX}{" "}
        letters; leave empty to use the category name.
      </p>
    </>
  );
}
