import { createFileRoute, Link } from "@tanstack/react-router";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Loader2, Search, Sparkles, X } from "lucide-react";
import { byOrder, useDB } from "@/data/store";
import { inCategory, kindLabel, matchesQuery } from "@/data/portfolio-utils";
import { ProjectCardSkeleton } from "@/components/site/ProjectCardSkeleton";
import { SiteMock } from "@/components/site/SiteMock";
import { Words } from "@/components/site/Words";
import { WhatsAppIcon, WhatsAppLink } from "@/components/site/WhatsApp";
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

function Work() {
  const { category, q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const db = useDB();
  const published = useMemo(() => db.projects.filter((p) => p.published), [db.projects]);
  const cats = useMemo(
    () =>
      db.categories
        .filter((c) => c.enabled)
        .sort(byOrder)
        .map((c) => ({ ...c, count: published.filter((p) => inCategory(p, c.id)).length }))
        .filter((c) => c.count > 0),
    [db.categories, published],
  );
  const active = cats.find((c) => c.slug === category);
  const list = useMemo(
    () =>
      published
        .filter((p) => !active || inCategory(p, active.id))
        .filter((p) => matchesQuery(p, q))
        .sort(byOrder),
    [published, active, q],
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
      if (loadTimerRef.current !== null) window.clearTimeout(loadTimerRef.current);
    },
    [],
  );

  // Featured spotlight only on the unfiltered view
  const showFeatured = !active && !q && list.length > 3;
  const featured = showFeatured ? list[0] : undefined;
  const rest = showFeatured ? list.slice(1) : list;
  const visible = rest.slice(0, limit);
  const remaining = Math.max(0, rest.length - visible.length);
  const skeletonCount = loadingMore ? Math.min(PAGE, remaining) : 0;
  const head = useReveal<HTMLDivElement>();
  const grid = useRef<HTMLDivElement>(null);

  const handleLoadMore = () => {
    if (loadingMore || remaining <= 0) return;
    setLoadingMore(true);
    for (const project of rest.slice(limit, limit + PAGE)) {
      if (project.coverImage) {
        const img = new window.Image();
        img.src = project.coverImage;
      }
    }
    const delay = prefersReducedMotion() ? 0 : 450;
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
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: "power2.out", stagger: 0.035 },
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
  const catName = (id: string) => db.categories.find((c) => c.id === id)?.name;

  return (
    <main id="main" className="px-5 pb-12 pt-28 sm:px-8 md:px-12 md:pb-16 md:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getBreadcrumbSchema(breadcrumb)) }}
      />
      <div ref={head} className="mx-auto max-w-7xl">
        {/* header */}
        <header className="grid gap-5 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-white/70 py-1 pl-1 pr-3 text-sm font-semibold text-gold">
              <span className="rounded-full bg-gold px-2 py-0.5 text-xs text-white">
                {published.length}
              </span>
              Live projects
            </span>
            <Words
              as="h1"
              text="Real websites. Real businesses."
              italicLast
              className="font-display mt-4 block t-display"
            />
          </div>
          <div className="md:col-span-5">
            <p className="text-base text-ivory/65 md:text-lg">
              Every project here is a real client website we designed and built. Tap any one to see
              the full case study.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="chip">250+ websites delivered</span>
              <span className="chip">{cats.length} industries</span>
              <span className="chip">Live in 7–14 days</span>
            </div>
          </div>
        </header>

        {/* filter bar */}
        <div className="sticky top-[4.6rem] z-30 -mx-5 mt-7 bg-[color-mix(in_oklab,var(--midnight)_88%,transparent)] px-5 py-2.5 backdrop-blur-md md:top-24 md:mx-0 md:mt-10 md:rounded-2xl md:border md:border-ivory/10 md:bg-white/80 md:p-2 md:shadow-[var(--shadow-soft)]">
          <div className="flex items-center gap-2">
            <div
              role="tablist"
              aria-label="Filter by category"
              className="-mx-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {[
                {
                  id: "all",
                  name: "All",
                  slug: undefined as string | undefined,
                  count: published.length,
                },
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
                      "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-colors duration-200",
                      on
                        ? "border-ivory bg-ivory text-white"
                        : "border-ivory/10 bg-white text-ivory/70 hover:border-ivory/30 hover:text-ivory",
                    )}
                  >
                    {c.slug === "live" && (
                      <span className="relative flex h-2 w-2" aria-hidden="true">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                      </span>
                    )}
                    {c.name}
                    <span className={cn("text-[11px]", on ? "text-white/60" : "text-ivory/35")}>
                      {c.count}
                    </span>
                  </button>
                );
              })}
            </div>
            <label className="relative hidden shrink-0 items-center md:flex">
              <span className="sr-only">Search projects</span>
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-grey" />
              <input
                value={q}
                onChange={(e) => setSearch({ q: e.target.value || undefined })}
                placeholder="Search projects"
                className="w-56 !rounded-full border py-2 pl-9 pr-9 text-sm"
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
          <div className="card-soft mt-8 flex flex-col items-center px-6 py-14 text-center">
            <p className="font-display t-h3">No projects found.</p>
            <p className="mt-2 max-w-sm text-sm text-ivory/60">
              Nothing matches {active ? `“${active.name}”` : "this view"}
              {q ? ` and “${q}”` : ""}. Try another filter.
            </p>
            <button
              onClick={() => navigate({ search: {}, replace: true })}
              className="mt-6 rounded-full bg-ivory px-6 py-3 text-sm font-semibold text-white hover:bg-gold"
            >
              Show all projects
            </button>
          </div>
        ) : (
          <>
            {/* featured spotlight */}
            {featured && (
              <Link
                to="/work/$slug"
                params={{ slug: featured.slug }}
                className="group card-soft mt-6 grid overflow-hidden p-2 transition-shadow duration-500 hover:shadow-deep md:mt-8 md:grid-cols-12 md:items-center md:gap-8 md:p-3"
              >
                <div className="overflow-hidden rounded-[14px] bg-navy md:col-span-8">
                  <div className="transition-transform duration-700 group-hover:scale-[1.02]">
                    <SiteMock
                      project={featured}
                      chrome={false}
                      sizes="(max-width: 768px) 100vw, 860px"
                    />
                  </div>
                </div>
                <div className="px-3 pb-3 pt-4 md:col-span-4 md:p-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
                    <Sparkles className="h-3 w-3" /> Featured
                  </span>
                  <h2 className="font-display mt-3 t-h2 !leading-tight">{featured.title}</h2>
                  <p className="mt-2 text-sm text-ivory/60 md:text-base">{featured.summary}</p>
                  <p className="mt-3 text-xs font-semibold text-ivory/50">
                    {catName(featured.categoryId)}
                    {kindLabel(featured) && ` · ${kindLabel(featured)}`}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-ivory px-5 py-2.5 text-sm font-semibold text-white transition-colors group-hover:bg-gold">
                    View case study <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            )}

            {/* grid */}
            <div
              ref={grid}
              id="work-projects-grid"
              aria-busy={loadingMore}
              className="mt-4 grid grid-cols-2 gap-3 md:mt-6 md:gap-5 lg:grid-cols-3"
            >
              {visible.map((p, i) => (
                <Fragment key={p.id}>
                  {i === 6 && (
                    <div className="col-span-2 lg:col-span-3">
                      <WorkCta />
                    </div>
                  )}
                  <article
                    data-item
                    className="group card-soft relative flex flex-col overflow-hidden p-1.5 transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-deep md:p-2"
                  >
                    <Link
                      to="/work/$slug"
                      params={{ slug: p.slug }}
                      className="absolute inset-0 z-[1]"
                      aria-label={`View ${p.title} case study`}
                    />
                    <div className="overflow-hidden rounded-[12px] bg-navy">
                      <div className="transition-transform duration-700 group-hover:scale-[1.03]">
                        <SiteMock
                          project={p}
                          chrome={false}
                          sizes="(max-width: 768px) 50vw, 420px"
                        />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-2.5 md:px-2.5 md:pb-2 md:pt-4">
                      <p className="truncate text-[10.5px] font-semibold uppercase tracking-wider text-gold md:text-xs">
                        {catName(p.categoryId)}
                      </p>
                      <h2 className="mt-1 line-clamp-1 text-[14px] font-semibold md:font-display md:text-2xl md:font-normal">
                        {p.title}
                      </h2>
                      <p className="mt-1 line-clamp-2 hidden text-sm text-ivory/60 md:block">
                        {p.summary}
                      </p>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-2.5 md:pt-4">
                        <span className="inline-flex items-center gap-1 whitespace-nowrap text-[12px] font-semibold text-ivory/70 transition-colors group-hover:text-gold md:text-sm">
                          <span className="md:hidden">View</span>
                          <span className="hidden md:inline">Case study</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                        {p.liveUrl && (
                          <a
                            href={p.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open live website for ${p.title} in a new tab`}
                            className="relative z-[2] inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white md:px-2.5 md:text-xs"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </Fragment>
              ))}
              {skeletonCount > 0 &&
                Array.from({ length: skeletonCount }).map((_, idx) => (
                  <ProjectCardSkeleton key={`skeleton-${visible.length + idx}`} />
                ))}
            </div>
            {visible.length < 7 && (
              <div className="mt-5">
                <WorkCta />
              </div>
            )}
          </>
        )}

        {remaining > 0 && (
          <div className="mt-8 flex flex-col items-center gap-2.5">
            <p className="text-xs font-semibold text-grey" aria-live="polite">
              Showing {visible.length + (featured ? 1 : 0)} of {list.length}
            </p>
            <button
              onClick={handleLoadMore}
              disabled={loadingMore}
              aria-busy={loadingMore}
              className="inline-flex items-center gap-2 rounded-full border border-ivory/15 bg-white px-7 py-3 text-sm font-semibold shadow-[var(--shadow-soft)] transition-colors hover:border-gold hover:text-gold disabled:cursor-wait"
            >
              {loadingMore && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {loadingMore ? "Loading..." : `Show ${Math.min(PAGE, remaining)} more projects`}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

function WorkCta() {
  return (
    <div className="card-soft mesh-bronze flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between md:p-7">
      <div>
        <p className="font-display t-h3">Want a website like these?</p>
        <p className="mt-1 text-sm text-ivory/60">
          Send us your idea on WhatsApp. We reply with a plan and your price.
        </p>
      </div>
      <WhatsAppLink
        source="work_cta"
        message="Hi Scale Flow, I saw your work and want a website like these."
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#25D366,#128C7E)] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(18,140,126,0.9)] transition hover:brightness-105"
      >
        <WhatsAppIcon className="h-5 w-5" /> Enquire on WhatsApp
      </WhatsAppLink>
    </div>
  );
}
