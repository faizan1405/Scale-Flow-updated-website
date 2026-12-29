import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowUpRight, Clock, Search, X } from "lucide-react";
import { getPublishedPostsFn } from "@/lib/blog";
import { Words } from "@/components/site/Words";
import { useReveal } from "@/lib/motion";
import { getBreadcrumbSchema } from "@/lib/seo-schema";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/blog/")({
  loader: async () => getPublishedPostsFn(),
  head: () => ({
    meta: [
      { title: "Scale Flow Journal — Web Design, Startups, 3D & SEO Insights India" },
      {
        name: "description",
        content:
          "Practical guides on website development costs in India, custom React engineering, 3D interactive web design, e-commerce conversion, and SEO from Scale Flow.",
      },
      { property: "og:title", content: "Scale Flow Journal — Web Design & Startup Insights" },
      {
        property: "og:description",
        content:
          "Guides on INR website pricing, custom React performance, 3D WebGL experiences, and Indian e-commerce growth.",
      },
      { property: "og:url", content: "https://www.joinscaleflow.in/blog" },
      { property: "og:type", content: "website" },
      {
        property: "og:image",
        content: "https://www.joinscaleflow.in/brand/scaleflow-social-card.png",
      },
    ],
    links: [{ rel: "canonical", href: "https://www.joinscaleflow.in/blog" }],
  }),
  component: BlogIndex,
});

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function BlogIndex() {
  const { posts } = Route.useLoaderData();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [query, setQuery] = useState("");
  const headRef = useReveal<HTMLDivElement>();

  const published = useMemo(
    () => [...posts].filter((p) => p.published).sort((a, b) => a.order - b.order),
    [posts],
  );

  const categories = useMemo(() => {
    const set = new Set<string>(published.map((p) => p.category).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [published]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return published.filter((p) => {
      if (selectedCategory !== "All" && p.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [published, selectedCategory, query]);

  const featured = filtered.find((p) => p.featured) ?? filtered[0];
  const rest = filtered.filter((p) => p.id !== featured?.id);

  const breadcrumb = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
  ];

  return (
    <main id="main" className="surface-light px-6 pb-16 pt-28 md:px-12 md:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getBreadcrumbSchema(breadcrumb)) }}
      />
      <div className="mx-auto max-w-7xl">
        <div ref={headRef} className="border-b border-ivory/12 pb-8">
          <p data-reveal className="label-mono mb-4 flex items-center gap-3 text-gold">
            <span className="h-px w-8 bg-gold" /> Journal & Insights
          </p>
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <h1 className="font-display text-[clamp(2.6rem,6vw,5.25rem)] leading-[0.95] text-ivory">
                <Words text="Ideas, costs & craft behind modern web." />
              </h1>
            </div>
            <p data-reveal className="text-sm leading-relaxed text-grey md:col-span-4">
              Playbooks on custom React architecture, transparent INR pricing, 3D storytelling, and
              converting traffic across India.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "rounded-full border px-4 py-1.5 text-xs transition-colors",
                    selectedCategory === cat
                      ? "border-gold bg-gold text-midnight font-semibold"
                      : "border-ivory/20 bg-card text-ivory/80 hover:border-gold/60 hover:text-ivory",
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-grey" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles..."
                aria-label="Search blog articles"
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
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-3xl text-ivory">No matching articles</p>
            <p className="mt-2 text-sm text-grey">Try clearing your filter or search query.</p>
          </div>
        ) : (
          <div className="mt-10 space-y-10">
            {featured && (
              <Link
                to="/blog/$slug"
                params={{ slug: featured.slug }}
                className="group grid gap-8 overflow-hidden rounded-2xl border border-ivory/15 bg-card p-6 shadow-sm transition-all hover:border-gold/50 hover:shadow-md md:grid-cols-12 md:p-8"
              >
                <div className="flex flex-col justify-between md:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="label-mono rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-gold">
                        Featured · {featured.category}
                      </span>
                      <span className="flex items-center gap-1.5 text-grey">
                        <Clock className="h-3.5 w-3.5" /> {featured.readTime}
                      </span>
                      <span className="text-grey">{formatDate(featured.publishedAt)}</span>
                    </div>
                    <h2 className="font-display mt-5 text-3xl leading-[1.08] text-ivory transition-colors group-hover:text-gold md:text-4xl">
                      {featured.title}
                    </h2>
                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ivory/75 md:text-base">
                      {featured.excerpt}
                    </p>
                  </div>
                  <div className="mt-8 flex items-center justify-between border-t border-ivory/10 pt-5">
                    <span className="text-xs text-grey">By {featured.author}</span>
                    <span className="inline-flex items-center gap-2 text-sm font-medium text-gold">
                      Read article{" "}
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-center overflow-hidden rounded-xl border border-ivory/12 bg-navy/40 md:col-span-5">
                  {featured.coverImage ? (
                    <img
                      src={featured.coverImage}
                      alt={featured.title}
                      className="h-full max-h-80 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-64 w-full flex-col justify-between p-6 text-left">
                      <span className="label-mono text-gold/80">SCALE FLOW // INSIGHT</span>
                      <p className="font-display text-2xl text-ivory/85">{featured.category}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {featured.tags.slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="rounded-full border border-ivory/15 px-2.5 py-0.5 text-[11px] text-grey"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Link>
            )}

            {rest.length > 0 && (
              <div className="grid gap-6 md:grid-cols-2">
                {rest.map((post) => (
                  <Link
                    key={post.id}
                    to="/blog/$slug"
                    params={{ slug: post.slug }}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-ivory/15 bg-card p-6 shadow-sm transition-all duration-300 hover:border-gold/50 hover:shadow-md md:p-7"
                  >
                    <div>
                      {post.coverImage && (
                        <div className="mb-5 aspect-[16/9] overflow-hidden rounded-xl border border-ivory/12 bg-navy/40">
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <span className="label-mono text-gold">{post.category}</span>
                        <span className="text-grey">·</span>
                        <span className="flex items-center gap-1 text-grey">
                          <Clock className="h-3.5 w-3.5" /> {post.readTime}
                        </span>
                        <span className="text-grey">·</span>
                        <span className="text-grey">{formatDate(post.publishedAt)}</span>
                      </div>
                      <h3 className="font-display mt-4 text-2xl leading-[1.12] text-ivory transition-colors group-hover:text-gold">
                        {post.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-ivory/70">{post.excerpt}</p>
                    </div>
                    <div className="mt-6 flex items-center justify-between border-t border-ivory/10 pt-4">
                      <div className="flex flex-wrap gap-1.5">
                        {post.tags.slice(0, 2).map((t) => (
                          <span
                            key={t}
                            className="rounded-full border border-ivory/10 px-2.5 py-0.5 text-[11px] text-grey"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gold">
                        Read <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
