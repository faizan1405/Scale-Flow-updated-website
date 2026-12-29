import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ExternalLink, Pencil, Plus, Star, Trash2, X } from "lucide-react";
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
  ConfirmDialog,
  OrderButtons,
  PageHead,
  SearchBar,
  SegmentedTabs,
  slugify,
  StatusPill,
  Toggle,
  UploadButton,
} from "@/components/admin/kit";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/blog")({
  loader: async () => getAdminPostsFn(),
  component: AdminBlog,
});

type BlogFilter = "all" | "live" | "hidden" | "featured";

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
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<BlogFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<BlogPost | null>(null);

  const list = useMemo(() => [...posts].sort((a, b) => a.order - b.order), [posts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return list.filter((p) => {
      if (filter === "live" && !p.published) return false;
      if (filter === "hidden" && p.published) return false;
      if (filter === "featured" && !p.featured) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q)
      );
    });
  }, [list, filter, search]);

  const canReorder = filter === "all" && search.trim() === "";

  const patch = async (post: BlogPost, p: Partial<BlogPost>) => {
    setBusyId(post.id);
    try {
      const saved = await saveAdminPostFn({ data: { ...post, ...p } });
      setPosts((prev) => prev.map((x) => (x.id === saved.id ? saved : x)));
      toast.success("Article updated");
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

  const confirmDelete = async () => {
    if (!toDelete) return;
    setBusyId(toDelete.id);
    try {
      await deleteAdminPostFn({ data: toDelete.id });
      setPosts((prev) => prev.filter((x) => x.id !== toDelete.id));
      toast.success("Article deleted");
      setToDelete(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <PageHead
        title="Blog Articles"
        desc="Write, edit, and publish articles for your website blog."
        action={
          <button
            type="button"
            className={aBtn}
            onClick={() => setEditing(blankPost(list.length + 1))}
          >
            <Plus className="h-4 w-4" /> New article
          </button>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedTabs
          value={filter}
          onChange={setFilter}
          items={[
            { id: "all", label: "All", count: list.length },
            { id: "live", label: "Live", count: list.filter((p) => p.published).length },
            { id: "hidden", label: "Hidden", count: list.filter((p) => !p.published).length },
            { id: "featured", label: "Featured", count: list.filter((p) => p.featured).length },
          ]}
        />
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search articles…"
          className="w-full sm:w-64"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">No articles found</p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search or write a new article.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {filtered.map((p, i) => (
            <li
              key={p.id}
              className={cn(
                "flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-opacity md:flex-row md:items-center md:justify-between",
                busyId === p.id && "opacity-60",
              )}
            >
              <div className="flex min-w-0 flex-1 items-center gap-3.5 md:min-w-[260px]">
                {canReorder && (
                  <OrderButtons
                    first={i === 0}
                    last={i === filtered.length - 1}
                    onMove={(dir) => handleMove(p.id, dir)}
                  />
                )}

                {p.coverImage && (
                  <img
                    src={p.coverImage}
                    alt={p.title}
                    className="h-14 w-24 shrink-0 rounded-lg border border-slate-200 object-cover"
                  />
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold leading-snug text-slate-900 sm:text-base">
                      {p.title || "Untitled Article"}
                    </p>
                    {p.featured && <StatusPill tone="gold">Featured</StatusPill>}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {p.category} · {p.readTime} · {p.publishedAt}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 md:shrink-0">
                <Toggle
                  label={`Publish ${p.title}`}
                  checked={p.published}
                  onChange={(v) => patch(p, { published: v })}
                  showText={{ on: "Live", off: "Hidden" }}
                />

                <button
                  type="button"
                  onClick={() => patch(p, { featured: !p.featured })}
                  aria-pressed={p.featured}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                    p.featured
                      ? "border-amber-300 bg-amber-50 text-amber-800"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900",
                  )}
                >
                  <Star className={cn("h-3.5 w-3.5", p.featured && "fill-current")} />
                  <span>Featured</span>
                </button>

                {p.published && p.slug && (
                  <Link
                    to="/blog/$slug"
                    params={{ slug: p.slug }}
                    title="View article"
                    aria-label={`View ${p.title}`}
                    className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:border-slate-400 hover:text-slate-900"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                )}

                <button type="button" onClick={() => setEditing(p)} className={aBtnGhost}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>

                <button
                  type="button"
                  onClick={() => setToDelete(p)}
                  className="cursor-pointer rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                  aria-label={`Delete ${p.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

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

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete “${toDelete?.title || "this article"}”?`}
        message="This permanently removes the article from your blog."
        confirmLabel="Delete article"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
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
      toast.success(isNew ? "Article published" : "Article updated");
      onSaved(saved, isNew);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save article");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Edit blog article"
      onClick={onClose}
    >
      <form
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white text-slate-900 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            {isNew ? "New Blog Article" : "Edit Article"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <AField label="Article title *">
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
            <AField label="Category">
              <input
                className={aInput}
                value={post.category}
                onChange={(e) => set("category", e.target.value)}
                placeholder="Web Design / Pricing / SEO"
              />
            </AField>
            <AField label="URL Slug" hint={`/blog/${post.slug || slugify(post.title)}`}>
              <input
                className={aInput}
                value={post.slug}
                onChange={(e) => set("slug", slugify(e.target.value))}
                placeholder="website-cost-india"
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

          <AField label="Cover Photo" hint="Shown at the top of the article and on the Blog card.">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              {post.coverImage && (
                <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-white">
                  <img
                    src={post.coverImage}
                    alt={post.title || "Cover preview"}
                    className="max-h-48 w-full object-cover"
                  />
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2.5">
                <UploadButton
                  accept="image/*"
                  label={post.coverImage ? "Replace photo" : "Upload photo"}
                  onDone={(ms) => ms[0] && set("coverImage", ms[0].url)}
                />
                {post.coverImage && (
                  <button
                    type="button"
                    onClick={() => set("coverImage", undefined)}
                    className="cursor-pointer rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    Remove photo
                  </button>
                )}
                <input
                  className={cn(aInput, "min-w-[180px] flex-1")}
                  value={post.coverImage ?? ""}
                  onChange={(e) => set("coverImage", e.target.value || undefined)}
                  placeholder="Or paste image URL (e.g. /blog/...)"
                />
              </div>
            </div>
          </AField>

          <AField label="Short summary (Excerpt)">
            <textarea
              className={cn(aInput, "min-h-20")}
              value={post.excerpt}
              onChange={(e) => set("excerpt", e.target.value)}
              required
            />
          </AField>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-800">
                Article Content (Use ## for headings, - for bullets)
              </span>
              <UploadButton
                accept="image/*"
                label="+ Insert photo in article"
                onDone={(ms) => {
                  const img = ms[0];
                  if (!img) return;
                  const alt = img.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
                  setPost((prev) => ({
                    ...prev,
                    content: `${prev.content.trim()}\n\n![${alt}](${img.url})\n`,
                  }));
                  toast.success("Photo inserted into article");
                }}
              />
            </div>
            <textarea
              className={cn(aInput, "min-h-60 font-mono text-xs leading-relaxed")}
              value={post.content}
              onChange={(e) => set("content", e.target.value)}
              required
            />
          </div>

          <AField label="Tags (comma separated)">
            <input
              className={aInput}
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="Web Design, India, Startups"
            />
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

          <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label className="flex items-center gap-3 text-sm text-slate-700">
              <Toggle
                label="Published"
                checked={post.published}
                onChange={(v) => set("published", v)}
              />
              Show on website
            </label>
            <label className="flex items-center gap-3 text-sm text-slate-700">
              <Toggle
                label="Featured"
                checked={post.featured}
                onChange={(v) => set("featured", v)}
              />
              Featured article
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button type="button" onClick={onClose} className={aBtnGhost}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={aBtn}>
            {saving ? "Saving…" : isNew ? "Publish Article" : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
