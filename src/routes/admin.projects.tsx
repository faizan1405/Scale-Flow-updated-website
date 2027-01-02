import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ExternalLink, Layers, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { byOrder, moveItem, uid, update, useDB } from "@/data/store";
import type { MockLayout, Project, ProjectKind } from "@/data/types";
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
import { SiteMock } from "@/components/site/SiteMock";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/projects")({ component: Projects });

type ProjectFilter = "all" | "live" | "hidden" | "featured";
type EditorTab = "essentials" | "media" | "story";

const blankProject = (order: number, categoryId: string): Project => ({
  id: uid(),
  slug: "",
  title: "",
  client: "",
  categoryId,
  summary: "",
  overview: "",
  context: "",
  goals: "",
  approach: "",
  capabilities: [],
  deliverables: [],
  tags: [],
  palette: { bg: "#151D2B", surface: "#242832", fg: "#F4F1EA", accent: "#C7A574" },
  layout: "editorial",
  screenshots: [],
  mobileScreenshots: [],
  extraCategoryIds: [],
  kind: "unverified",
  featured: false,
  published: true,
  order,
  sample: false,
  updatedAt: new Date().toISOString(),
});

function Projects() {
  const db = useDB();
  const [editing, setEditing] = useState<Project | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [toDelete, setToDelete] = useState<Project | null>(null);

  const allSorted = useMemo(() => [...db.projects].sort(byOrder), [db.projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allSorted.filter((p) => {
      if (filter === "live" && !p.published) return false;
      if (filter === "hidden" && p.published) return false;
      if (filter === "featured" && !p.featured) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q)
      );
    });
  }, [allSorted, filter, search]);

  const patch = (id: string, p: Partial<Project>) =>
    update((d) => ({
      ...d,
      projects: d.projects.map((x) =>
        x.id === id ? { ...x, ...p, updatedAt: new Date().toISOString() } : x,
      ),
    }));

  const defaultCatId = db.categories[0]?.id ?? "";
  const canReorder = filter === "all" && search.trim() === "";

  return (
    <>
      <PageHead
        title="Projects"
        desc="Add client work, upload screenshots, and choose which projects are live or featured on the homepage."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/admin/site" search={{ tab: "homepage" }} className={aBtnGhost}>
              <Layers className="h-4 w-4" /> Hero websites
            </Link>
            <button
              className={aBtn}
              onClick={() => setEditing(blankProject(db.projects.length + 1, defaultCatId))}
            >
              <Plus className="h-4 w-4" /> New project
            </button>
          </div>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedTabs
          value={filter}
          onChange={setFilter}
          items={[
            { id: "all", label: "All", count: allSorted.length },
            { id: "live", label: "Live", count: allSorted.filter((p) => p.published).length },
            { id: "hidden", label: "Hidden", count: allSorted.filter((p) => !p.published).length },
            {
              id: "featured",
              label: "Featured",
              count: allSorted.filter((p) => p.featured).length,
            },
          ]}
        />
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search projects…"
          className="w-full sm:w-64"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">No matching projects</p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search or create a new project.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {filtered.map((p, i) => {
            const catName =
              db.categories.find((c) => c.id === p.categoryId)?.name ?? "Uncategorized";
            const thumb = p.coverImage ?? p.screenshots[0];
            return (
              <li
                key={p.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-slate-300 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3.5 md:min-w-[260px]">
                  {canReorder && (
                    <OrderButtons
                      first={i === 0}
                      last={i === filtered.length - 1}
                      onMove={(dir) =>
                        update((d) => ({ ...d, projects: moveItem(d.projects, p.id, dir) }))
                      }
                    />
                  )}

                  <div className="h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                    {thumb ? (
                      <img src={thumb} alt={p.title} className="h-full w-full object-cover" />
                    ) : (
                      <SiteMock project={p} chrome={false} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                        {p.title || "Untitled project"}
                      </p>
                      {p.featured && <StatusPill tone="gold">Featured</StatusPill>}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {catName}
                      {p.client ? ` · ${p.client}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 md:shrink-0">
                  <Toggle
                    label={`Publish ${p.title}`}
                    checked={p.published}
                    onChange={(v) => {
                      patch(p.id, { published: v });
                      toast.success(v ? `“${p.title}” is now live` : `“${p.title}” hidden`);
                    }}
                    showText={{ on: "Live", off: "Hidden" }}
                  />

                  <button
                    type="button"
                    onClick={() => {
                      patch(p.id, { featured: !p.featured });
                      toast.success(
                        !p.featured
                          ? `“${p.title}” featured on homepage`
                          : `Removed “${p.title}” from featured`,
                      );
                    }}
                    aria-pressed={p.featured}
                    title={p.featured ? "Featured on homepage" : "Feature on homepage"}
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

                  {p.published && p.liveUrl && (
                    <a
                      href={p.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open live website"
                      aria-label={`Open ${p.title} live website`}
                      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:border-slate-400 hover:text-slate-900"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}

                  <button type="button" onClick={() => setEditing(p)} className={aBtnGhost}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => setToDelete(p)}
                    className="cursor-pointer rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                    aria-label={`Delete ${p.title}`}
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editing && <ProjectEditor initial={editing} onClose={() => setEditing(null)} />}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete “${toDelete?.title || "this project"}”?`}
        message="This will remove the project from your portfolio. This action cannot be undone."
        confirmLabel="Delete project"
        onConfirm={() => {
          if (!toDelete) return;
          update((d) => ({
            ...d,
            projects: d.projects.filter((x) => x.id !== toDelete.id),
          }));
          toast.success(`Deleted “${toDelete.title}”`);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}

function ProjectEditor({ initial, onClose }: { initial: Project; onClose: () => void }) {
  const db = useDB();
  const [p, setP] = useState<Project>(initial);
  const [tab, setTab] = useState<EditorTab>("essentials");
  const isNew = !db.projects.some((x) => x.id === p.id);

  const textField = (k: keyof Project) => ({
    value: (p[k] as string) ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setP({ ...p, [k]: e.target.value }),
  });

  const listField = (k: "capabilities" | "deliverables" | "tags") => ({
    value: p[k].join(", "),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setP({
        ...p,
        [k]: e.target.value
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      }),
  });

  const save = () => {
    const slug = slugify(p.slug || p.title);
    if (!p.title.trim()) {
      setTab("essentials");
      toast.error("Please enter a project name");
      return;
    }
    if (db.projects.some((x) => x.slug === slug && x.id !== p.id)) {
      setTab("story");
      toast.error("Another project already uses that page link (slug)");
      return;
    }
    if (p.liveUrl && !/^https?:\/\//.test(p.liveUrl)) {
      setTab("essentials");
      toast.error("Live website URL must start with https:// or http://");
      return;
    }
    const next: Project = { ...p, slug, sample: false, updatedAt: new Date().toISOString() };
    const ok = update((d) => ({
      ...d,
      projects: isNew ? [...d.projects, next] : d.projects.map((x) => (x.id === p.id ? next : x)),
    }));
    toast[ok ? "success" : "error"](ok ? "Project saved" : "Could not save project");
    onClose();
  };

  const ScreenshotGrid = ({ k }: { k: "screenshots" | "mobileScreenshots" }) => (
    <div className="flex flex-wrap items-center gap-3">
      {p[k].map((src, i) => (
        <div
          key={i}
          className="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
        >
          <img src={src} alt="" className="h-20 w-32 object-cover" />
          <button
            type="button"
            onClick={() => setP({ ...p, [k]: p[k].filter((_, j) => j !== i) })}
            className="absolute right-1 top-1 cursor-pointer rounded-full bg-white/95 p-1 text-rose-600 shadow hover:bg-rose-600 hover:text-white"
            aria-label="Remove image"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
      <UploadButton
        accept="image/*"
        multiple
        label={p[k].length ? "Add more" : "Upload images"}
        onDone={(m) => setP((s) => ({ ...s, [k]: [...s[k], ...m.map((x) => x.url)] }))}
      />
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? "New project" : "Edit project"}
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white text-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="border-b border-slate-200 px-6 py-5">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-display truncate text-2xl font-semibold text-slate-900">
                {isNew ? "Add new project" : p.title || "Edit project"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Fill in Essentials to publish quickly. Photos & Details can be updated anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4">
            <SegmentedTabs
              value={tab}
              onChange={setTab}
              items={[
                { id: "essentials", label: "1. Essentials" },
                {
                  id: "media",
                  label: "2. Photos & Video",
                  count:
                    (p.coverImage ? 1 : 0) +
                    p.screenshots.length +
                    p.mobileScreenshots.length +
                    (p.videoUrl ? 1 : 0),
                },
                { id: "story", label: "3. Details & Style" },
              ]}
            />
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {tab === "essentials" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <AField label="Project name *" className="sm:col-span-2">
                  <input
                    className={aInput}
                    placeholder="e.g. Velvet Roasters Coffee Shop"
                    {...textField("title")}
                  />
                </AField>

                <AField label="Primary category">
                  <select className={aInput} {...textField("categoryId")}>
                    {db.categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </AField>

                <AField label="Client name (optional)">
                  <input
                    className={aInput}
                    placeholder="e.g. Velvet Roasters"
                    {...textField("client")}
                  />
                </AField>

                <AField
                  label="One-line summary"
                  className="sm:col-span-2"
                  hint="Short description visitors see on your portfolio card."
                >
                  <input
                    className={aInput}
                    placeholder="e.g. Luxury specialty coffee store with custom brew subscriptions"
                    {...textField("summary")}
                  />
                </AField>

                <AField label="Live website link (optional)">
                  <input
                    className={aInput}
                    placeholder="https://example.com"
                    {...textField("liveUrl")}
                  />
                </AField>

                <AField label="Project badge">
                  <select
                    className={aInput}
                    value={p.kind ?? "unverified"}
                    onChange={(e) => setP({ ...p, kind: e.target.value as ProjectKind })}
                  >
                    <option value="unverified">No label</option>
                    <option value="client">Client work</option>
                    <option value="concept">Concept</option>
                  </select>
                </AField>
              </div>

              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">Visibility on website</p>
                <div className="flex flex-wrap gap-6 pt-1">
                  <label className="flex items-center gap-3 text-sm text-slate-700">
                    <Toggle
                      label="Published"
                      checked={p.published}
                      onChange={(v) => setP({ ...p, published: v })}
                    />
                    Show on website
                  </label>
                  <label className="flex items-center gap-3 text-sm text-slate-700">
                    <Toggle
                      label="Featured"
                      checked={p.featured}
                      onChange={(v) => setP({ ...p, featured: v })}
                    />
                    Feature on homepage
                  </label>
                </div>
              </div>
            </>
          )}

          {tab === "media" && (
            <div className="space-y-6">
              <AField
                label="Main cover photo"
                hint="Shown as the main thumbnail on the portfolio grid."
              >
                <div className="flex flex-wrap items-center gap-4">
                  {p.coverImage && (
                    <img
                      src={p.coverImage}
                      alt=""
                      className="h-24 w-36 rounded-lg border border-slate-200 object-cover"
                    />
                  )}
                  <UploadButton
                    accept="image/*"
                    label={p.coverImage ? "Replace cover" : "Upload cover"}
                    onDone={(ms) => ms[0] && setP((s) => ({ ...s, coverImage: ms[0]!.url }))}
                  />
                  {p.coverImage && (
                    <button
                      type="button"
                      className="cursor-pointer text-xs font-medium text-rose-600 hover:underline"
                      onClick={() => setP({ ...p, coverImage: undefined })}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </AField>

              <AField label="Desktop screenshots" hint="Shown inside the desktop browser showcase.">
                <ScreenshotGrid k="screenshots" />
              </AField>

              <AField label="Mobile screenshots" hint="Shown in the phone preview frame.">
                <ScreenshotGrid k="mobileScreenshots" />
              </AField>

              <AField label="Walkthrough video (MP4 / WebM)">
                <div className="flex flex-wrap items-center gap-3">
                  <UploadButton
                    accept="video/mp4,video/webm"
                    label={p.videoUrl ? "Replace video" : "Upload video"}
                    onDone={(ms) => ms[0] && setP((s) => ({ ...s, videoUrl: ms[0]!.url }))}
                  />
                  {p.videoUrl && (
                    <>
                      <span className="text-xs font-medium text-emerald-700">Video attached</span>
                      <button
                        type="button"
                        className="cursor-pointer text-xs font-medium text-rose-600 hover:underline"
                        onClick={() => setP({ ...p, videoUrl: undefined })}
                      >
                        Remove video
                      </button>
                    </>
                  )}
                </div>
              </AField>
            </div>
          )}

          {tab === "story" && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <AField label="Overview" className="sm:col-span-2">
                  <textarea
                    rows={3}
                    className={aInput}
                    placeholder="What did you build and why does it matter?"
                    {...textField("overview")}
                  />
                </AField>
                <AField label="Business context">
                  <textarea rows={3} className={aInput} {...textField("context")} />
                </AField>
                <AField label="Goals">
                  <textarea rows={3} className={aInput} {...textField("goals")} />
                </AField>
                <AField label="Design approach" className="sm:col-span-2">
                  <textarea rows={2} className={aInput} {...textField("approach")} />
                </AField>
                <AField label="What you did (comma separated)">
                  <input
                    className={aInput}
                    placeholder="UI Design, React, Motion"
                    {...listField("capabilities")}
                  />
                </AField>
                <AField label="Deliverables (comma separated)">
                  <input
                    className={aInput}
                    placeholder="Custom Website, Booking Flow"
                    {...listField("deliverables")}
                  />
                </AField>
                <AField label="Search tags (comma separated)" className="sm:col-span-2">
                  <input
                    className={aInput}
                    placeholder="luxury, ecommerce, booking"
                    {...listField("tags")}
                  />
                </AField>
              </div>

              <AField label="Also show in these categories">
                <div className="flex flex-wrap gap-2">
                  {db.categories
                    .filter((c) => c.id !== p.categoryId)
                    .map((c) => {
                      const on = (p.extraCategoryIds ?? []).includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          aria-pressed={on}
                          onClick={() =>
                            setP({
                              ...p,
                              extraCategoryIds: on
                                ? (p.extraCategoryIds ?? []).filter((x) => x !== c.id)
                                : [...(p.extraCategoryIds ?? []), c.id],
                            })
                          }
                          className={cn(
                            "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                            on
                              ? "border-amber-400 bg-amber-50 text-amber-900"
                              : "border-slate-200 bg-white text-slate-600 hover:text-slate-900",
                          )}
                        >
                          {c.name}
                        </button>
                      );
                    })}
                </div>
              </AField>

              <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
                <AField label="Fallback preview layout" hint="Used only if no photos are uploaded.">
                  <select
                    className={aInput}
                    value={p.layout}
                    onChange={(e) => setP({ ...p, layout: e.target.value as MockLayout })}
                  >
                    {["editorial", "shop", "studio", "app", "catalogue", "landing"].map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </select>
                </AField>
                <AField label="Page link (slug)" hint={`/work/${slugify(p.slug || p.title)}`}>
                  <input className={aInput} {...textField("slug")} placeholder="auto-generated" />
                </AField>
                <AField label="Theme colours" className="sm:col-span-2">
                  <div className="flex flex-wrap items-center gap-4">
                    {(
                      [
                        ["bg", "Background"],
                        ["surface", "Surface"],
                        ["fg", "Text"],
                        ["accent", "Accent"],
                      ] as const
                    ).map(([k, label]) => (
                      <label key={k} className="flex items-center gap-2 text-xs text-slate-700">
                        <input
                          type="color"
                          aria-label={`${label} colour`}
                          value={p.palette[k]}
                          onChange={(e) =>
                            setP({ ...p, palette: { ...p.palette, [k]: e.target.value } })
                          }
                          className="h-8 w-10 cursor-pointer rounded border border-slate-300 bg-white"
                        />
                        {label}
                      </label>
                    ))}
                    <label className="flex items-center gap-2 text-xs text-slate-700">
                      <input
                        type="color"
                        aria-label="Glow colour"
                        value={p.ambient ?? p.palette.accent}
                        onChange={(e) => setP({ ...p, ambient: e.target.value })}
                        className="h-8 w-10 cursor-pointer rounded border border-slate-300 bg-white"
                      />
                      Glow
                    </label>
                  </div>
                </AField>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <div className="text-xs">
            {tab === "essentials" && (
              <button
                type="button"
                onClick={() => setTab("media")}
                className="cursor-pointer font-semibold text-amber-800 hover:underline"
              >
                Next: Photos & Video →
              </button>
            )}
            {tab === "media" && (
              <button
                type="button"
                onClick={() => setTab("story")}
                className="cursor-pointer font-semibold text-amber-800 hover:underline"
              >
                Next: Details & Style →
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className={aBtnGhost}>
              Cancel
            </button>
            <button type="button" onClick={save} className={aBtn}>
              Save project
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
