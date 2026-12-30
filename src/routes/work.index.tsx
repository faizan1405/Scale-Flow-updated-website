import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Loader2, Search, X } from "lucide-react";
import { byOrder, useDB } from "@/data/store";
import { inCategory, kindLabel, matchesQuery } from "@/data/portfolio-utils";
import { ProjectCardSkeleton } from "@/components/site/ProjectCardSkeleton";
import { SiteMock } from "@/components/site/SiteMock";
import { Words } from "@/components/site/Words";
import { prefersReducedMotion, useGsapEffect, useReveal } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { getBreadcrumbSchema } from "@/lib/seo-schema";

export const Route = createFileRoute("/work/")({
  validateSearch: (search: Record<string, unknown>): { category?: string; q?: string } => {
    const out: { category?: string; q?: string } = {};
    if (typeof search["category"] === "string") out.category = search["category"];
    if (typeof search["q"] === "string") out.q = search["q"];
    return out;
  },
  head: () => ({
    meta: [
      { title: "Website Design Portfolio & Client Case Studies | Scale Flow India" },
      {
        name: "description",
        content:
          "Explore our portfolio of high-performance websites, 3D interactive experiences, and e-commerce stores crafted for Indian startups, brands, and businesses.",
      },
      {
        name: "keywords",
        content:
          "website design portfolio india, startup website examples, web development agency case studies, ecommerce websites india, 3d website development portfolio",
      },
      {
        property: "og:title",
        content: "Website Design Portfolio & Case Studies | Scale Flow India",
      },
      {
        property: "og:description",
        content:
          "Browse live websites, e-commerce stores, and 3D experiences built by Scale Flow for Indian startups and businesses.",
      },
      { property: "og:url", content: "https://www.joinscaleflow.in/work" },
      { property: "og:type", content: "website" },
      {
        property: "og:image",
        content: "https://www.joinscaleflow.in/brand/scaleflow-social-card.png",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Website Design Portfolio | Scale Flow India" },
      {
        name: "twitter:description",
        content: "Live websites, e-commerce stores & 3D digital experiences by Scale Flow.",
      },
      {
        name: "twitter:image",
        content: "https://www.joinscaleflow.in/brand/scaleflow-social-card.png",
      },
    ],
    links: [{ rel: "canonical", href: "https://www.joinscaleflow.in/work" }],
  }),
  component: Work,
});

// Grid rhythm: balanced asymmetric pairs without stranding rows or oversized vertical gaps.
const SPANS = [
  "md:col-span-7",
  "md:col-span-5 md:mt-8",
  "md:col-span-5",
  "md:col-span-7 md:mt-8",
  "md:col-span-6",
  "md:col-span-6 md:mt-8",
];

function Work() {
  const { category, q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const db = useDB();
  const cats = useMemo(() => db.categories.filter((c) => c.enabled).sort(byOrder), [db.categories]);
  const active = cats.find((c) => c.slug === category);
  const list = useMemo(
    () =>
      db.projects
        .filter((p) => p.published)
        .filter((p) => !active || inCategory(p, active.id))
        .filter((p) => matchesQuery(p, q))
        .sort(byOrder),
    [db.projects, active, q],
  );
  const PAGE = 12;
  const [limit, setLimit] = useState(PAGE);
  const [loadingMore, setLoadingMore] = useState(false);
  const prevLimitRef = useRef(0);
  const loadTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (loadTimerRef.current !== null) {
      window.clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }
    setLoadingMore(false);
    prevLimitRef.current = 0;
    setLimit(PAGE);
  }, [category, q]);

  useEffect(
    () => () => {
      if (loadTimerRef.current !== null) {
        window.clearTimeout(loadTimerRef.current);
      }
    },
    [],
  );

  const visible = list.slice(0, limit);
  const remaining = Math.max(0, list.length - visible.length);
  const skeletonCount = loadingMore ? Math.min(PAGE, remaining) : 0;
  const head = useReveal<HTMLDivElement>();
  const grid = useRef<HTMLDivElement>(null);

  const handleLoadMore = () => {
    if (loadingMore || remaining <= 0) return;
    setLoadingMore(true);

    // Pre-warm cover images for the incoming batch while skeletons display
    const nextBatch = list.slice(limit, limit + PAGE);
    if (typeof window !== "undefined") {
      for (const project of nextBatch) {
        if (project.coverImage) {
          const img = new window.Image();
          img.src = project.coverImage;
        }
      }
    }

    const delay = prefersReducedMotion() ? 0 : 650;
    loadTimerRef.current = window.setTimeout(() => {
      loadTimerRef.current = null;
      prevLimitRef.current = limit;
      setLimit((n) => n + PAGE);
      setLoadingMore(false);
    }, delay);
  };

  const firstWork = useRef(true);
  useGsapEffect(
    ({ gsap }) => {
      if (firstWork.current) return void (firstWork.current = false);
      if (!grid.current) return;
      const allItems = Array.from(grid.current.querySelectorAll("[data-item]"));
      const startIndex =
        prevLimitRef.current > 0 && allItems.length > prevLimitRef.current
          ? prevLimitRef.current
          : 0;
      const targets = startIndex > 0 ? allItems.slice(startIndex) : allItems;
      if (targets.length === 0) return;
      gsap.fromTo(
        targets,
        { y: startIndex > 0 ? 16 : 50, opacity: startIndex > 0 ? 0.35 : 0 },
        {
          y: 0,
          opacity: 1,
          duration: startIndex > 0 ? 0.45 : 0.9,
          ease: startIndex > 0 ? "power2.out" : "expo.out",
          stagger: startIndex > 0 ? 0.035 : 0.07,
        },
      );
    },
    [category, q, list.length, limit],
  );

  const setSearch = (next: { category?: string | undefined; q?: string | undefined }) =>
    navigate({
      search: (s) => {
        const merged: { category?: string; q?: string } = { ...s };
        if ("category" in next) {
          if (next.category === undefined) delete merged.category;
          else merged.category = next.category;
        }
        if ("q" in next) {
          if (next.q === undefined) delete merged.q;
          else merged.q = next.q;
        }
        return merged;
      },
      replace: true,
      resetScroll: false,
    });

  const breadcrumb = [
    { name: "Home", path: "/" },
    { name: "Portfolio", path: "/work" },
  ];

  return (
    <main id="main" className="stage-graphite px-6 pb-16 pt-28 md:px-12 md:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getBreadcrumbSchema(breadcrumb)) }}
      />
      <div ref={head} className="mx-auto max-w-7xl">
        <p data-reveal className="label-mono mb-6 text-grey">
          Portfolio — {list.length} {list.length === 1 ? "project" : "projects"}
        </p>
        <Words
          as="h1"
          text="Selected Work."
          italicLast
          className="font-display block text-[clamp(3.5rem,12vw,11rem)] leading-[0.88]"
        />
        <p data-reveal className="mt-6 max-w-lg text-lg text-ivory/75">
          A collection of digital experiences crafted with creativity, precision and purpose.
        </p>

        <div className="sticky top-20 z-30 -mx-6 mt-10 border-y border-ivory/10 bg-navy/90 px-6 py-3 shadow-deep backdrop-blur-md md:top-24 md:mx-0 md:rounded-full md:border md:px-3 md:py-2">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div
              role="tablist"
              aria-label="Filter by category"
              className="-mx-1 flex min-w-0 flex-1 gap-1 overflow-x-auto px-1 [scrollbar-width:none]"
            >
              {[
                { id: "all", name: "All Projects", slug: undefined as string | undefined },
                ...cats,
              ].map((c) => {
                const on = (c.slug ?? undefined) === (active?.slug ?? undefined);
                return (
                  <button
                    key={c.id}
                    id={`tab-cat-${c.id}`}
                    role="tab"
                    aria-selected={on}
                    aria-controls="work-projects-grid"
                    onClick={() => setSearch({ category: c.slug })}
                    className={cn(
                      "inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs sm:text-sm transition-colors duration-300",
                      on ? "bg-ivory text-midnight" : "text-ivory/65 hover:text-ivory",
                    )}
                  >
                    {c.name}
                    {c.slug === "live" && (
                      <span className="relative flex h-2 w-2" aria-hidden="true">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <label className="relative flex items-center">
              <span className="sr-only">Search projects</span>
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-grey" />
              <input
                value={q}
                onChange={(e) => setSearch({ q: e.target.value || undefined })}
                placeholder="Search projects"
                className="w-full rounded-full border border-ivory/15 bg-transparent py-2 pl-9 pr-9 text-sm placeholder:text-grey focus:border-gold focus:outline-none md:w-56"
              />
              {q && (
                <button
                  onClick={() => setSearch({ q: undefined })}
                  className="absolute right-3 text-grey hover:text-ivory"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
          </div>
        </div>

        {list.length === 0 ? (
          <div className="mt-14 flex flex-col items-center rounded-xl border border-dashed border-ivory/15 px-6 py-16 text-center">
            <p className="font-display text-5xl">Nothing here — yet.</p>
            <p className="mt-4 max-w-sm text-ivory/60">
              No projects match {active ? `“${active.name}”` : "this view"}
              {q ? ` and “${q}”` : ""}. Try another filter.
            </p>
            <button
              onClick={() => navigate({ search: {}, replace: true })}
              className="mt-8 rounded-full bg-ivory px-6 py-3 text-sm font-semibold text-midnight hover:bg-gold"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div
            ref={grid}
            id="work-projects-grid"
            aria-busy={loadingMore}
            className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-12"
          >
            {visible.map((p, i) => {
              const cat = db.categories.find((c) => c.id === p.categoryId);
              const kind = kindLabel(p);
              return (
                <article
                  key={p.id}
                  data-item
                  onClick={(e) => {
                    const target = e.target as HTMLElement;
                    if (target.closest("a, button")) return;
                    navigate({ to: "/work/$slug", params: { slug: p.slug } });
                  }}
                  className={cn("group block cursor-pointer select-none", SPANS[i % SPANS.length])}
                >
                  <div className="relative">
                    <div
                      aria-hidden
                      className="absolute -inset-4 -z-0 rounded-[24px] opacity-0 blur-[50px] transition-opacity duration-700 group-hover:opacity-40"
                      style={{ background: p.ambient ?? p.palette.accent }}
                    />
                    <div className="relative rounded-xl ring-1 ring-ivory/10 shadow-deep">
                      <TiltFrame>
                        <SiteMock project={p} />
                      </TiltFrame>
                    </div>
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div>
                      <p className="label-mono text-gold">
                        {String(i + 1).padStart(2, "0")} — {cat?.name}
                        {kind && <span className="text-grey"> · {kind}</span>}
                      </p>
                      <h2 className="font-display mt-2 text-3xl md:text-4xl">
                        <Link
                          to="/work/$slug"
                          params={{ slug: p.slug }}
                          className="transition-colors hover:text-gold focus:outline-none focus-visible:underline"
                        >
                          {p.title}
                        </Link>
                      </h2>
                      <p className="mt-1 text-sm text-ivory/70">{p.summary}</p>
                    </div>
                    {p.liveUrl ? (
                      <a
                        href={p.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                        aria-label={`Open live website for ${p.title} in a new tab`}
                        title={`Visit live website: ${p.liveUrl}`}
                        className="relative z-10 mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ivory/20 transition-all duration-500 hover:scale-110 hover:border-gold hover:bg-gold hover:text-midnight group-hover:rotate-45 group-hover:border-gold group-hover:bg-gold group-hover:text-midnight focus:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    ) : (
                      <span className="mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ivory/20 transition-all duration-500 group-hover:rotate-45 group-hover:border-gold group-hover:bg-gold group-hover:text-midnight">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
            {skeletonCount > 0 &&
              Array.from({ length: skeletonCount }).map((_, idx) => (
                <ProjectCardSkeleton
                  key={`skeleton-${visible.length + idx}`}
                  className={SPANS[(visible.length + idx) % SPANS.length]}
                />
              ))}
          </div>
        )}
        {list.length > limit && (
          <div className="mt-14 flex flex-col items-center gap-3">
            <p className="label-mono text-grey" aria-live="polite">
              {loadingMore
                ? `Loading ${skeletonCount} more ${skeletonCount === 1 ? "project" : "projects"}...`
                : `Showing ${visible.length} of ${list.length}`}
            </p>
            <button
              onClick={handleLoadMore}
              disabled={loadingMore}
              aria-busy={loadingMore}
              className="inline-flex items-center gap-2.5 rounded-full border border-ivory/20 px-8 py-3 text-sm transition-colors hover:border-gold hover:text-gold disabled:cursor-wait disabled:border-gold/40 disabled:text-gold/80"
            >
              {loadingMore && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {loadingMore ? "Loading projects..." : "Show more projects"}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

function TiltFrame({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current || prefersReducedMotion()) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `rotateY(${x * 6}deg) rotateX(${-y * 6}deg) scale(1.01)`;
  };
  return (
    <div
      style={{ perspective: "1200px" }}
      onPointerMove={move}
      onPointerLeave={() => ref.current && (ref.current.style.transform = "")}
    >
      <div
        ref={ref}
        className="overflow-hidden rounded-lg shadow-deep transition-transform duration-500 ease-out"
      >
        {children}
      </div>
    </div>
  );
}
