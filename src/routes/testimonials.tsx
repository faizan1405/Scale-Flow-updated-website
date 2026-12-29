import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Globe, Quote, Search, ShieldCheck, Star, X } from "lucide-react";
import { byOrder, useDB } from "@/data/store";
import type { Project, Testimonial } from "@/data/types";
import { Words } from "@/components/site/Words";
import { btnGhost, btnPrimary } from "@/components/site/Magnetic";
import { WhatsAppIcon, WhatsAppLink } from "@/components/site/WhatsApp";
import { useReveal } from "@/lib/motion";
import { BASE_URL, getBreadcrumbSchema } from "@/lib/seo-schema";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/testimonials")({
  head: () => ({
    meta: [
      { title: "Client Testimonials & Reviews | Scale Flow Web Studio India" },
      {
        name: "description",
        content:
          "Read verified client stories and feedback for live websites, e-commerce storefronts, and custom digital experiences built by Scale Flow in India.",
      },
      { property: "og:title", content: "Client Testimonials | Scale Flow" },
      {
        property: "og:description",
        content:
          "Verified reviews and client stories for custom web development projects built by Scale Flow.",
      },
      { property: "og:url", content: `${BASE_URL}/testimonials` },
      { property: "og:type", content: "website" },
      {
        property: "og:image",
        content: `${BASE_URL}/brand/scaleflow-social-card.png`,
      },
    ],
    links: [{ rel: "canonical", href: `${BASE_URL}/testimonials` }],
  }),
  component: TestimonialsPage,
});

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SF";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}

function cleanDomain(url?: string): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function Stars({ rating }: { rating: number }) {
  const clamped = Math.max(1, Math.min(5, Math.round(rating || 5)));
  return (
    <div
      className="inline-flex items-center gap-0.5 text-gold"
      aria-label={`${clamped} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={cn("h-4 w-4", i < clamped ? "fill-current" : "text-ivory/20")} />
      ))}
    </div>
  );
}

function ClientAvatar({ item, size = "md" }: { item: Testimonial; size?: "md" | "lg" }) {
  const box = size === "lg" ? "h-13 w-13 text-sm" : "h-10 w-10 text-xs";
  if (item.avatarUrl) {
    return (
      <img
        src={item.avatarUrl}
        alt={item.clientName}
        loading="lazy"
        className={cn(box, "shrink-0 rounded-full border border-ivory/15 bg-navy object-cover")}
      />
    );
  }
  return (
    <span
      className={cn(
        box,
        "flex shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/10 font-mono font-semibold text-gold",
      )}
    >
      {initials(item.clientName)}
    </span>
  );
}

function WebsitePreview({
  coverImage,
  title,
  domain,
  liveUrl,
}: {
  coverImage?: string | undefined;
  title: string;
  domain: string | null;
  liveUrl?: string | undefined;
}) {
  if (!coverImage) return null;
  return (
    <div className="group/shot relative overflow-hidden rounded-xl border border-ivory/12 bg-navy/25">
      <div className="flex items-center justify-between border-b border-ivory/10 bg-navy/50 px-3 py-1.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-ivory/20" />
          <span className="h-2 w-2 rounded-full bg-ivory/20" />
          <span className="h-2 w-2 rounded-full bg-ivory/20" />
        </div>
        {domain && (
          <span className="flex items-center gap-1 truncate font-mono text-[10px] text-grey">
            <Globe className="h-2.5 w-2.5 shrink-0 text-gold" />
            {domain}
          </span>
        )}
      </div>
      <div className="relative aspect-[16/9] overflow-hidden bg-navy/30">
        <img
          src={coverImage}
          alt={`${title} website preview`}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover/shot:scale-[1.03]"
        />
        {liveUrl && (
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Visit live website for ${title}`}
            className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-ivory/90 px-3 py-1 text-[11px] font-semibold text-midnight shadow-sm transition-transform hover:scale-105 hover:bg-gold"
          >
            Live site <ArrowUpRight className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  );
}

function TestimonialsPage() {
  const db = useDB();
  const headRef = useReveal<HTMLDivElement>();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query, setQuery] = useState("");

  const published = useMemo(
    () => [...(db.testimonials ?? [])].filter((t) => t.published).sort(byOrder),
    [db.testimonials],
  );

  const projectById = useMemo(() => new Map(db.projects.map((p) => [p.id, p])), [db.projects]);

  const avgRating = useMemo(() => {
    if (!published.length) return "5.0";
    const sum = published.reduce((acc, t) => acc + (t.rating || 5), 0);
    return (sum / published.length).toFixed(1);
  }, [published]);

  const categories = useMemo(() => {
    const set = new Set(
      published.map((t) => t.categoryLabel?.trim()).filter((c): c is string => Boolean(c)),
    );
    return ["All", ...Array.from(set)];
  }, [published]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return published.filter((t) => {
      if (selectedCategory !== "All" && t.categoryLabel?.trim() !== selectedCategory) return false;
      if (!q) return true;
      return (
        t.clientName.toLowerCase().includes(q) ||
        t.company.toLowerCase().includes(q) ||
        t.role.toLowerCase().includes(q) ||
        t.quote.toLowerCase().includes(q) ||
        (t.projectTitle ?? "").toLowerCase().includes(q)
      );
    });
  }, [published, selectedCategory, query]);

  const featured =
    filtered.find((t) => t.featured) ?? (filtered.length > 2 ? filtered[0] : undefined);
  const rest = featured ? filtered.filter((t) => t.id !== featured.id) : filtered;

  const breadcrumb = [
    { name: "Home", path: "/" },
    { name: "Testimonials", path: "/testimonials" },
  ];

  const reviewSchema =
    published.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "Organization",
          name: db.settings.brandName || "Scale Flow",
          url: BASE_URL,
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: avgRating,
            reviewCount: published.length,
            bestRating: "5",
          },
          review: published.map((t) => ({
            "@type": "Review",
            author: { "@type": "Person", name: t.clientName },
            reviewBody: t.quote,
            reviewRating: {
              "@type": "Rating",
              ratingValue: Math.max(1, Math.min(5, Math.round(t.rating || 5))),
              bestRating: 5,
            },
          })),
        }
      : null;

  const resolveProject = (t: Testimonial): Project | undefined =>
    t.projectId ? projectById.get(t.projectId) : undefined;

  return (
    <main id="main" className="surface-light px-4 pb-16 pt-28 sm:px-6 md:px-12 md:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getBreadcrumbSchema(breadcrumb)) }}
      />
      {reviewSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(reviewSchema) }}
        />
      )}

      <div className="mx-auto max-w-7xl">
        <div ref={headRef} className="border-b border-ivory/12 pb-8">
          <p data-reveal className="label-mono mb-4 flex items-center gap-3 text-gold">
            <span className="h-px w-8 bg-gold" /> Client Stories
            {published.length > 0 && (
              <span className="text-grey">
                · {published.length} live {published.length === 1 ? "website" : "websites"} reviewed
              </span>
            )}
          </p>
          <div className="grid gap-6 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <h1 className="font-display text-[clamp(2.6rem,6vw,5.25rem)] leading-[0.95] text-ivory">
                <Words text="Trusted By Ambitious Brands." italicLast />
              </h1>
            </div>
            <div data-reveal className="space-y-3 md:col-span-4">
              <p className="text-sm leading-relaxed text-grey">
                Feedback tied directly to live, ship-ready websites engineered by Scale Flow for
                Indian startups, D2C stores, and service businesses.
              </p>
              {published.length > 0 && (
                <div className="inline-flex flex-wrap items-center gap-3 rounded-full border border-ivory/15 bg-card px-4 py-1.5 text-xs shadow-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-ivory">
                    <Star className="h-3.5 w-3.5 fill-current text-gold" />
                    {avgRating} / 5.0
                  </span>
                  <span className="text-ivory/25">·</span>
                  <span className="inline-flex items-center gap-1 text-grey">
                    <ShieldCheck className="h-3.5 w-3.5 text-gold" />
                    {published.length} Verified Live Builds
                  </span>
                </div>
              )}
            </div>
          </div>

          {published.length > 0 && (
            <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              {categories.length > 1 ? (
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={cn(
                        "rounded-full border px-4 py-1.5 text-xs transition-colors",
                        selectedCategory === cat
                          ? "border-gold bg-gold font-semibold text-midnight"
                          : "border-ivory/20 bg-card text-ivory/80 hover:border-gold/60 hover:text-ivory",
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              ) : (
                <div />
              )}

              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-grey" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search reviews..."
                  aria-label="Search client testimonials"
                  className="w-full rounded-full border border-ivory/20 bg-card py-2 pl-10 pr-9 text-sm text-ivory placeholder:text-grey focus:border-gold focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-grey hover:text-ivory"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {published.length === 0 ? (
          <section className="mt-10 rounded-2xl border border-ivory/15 bg-card p-8 shadow-sm md:p-12">
            <div className="mx-auto max-w-2xl text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold">
                <Quote className="h-5 w-5" />
              </div>
              <h2 className="font-display mt-5 text-3xl text-ivory md:text-4xl">
                Client stories are being added.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ivory/70 md:text-base">
                Every review here is published directly by our team after project delivery — no
                fabricated quotes. Until the first reviews are published, explore our live client
                portfolio or calculate a transparent quote.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link to="/work" className={btnPrimary}>
                  Explore Client Work <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/build-your-website" className={btnGhost}>
                  Build Your Website
                </Link>
              </div>
            </div>
          </section>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-3xl text-ivory">No matching reviews</p>
            <p className="mt-2 text-sm text-grey">Try clearing your filter or search query.</p>
          </div>
        ) : (
          <div className="mt-10 space-y-10">
            {featured &&
              (() => {
                const linked = resolveProject(featured);
                const projectLabel = featured.projectTitle || linked?.title || featured.clientName;
                const liveUrl = featured.websiteUrl || linked?.liveUrl;
                const domain = cleanDomain(liveUrl);
                return (
                  <article className="grid min-w-0 gap-6 overflow-hidden rounded-2xl border border-ivory/15 bg-card p-5 shadow-sm sm:p-7 md:gap-8 md:p-9 lg:grid-cols-12 lg:items-center">
                    <div className="flex min-w-0 flex-col justify-between lg:col-span-7">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-3">
                            <Stars rating={featured.rating} />
                            <span className="label-mono rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-gold">
                              Featured · {featured.categoryLabel || "Live Website"}
                            </span>
                          </div>
                          <Quote className="h-6 w-6 shrink-0 text-gold/40" aria-hidden="true" />
                        </div>

                        <blockquote className="font-display mt-5 break-words text-xl leading-[1.28] text-ivory sm:text-2xl md:text-[1.85rem]">
                          “{featured.quote}”
                        </blockquote>
                      </div>

                      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-ivory/12 pt-5">
                        <div className="flex min-w-0 items-center gap-3.5">
                          <ClientAvatar item={featured} size="lg" />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ivory">
                              {featured.clientName}
                            </p>
                            {(featured.role || featured.company) && (
                              <p className="truncate text-xs text-grey">
                                {[featured.role, featured.company].filter(Boolean).join(" · ")}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          {linked && linked.published && (
                            <Link
                              to="/work/$slug"
                              params={{ slug: linked.slug }}
                              className="inline-flex items-center gap-1.5 rounded-full border border-ivory/20 px-4 py-2 text-xs font-medium text-ivory transition-colors hover:border-gold hover:text-gold"
                            >
                              Case study
                            </Link>
                          )}
                          {liveUrl && (
                            <a
                              href={liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full bg-ivory px-4 py-2 text-xs font-semibold text-midnight transition-colors hover:bg-gold"
                            >
                              Visit {domain || projectLabel}{" "}
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="min-w-0 lg:col-span-5">
                      <WebsitePreview
                        coverImage={linked?.coverImage}
                        title={projectLabel}
                        domain={domain}
                        liveUrl={liveUrl}
                      />
                    </div>
                  </article>
                );
              })()}

            {rest.length > 0 && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((item, idx) => {
                  const linked = resolveProject(item);
                  const projectLabel = item.projectTitle || linked?.title || item.clientName;
                  const liveUrl = item.websiteUrl || linked?.liveUrl;
                  const domain = cleanDomain(liveUrl);
                  // Balance desktop bottom row when trailing item would otherwise sit alone.
                  const isWideClosing =
                    rest.length >= 4 && rest.length % 3 === 1 && idx === rest.length - 1;
                  return (
                    <article
                      key={item.id}
                      className={cn(
                        "min-w-0 overflow-hidden rounded-2xl border border-ivory/15 bg-card p-5 shadow-sm transition-all duration-300 hover:border-gold/45 hover:shadow-md md:p-6",
                        isWideClosing
                          ? "md:col-span-2 lg:col-span-3 lg:grid lg:grid-cols-12 lg:items-center lg:gap-8 lg:p-8"
                          : "flex flex-col justify-between",
                      )}
                    >
                      {isWideClosing ? (
                        <>
                          <div className="flex min-w-0 flex-col justify-between lg:col-span-7">
                            <div>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <Stars rating={item.rating} />
                                {item.categoryLabel && (
                                  <span className="label-mono rounded-full border border-gold/25 bg-gold/10 px-2.5 py-0.5 text-[10px] text-gold">
                                    {item.categoryLabel}
                                  </span>
                                )}
                              </div>
                              <blockquote className="mt-4 break-words text-base leading-relaxed text-ivory/85 md:text-lg">
                                “{item.quote}”
                              </blockquote>
                            </div>
                            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ivory/12 pt-4">
                              <div className="flex min-w-0 items-center gap-3">
                                <ClientAvatar item={item} />
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-ivory">
                                    {item.clientName}
                                  </p>
                                  {(item.role || item.company) && (
                                    <p className="truncate text-xs text-grey">
                                      {[item.role, item.company].filter(Boolean).join(" · ")}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                {linked && linked.published && (
                                  <Link
                                    to="/work/$slug"
                                    params={{ slug: linked.slug }}
                                    className="rounded-full border border-ivory/15 px-3.5 py-1.5 text-xs font-medium text-ivory/80 transition-colors hover:border-gold hover:text-gold"
                                  >
                                    Case study
                                  </Link>
                                )}
                                {liveUrl && (
                                  <a
                                    href={liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-full bg-ivory px-3.5 py-1.5 text-xs font-semibold text-midnight transition-colors hover:bg-gold"
                                  >
                                    Visit {domain || projectLabel}{" "}
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="mt-5 min-w-0 lg:col-span-5 lg:mt-0">
                            <WebsitePreview
                              coverImage={linked?.coverImage}
                              title={projectLabel}
                              domain={domain}
                              liveUrl={liveUrl}
                            />
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="min-w-0 space-y-4">
                            <WebsitePreview
                              coverImage={linked?.coverImage}
                              title={projectLabel}
                              domain={domain}
                              liveUrl={liveUrl}
                            />

                            <div className="flex items-center justify-between gap-2 pt-1">
                              <Stars rating={item.rating} />
                              {item.categoryLabel && (
                                <span className="label-mono rounded-full border border-gold/25 bg-gold/10 px-2.5 py-0.5 text-[10px] text-gold">
                                  {item.categoryLabel}
                                </span>
                              )}
                            </div>

                            <blockquote className="break-words text-sm leading-relaxed text-ivory/85 md:text-[15px]">
                              “{item.quote}”
                            </blockquote>
                          </div>

                          <div className="mt-6 min-w-0 border-t border-ivory/12 pt-4">
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex min-w-0 items-center gap-3">
                                <ClientAvatar item={item} />
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-ivory">
                                    {item.clientName}
                                  </p>
                                  {(item.role || item.company) && (
                                    <p className="truncate text-xs text-grey">
                                      {[item.role, item.company].filter(Boolean).join(" · ")}
                                    </p>
                                  )}
                                </div>
                              </div>

                              {linked && linked.published && (
                                <Link
                                  to="/work/$slug"
                                  params={{ slug: linked.slug }}
                                  aria-label={`View ${projectLabel} case study`}
                                  className="shrink-0 rounded-full border border-ivory/15 px-3 py-1 text-[11px] font-medium text-ivory/75 transition-colors hover:border-gold hover:text-gold"
                                >
                                  Case study
                                </Link>
                              )}
                            </div>
                          </div>
                        </>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <section className="mt-10 rounded-2xl border border-gold/30 bg-card p-7 shadow-sm md:flex md:items-center md:justify-between md:p-9">
          <div>
            <p className="label-mono text-gold">Start your project</p>
            <h2 className="font-display mt-2 text-2xl text-ivory md:text-3xl">
              Want results like these for your business?
            </h2>
            <p className="mt-1.5 text-sm text-ivory/70">
              Calculate an instant transparent quote in INR or speak directly with our studio.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
            <Link to="/build-your-website" className={btnPrimary}>
              Build Your Website <ArrowRight className="h-4 w-4" />
            </Link>
            <WhatsAppLink
              message="Hi Scale Flow, I saw your client testimonials and want to discuss a website."
              className={btnGhost}
            >
              <WhatsAppIcon className="h-4 w-4" /> WhatsApp us
            </WhatsAppLink>
          </div>
        </section>
      </div>
    </main>
  );
}
