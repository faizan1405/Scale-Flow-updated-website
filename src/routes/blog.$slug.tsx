import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Clock, Calendar } from "lucide-react";
import { getPostBySlugFn } from "@/lib/blog";
import { BASE_URL, getBreadcrumbSchema } from "@/lib/seo-schema";
import { btnPrimary } from "@/components/site/Magnetic";
import { WhatsAppIcon, WhatsAppLink } from "@/components/site/WhatsApp";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const { post, related } = await getPostBySlugFn({ data: params.slug });
    return {
      post,
      related,
      title: post?.seoTitle || post?.title || "Scale Flow Blog",
      description:
        post?.seoDescription || post?.excerpt || "Insights on web design and digital growth.",
      slug: params.slug,
      coverImage: post?.coverImage,
    };
  },
  head: ({ loaderData }) => {
    const ogImg = loaderData?.coverImage
      ? loaderData.coverImage.startsWith("http")
        ? loaderData.coverImage
        : `${BASE_URL}${loaderData.coverImage}`
      : `${BASE_URL}/brand/scaleflow-social-card.png`;
    return {
      meta: [
        { title: `${loaderData?.title ?? "Article"} | Scale Flow` },
        { name: "description", content: loaderData?.description ?? "" },
        { property: "og:title", content: loaderData?.title ?? "Scale Flow Blog" },
        { property: "og:description", content: loaderData?.description ?? "" },
        { property: "og:url", content: `${BASE_URL}/blog/${loaderData?.slug ?? ""}` },
        { property: "og:type", content: "article" },
        { property: "og:image", content: ogImg },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: loaderData?.title ?? "Scale Flow Blog" },
        { name: "twitter:description", content: loaderData?.description ?? "" },
        { name: "twitter:image", content: ogImg },
      ],
      links: [{ rel: "canonical", href: `${BASE_URL}/blog/${loaderData?.slug ?? ""}` }],
    };
  },
  component: BlogArticlePage,
});

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function ArticleBody({ content }: { content: string }) {
  const blocks = content
    .split(/\n\n+/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6 text-base leading-[1.78] text-ivory/85">
      {blocks.map((block, idx) => {
        if (block.startsWith("## ")) {
          return (
            <h2
              key={idx}
              className="font-display pt-6 text-2xl leading-tight text-ivory md:text-3xl"
            >
              {block.replace(/^##\s+/, "")}
            </h2>
          );
        }
        if (block.startsWith("### ")) {
          return (
            <h3 key={idx} className="font-display pt-3 text-xl text-gold">
              {block.replace(/^###\s+/, "")}
            </h3>
          );
        }
        const imgMatch = block.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
        if (imgMatch) {
          return (
            <figure
              key={idx}
              className="my-4 overflow-hidden rounded-xl border border-ivory/15 bg-card shadow-sm"
            >
              <img
                src={imgMatch[2]}
                alt={imgMatch[1] || "Blog illustration"}
                loading="lazy"
                className="w-full object-cover"
              />
              {imgMatch[1] && (
                <figcaption className="px-4 py-2.5 text-xs text-grey">{imgMatch[1]}</figcaption>
              )}
            </figure>
          );
        }
        const lines = block.split("\n").map((l) => l.trim());
        if (lines.every((l) => l.startsWith("- ") || l.startsWith("* "))) {
          return (
            <ul key={idx} className="space-y-2.5 border-l-2 border-gold/40 pl-5">
              {lines.map((line, li) => (
                <li key={li} className="text-ivory/80">
                  {line.replace(/^[-*]\s+/, "")}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={idx} className="text-ivory/80">
            {block}
          </p>
        );
      })}
    </div>
  );
}

function BlogArticlePage() {
  const { post, related } = Route.useLoaderData();

  if (!post) {
    return (
      <main
        id="main"
        className="surface-light flex min-h-screen flex-col items-center justify-center px-6 text-center"
      >
        <p className="label-mono text-gold">404 — Article</p>
        <h1 className="font-display mt-4 text-5xl text-ivory">
          This article isn&apos;t published.
        </h1>
        <Link to="/blog" className={cn(btnPrimary, "mt-10")}>
          Back to blog
        </Link>
      </main>
    );
  }
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seoDescription || post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: { "@type": "Organization", name: post.author || "Scale Flow" },
    publisher: { "@id": `${BASE_URL}/#organization` },
    mainEntityOfPage: `${BASE_URL}/blog/${post.slug}`,
    image: post.coverImage
      ? post.coverImage.startsWith("http")
        ? post.coverImage
        : `${BASE_URL}${post.coverImage}`
      : `${BASE_URL}/brand/scaleflow-social-card.png`,
  };
  const breadcrumb = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.title, path: `/blog/${post.slug}` },
  ];

  return (
    <main id="main" className="surface-light px-6 pb-16 pt-28 md:px-12 md:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getBreadcrumbSchema(breadcrumb)) }}
      />

      <article className="mx-auto max-w-3xl">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-xs text-grey transition-colors hover:text-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to all articles
        </Link>

        <header className="mt-8 border-b border-ivory/10 pb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="label-mono rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-gold">
              {post.category}
            </span>
            <span className="flex items-center gap-1.5 text-grey">
              <Clock className="h-3.5 w-3.5" /> {post.readTime}
            </span>
            <span className="flex items-center gap-1.5 text-grey">
              <Calendar className="h-3.5 w-3.5" /> {formatDate(post.publishedAt)}
            </span>
          </div>

          <h1 className="font-display mt-6 text-[clamp(2.1rem,4.5vw,3.6rem)] leading-[1.05] text-ivory">
            {post.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-ivory/75">{post.excerpt}</p>
          <p className="mt-4 text-xs text-grey">Written by {post.author}</p>
        </header>

        {post.coverImage && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-ivory/10">
            <img src={post.coverImage} alt={post.title} className="w-full object-cover" />
          </div>
        )}

        <div className="mt-10">
          <ArticleBody content={post.content} />
        </div>

        {post.tags.length > 0 && (
          <div className="mt-12 flex flex-wrap gap-2 border-t border-ivory/10 pt-6">
            {post.tags.map((t) => (
              <span
                key={t}
                className="rounded-full border border-ivory/15 px-3 py-1 text-xs text-grey"
              >
                #{t}
              </span>
            ))}
          </div>
        )}

        <div className="mt-10 rounded-2xl border border-gold/35 bg-card p-6 shadow-sm md:p-8">
          <p className="label-mono text-gold">Ready to build?</p>
          <h2 className="font-display mt-2 text-2xl text-ivory md:text-3xl">
            Want a fast, custom-engineered website for your brand?
          </h2>
          <p className="mt-2 text-sm text-ivory/70">
            Get an instant transparent estimate in INR or speak directly with our New Delhi studio.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/build-your-website" className={btnPrimary}>
              Build Your Website <ArrowRight className="h-4 w-4" />
            </Link>
            <WhatsAppLink
              message={`Hi Scale Flow, I just read "${post.title}" and want to discuss a website project.`}
              className="inline-flex items-center gap-2 rounded-full border border-ivory/25 px-6 py-3 text-sm font-medium text-ivory transition-colors hover:border-whatsapp hover:text-whatsapp"
            >
              <WhatsAppIcon className="h-4 w-4" /> Chat on WhatsApp
            </WhatsAppLink>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-12 border-t border-ivory/15 pt-8">
            <p className="label-mono mb-6 text-grey">More from Scale Flow</p>
            <div className="grid gap-5 md:grid-cols-2">
              {related.map((r) => (
                <Link
                  key={r.id}
                  to="/blog/$slug"
                  params={{ slug: r.slug }}
                  className="group rounded-xl border border-ivory/15 bg-card p-5 shadow-sm transition-colors hover:border-gold/50"
                >
                  <p className="label-mono text-[11px] text-gold">{r.category}</p>
                  <h3 className="font-display mt-2 text-xl text-ivory group-hover:text-gold">
                    {r.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs text-grey">{r.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </main>
  );
}
