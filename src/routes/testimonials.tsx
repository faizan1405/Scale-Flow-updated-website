import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Quote, Search, Star, X } from "lucide-react";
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
          "Read verified client stories and feedback for custom websites, e-commerce storefronts, and 3D digital experiences built by Scale Flow in India.",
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
  const box = size === "lg" ? "h-14 w-14 text-base" : "h-11 w-11 text-xs";
  if (item.avatarUrl) {
    return (
      <img
        src={item.avatarUrl}
        alt={item.clientName}
        loading="lazy"
        className={cn(box, "shrink-0 rounded-full border border-ivory/15 object-cover bg-navy")}
      />
    );
  }
  return (
    <span
      className={cn(
        box,
        "flex shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/10 font-mono font-semibold text-gold",
      )}
    >
      {initials(item.clientName)}
    </span>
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
    <main id="main" className="surface-light px-6 pb-16 pt-28 md:px-12 md:pt-32">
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
                · {published.length} {published.length === 1 ? "review" : "reviews"}
              </span>
            )}
          </p>
          <div className="grid gap-6 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <h1 className="font-display text-[clamp(2.6rem,6vw,5.25rem)] leading-[0.95] text-ivory">
                <Words text="Trusted By Ambitious Brands." italicLast />
              </h1>
            </div>
            <p data-reveal className="text-sm leading-relaxed text-grey md:col-span-4">
              Honest feedback from founders and businesses we have built custom websites, online
              stores, and digital experiences for.
            </p>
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
          <div className="mt-10 space-y-8">
            {featured &&
              (() => {
                const linked = resolveProject(featured);
                const projectLabel = featured.projectTitle || linked?.title;
                const liveUrl = featured.websiteUrl || linked?.liveUrl;
                return (
                  <article className="rounded-2xl border border-ivory/15 bg-card p-7 shadow-sm md:p-10">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <Stars rating={featured.rating} />
                        {featured.categoryLabel && (
                          <span className="label-mono rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-gold">
                            {featured.categoryLabel}
                          </span>
                        )}
                      </div>
                      <Quote className="h-6 w-6 text-gold/45" aria-hidden="true" />
                    </div>

                    <blockquote className="font-display mt-6 text-2xl leading-[1.25] text-ivory md:text-3xl">
                      “{featured.quote}”
                    </blockquote>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ivory/12 pt-5">
                      <div className="flex items-center gap-3.5">
                        <ClientAvatar item={featured} size="lg" />
                        <div>
                          <p className="font-semibold text-ivory">{featured.clientName}</p>
                          {(featured.role || featured.company) && (
                            <p className="text-xs text-grey">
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
                            Case study: {projectLabel}
                          </Link>
                        )}
                        {liveUrl && (
                          <a
                            href={liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-ivory px-4 py-2 text-xs font-semibold text-midnight transition-colors hover:bg-gold"
                          >
                            Visit {projectLabel || "Website"}{" "}
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })()}

            {rest.length > 0 && (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((item) => {
                  const linked = resolveProject(item);
                  const projectLabel = item.projectTitle || linked?.title;
                  const liveUrl = item.websiteUrl || linked?.liveUrl;
                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-2xl border border-ivory/15 bg-card p-6 shadow-sm transition-all hover:border-gold/45 hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <Stars rating={item.rating} />
                          {item.categoryLabel && (
                            <span className="label-mono text-[10px] text-gold">
                              {item.categoryLabel}
                            </span>
                          )}
                        </div>
                        <blockquote className="mt-4 text-sm leading-relaxed text-ivory/85 md:text-base">
                          “{item.quote}”
                        </blockquote>
                      </div>

                      <div className="mt-6 border-t border-ivory/12 pt-4">
                        <div className="flex items-center gap-3">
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

                        {(linked?.published || liveUrl || projectLabel) && (
                          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                            {linked && linked.published ? (
                              <Link
                                to="/work/$slug"
                                params={{ slug: linked.slug }}
                                className="inline-flex items-center gap-1 font-medium text-gold hover:underline"
                              >
                                {projectLabel} <ArrowUpRight className="h-3 w-3" />
                              </Link>
                            ) : liveUrl ? (
                              <a
                                href={liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-gold hover:underline"
                              >
                                {projectLabel || "Live website"}{" "}
                                <ArrowUpRight className="h-3 w-3" />
                              </a>
                            ) : (
                              <span className="text-grey">{projectLabel}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <section className="mt-12 rounded-2xl border border-gold/30 bg-card p-7 shadow-sm md:flex md:items-center md:justify-between md:p-9">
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
