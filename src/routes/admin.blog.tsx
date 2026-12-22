import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Database, ExternalLink, Globe, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { uid } from "@/data/store";
import type { BlogPost } from "@/data/types";
import {
  deleteAdminPostFn,
  getAdminPostsFn,
  reorderAdminPostsFn,
  saveAdminPostFn,
} from "@/lib/blog";
import {
  aBtn,
  aBtnGhost,
  AField,
  aInput,
  OrderButtons,
  PageHead,
  slugify,
  Toggle,
  UploadButton,
} from "@/components/admin/kit";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/blog")({
  loader: async () => getAdminPostsFn(),
  component: AdminBlog,
});

const INDEXNOW_KEY = "8f4c2a9e1b7d40f3a6c5e8b2d9104f7a";

const blankPost = (order: number): BlogPost => ({
  id: `blog-${uid()}`,
  slug: "",
  title: "",
  excerpt: "",
  content: "## Introduction\n\nWrite your article here...",
  category: "Web Design",
  tags: ["Web Design", "India"],
  author: "Scale Flow Studio",
  coverImage: undefined,
  readTime: "4 min read",
  seoTitle: "",
  seoDescription: "",
  featured: false,
  published: true,
  publishedAt: new Date().toISOString().slice(0, 10),
  order,
  updatedAt: new Date().toISOString(),
});

function AdminBlog() {
  const initial = Route.useLoaderData();
  const [posts, setPosts] = useState<BlogPost[]>(initial.posts);
  const [source] = useState<"mysql" | "seed">(initial.source);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [pinging, setPinging] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const list = [...posts].sort((a, b) => a.order - b.order);

  const patch = async (post: BlogPost, p: Partial<BlogPost>) => {
    setBusyId(post.id);
    try {
      const saved = await saveAdminPostFn({ data: { ...post, ...p } });
      setPosts((prev) => prev.map((x) => (x.id === saved.id ? saved : x)));
      toast.success("Saved to MySQL");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update article");
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (id: string, dir: -1 | 1) => {
    setBusyId(id);
    try {
      const reordered = await reorderAdminPostsFn({ data: { id, dir } });
      setPosts(reordered);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reorder");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (post: BlogPost) => {
    if (!confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    setBusyId(post.id);
    try {
      await deleteAdminPostFn({ data: post.id });
      setPosts((prev) => prev.filter((x) => x.id !== post.id));
      toast.success("Article deleted from MySQL");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setBusyId(null);
    }
  };

  const pingIndexNow = async () => {
    const urls = [
      "https://www.joinscaleflow.in/blog",
      ...list.filter((p) => p.published).map((p) => `https://www.joinscaleflow.in/blog/${p.slug}`),
    ];
    setPinging(true);
    try {
      const res = await fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({
          host: "www.joinscaleflow.in",
          key: INDEXNOW_KEY,
          keyLocation: `https://www.joinscaleflow.in/${INDEXNOW_KEY}.txt`,
          urlList: urls,
        }),
      });
      if (res.ok || res.status === 202) {
        toast.success(`Submitted ${urls.length} blog URLs to IndexNow`);
      } else {
        toast.error(`IndexNow returned HTTP ${res.status}`);
      }
    } catch {
      toast.error("Could not reach IndexNow API from browser");
    } finally {
      setPinging(false);
    }
  };

  return (
    <>
      <PageHead
        title="Blog Articles"
        desc="Create, edit, publish, and manage SEO articles for joinscaleflow.in/blog."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs",
                source === "mysql"
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border-gold/40 bg-gold/10 text-gold",
              )}
            >
              <Database className="h-3.5 w-3.5" />
              {source === "mysql" ? "Hostinger MySQL Connected" : "Seed Mode (No DB)"}
            </span>
            <button
              type="button"
              onClick={pingIndexNow}
              disabled={pinging}
              className={aBtnGhost}
            >
              <Globe className="h-4 w-4" /> {pinging ? "Submitting..." : "Ping IndexNow"}
            </button>
            <button
              type="button"
              className={aBtn}
              onClick={() => setEditing(blankPost(list.length + 1))}
            >
              <Plus className="h-4 w-4" /> New article
            </button>
          </div>
        }
      />

      <ul className="space-y-2">
        {list.map((p, i) => (
          <li
            key={p.id}
            className={cn(
              "flex flex-wrap items-center gap-4 rounded-lg border border-ivory/10 p-3.5 transition-opacity",
              busyId === p.id && "opacity-60",
            )}
          >
            <OrderButtons
              first={i === 0}
              last={i === list.length - 1}
              onMove={(dir) => handleMove(p.id, dir)}
            />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ivory">{p.title || "Untitled Article"}</p>
              <p className="text-xs text-grey">
                /blog/{p.slug || "—"} · {p.category} · {p.readTime} · {p.publishedAt}
              </p>
            </div>
            <Link
              to="/blog/$slug"
              params={{ slug: p.slug || "preview" }}
              className="inline-flex items-center gap-1 text-xs text-grey hover:text-gold"
            >
              <ExternalLink className="h-3.5 w-3.5" /> View
            </Link>
            <label className="flex items-center gap-2 text-xs">
              Published
              <Toggle
                label="Published"
                checked={p.published}
                onChange={(v) => patch(p, { published: v })}
              />
            </label>
            <button
              type="button"
              onClick={() => patch(p, { featured: !p.featured })}
              aria-pressed={p.featured}
              className={cn("flex items-center gap-1 text-xs", p.featured ? "text-gold" : "text-grey")}
            >
              <Star className={cn("h-4 w-4", p.featured && "fill-current")} /> Featured
            </button>
            <button type="button" onClick={() => setEditing(p)} className={aBtnGhost}>
              <Pencil className="h-4 w-4" /> Edit
            </button>
            <button
              type="button"
              onClick={() => handleDelete(p)}
              className="rounded p-2 text-coral hover:bg-charcoal"
              aria-label={`Delete ${p.title}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>

      {editing && (
        <BlogEditor
          initial={editing}
          isNew={!posts.some((x) => x.id === editing.id)}
          onSaved={(saved, isNew) => {
            setPosts((prev) =>
              isNew ? [...prev, saved] : prev.map((x) => (x.id === saved.id ? saved : x)),
            );
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}

function BlogEditor({
  initial,
  isNew,
  onSaved,
  onClose,
}: {
  initial: BlogPost;
  isNew: boolean;
  onSaved: (post: BlogPost, isNew: boolean) => void;
  onClose: () => void;
}) {
  const [post, setPost] = useState<BlogPost>(initial);
  const [tagsRaw, setTagsRaw] = useState(initial.tags.join(", "));
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof BlogPost>(k: K, v: BlogPost[K]) =>
    setPost((prev) => ({ ...prev, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post.title.trim()) {
      toast.error("Article title is required");
      return;
    }
    const slug = slugify(post.slug || post.title);
    const tags = tagsRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const payload: BlogPost = {
      ...post,
      slug,
      tags,
      seoTitle: post.seoTitle?.trim() || post.title,
      seoDescription: post.seoDescription?.trim() || post.excerpt,
      updatedAt: new Date().toISOString(),
    };

    setSaving(true);
    try {
      const saved = await saveAdminPostFn({ data: payload });
      toast.success(isNew ? "Article published to MySQL" : "Article updated in MySQL");
      onSaved(saved, isNew);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save article");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Edit blog article"
    >
      <form
        onSubmit={save}
        className="h-full w-full max-w-2xl overflow-y-auto border-l border-ivory/10 bg-midnight p-6 text-ivory"
      >
        <div className="flex items-center justify-between border-b border-ivory/10 pb-4">
          <h2 className="font-display text-2xl">{isNew ? "New Blog Article" : "Edit Article"}</h2>
          <button type="button" onClick={onClose} className="rounded p-1.5 text-grey hover:text-ivory">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <AField label="Title">
            <input
              className={aInput}
              value={post.title}
              onChange={(e) => {
                const title = e.target.value;
                setPost((prev) => ({
                  ...prev,
                  title,
                  slug: isNew && !prev.slug ? slugify(title) : prev.slug,
                }));
              }}
              placeholder="e.g. Website Development Cost in India (2026)"
              required
            />
          </AField>

          <div className="grid gap-4 sm:grid-cols-2">
            <AField label="URL Slug">
              <input
                className={aInput}
                value={post.slug}
                onChange={(e) => set("slug", slugify(e.target.value))}
                placeholder="website-cost-india"
              />
            </AField>
            <AField label="Category">
              <input
                className={aInput}
                value={post.category}
                onChange={(e) => set("category", e.target.value)}
                placeholder="Web Design / Pricing / SEO"
              />
            </AField>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <AField label="Author">
              <input
                className={aInput}
                value={post.author}
                onChange={(e) => set("author", e.target.value)}
              />
            </AField>
            <AField label="Read Time">
              <input
                className={aInput}
                value={post.readTime}
                onChange={(e) => set("readTime", e.target.value)}
                placeholder="5 min read"
              />
            </AField>
            <AField label="Publish Date">
              <input
                type="date"
                className={aInput}
                value={post.publishedAt}
                onChange={(e) => set("publishedAt", e.target.value)}
              />
            </AField>
          </div>

          <AField label="Excerpt (Summary)">
            <textarea
              className={cn(aInput, "min-h-20")}
              value={post.excerpt}
              onChange={(e) => set("excerpt", e.target.value)}
              required
            />
          </AField>

          <AField label="Article Content (Use ## for headings, - for bullets)">
            <textarea
              className={cn(aInput, "min-h-64 font-mono text-xs leading-relaxed")}
              value={post.content}
              onChange={(e) => set("content", e.target.value)}
              required
            />
          </AField>

          <AField label="Tags (comma separated)">
            <input
              className={aInput}
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="Web Design, India, Startups"
            />
          </AField>

          <AField label="Cover Image URL (optional)">
            <div className="flex flex-wrap items-center gap-2">
              <input
                className={cn(aInput, "flex-1")}
                value={post.coverImage ?? ""}
                onChange={(e) => set("coverImage", e.target.value || undefined)}
                placeholder="/brand/scaleflow-social-card.png"
              />
              <UploadButton
                accept="image/*"
                label="Upload"
                onData={(url) => set("coverImage", url)}
              />
            </div>
          </AField>

          <div className="grid gap-4 sm:grid-cols-2">
            <AField label="SEO Title (optional)">
              <input
                className={aInput}
                value={post.seoTitle ?? ""}
                onChange={(e) => set("seoTitle", e.target.value)}
              />
            </AField>
            <AField label="SEO Description (optional)">
              <input
                className={aInput}
                value={post.seoDescription ?? ""}
                onChange={(e) => set("seoDescription", e.target.value)}
              />
            </AField>
          </div>

          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 text-sm">
              <Toggle
                label="Published"
                checked={post.published}
                onChange={(v) => set("published", v)}
              />
              Published
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Toggle
                label="Featured"
                checked={post.featured}
                onChange={(v) => set("featured", v)}
              />
              Featured
            </label>
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-3 border-t border-ivory/10 pt-4">
          <button type="button" onClick={onClose} className={aBtnGhost}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={aBtn}>
            {saving ? "Saving..." : isNew ? "Publish Article" : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
