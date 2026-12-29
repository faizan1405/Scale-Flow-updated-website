import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ExternalLink, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { byOrder, uid, update, useDB } from "@/data/store";
import type { Testimonial } from "@/data/types";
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
  StatusPill,
  Toggle,
  UploadButton,
} from "@/components/admin/kit";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/testimonials")({
  component: AdminTestimonials,
});

type FilterMode = "all" | "live" | "hidden" | "featured";

const blankTestimonial = (order: number): Testimonial => ({
  id: `test-${uid()}`,
  clientName: "",
  role: "",
  company: "",
  quote: "",
  rating: 5,
  projectId: undefined,
  projectTitle: "",
  websiteUrl: "",
  categoryLabel: "",
  avatarUrl: undefined,
  featured: false,
  published: true,
  order,
  updatedAt: new Date().toISOString(),
});

function AdminTestimonials() {
  const db = useDB();
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterMode>("all");
  const [toDelete, setToDelete] = useState<Testimonial | null>(null);

  const list = useMemo(() => [...(db.testimonials ?? [])].sort(byOrder), [db.testimonials]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return list.filter((t) => {
      if (filter === "live" && !t.published) return false;
      if (filter === "hidden" && t.published) return false;
      if (filter === "featured" && !t.featured) return false;
      if (!q) return true;
      return (
        t.clientName.toLowerCase().includes(q) ||
        t.company.toLowerCase().includes(q) ||
        t.quote.toLowerCase().includes(q) ||
        (t.projectTitle ?? "").toLowerCase().includes(q)
      );
    });
  }, [list, filter, search]);

  const canReorder = filter === "all" && search.trim() === "";

  const patch = (id: string, p: Partial<Testimonial>) => {
    update((d) => ({
      ...d,
      testimonials: (d.testimonials ?? []).map((t) =>
        t.id === id ? { ...t, ...p, updatedAt: new Date().toISOString() } : t,
      ),
    }));
  };

  const move = (id: string, dir: -1 | 1) => {
    const i = list.findIndex((t) => t.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    const next = [...list];
    const a = next[i]!;
    const b = next[j]!;
    next[i] = { ...b, order: a.order };
    next[j] = { ...a, order: b.order };
    update((d) => ({ ...d, testimonials: next }));
    toast.success("Order updated");
  };

  return (
    <>
      <PageHead
        title="Testimonials"
        desc="Add, edit, feature, and publish verified client reviews displayed on the Testimonials page."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/testimonials" className={aBtnGhost}>
              <ExternalLink className="h-4 w-4" /> View page
            </Link>
            <button
              type="button"
              className={aBtn}
              onClick={() => setEditing(blankTestimonial(list.length + 1))}
            >
              <Plus className="h-4 w-4" /> Add testimonial
            </button>
          </div>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedTabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All", count: list.length },
            { value: "live", label: "Live", count: list.filter((t) => t.published).length },
            { value: "hidden", label: "Hidden", count: list.filter((t) => !t.published).length },
            {
              value: "featured",
              label: "Featured",
              count: list.filter((t) => t.featured).length,
            },
          ]}
        />
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search client, company, project..."
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            {list.length === 0 ? "No testimonials yet" : "No matching testimonials"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {list.length === 0
              ? "Click Add testimonial above to publish your first client review."
              : "Try clearing your search or filter."}
          </p>
          {list.length === 0 && (
            <button
              type="button"
              onClick={() => setEditing(blankTestimonial(1))}
              className={cn(aBtn, "mt-5")}
            >
              <Plus className="h-4 w-4" /> Add first testimonial
            </button>
          )}
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((t, idx) => (
            <li
              key={t.id}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-slate-300 md:flex-row md:items-center md:justify-between"
            >
              <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
                {canReorder && (
                  <OrderButtons
                    canUp={idx > 0}
                    canDown={idx < filtered.length - 1}
                    onUp={() => move(t.id, -1)}
                    onDown={() => move(t.id, 1)}
                  />
                )}

                {t.avatarUrl ? (
                  <img
                    src={t.avatarUrl}
                    alt={t.clientName}
                    className="h-12 w-12 shrink-0 rounded-full border border-slate-200 object-cover"
                  />
                ) : (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-amber-200 bg-amber-50 text-xs font-bold text-amber-800">
                    {(t.clientName || "SF").slice(0, 2).toUpperCase()}
                  </span>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                      {t.clientName}
                    </h2>
                    <StatusPill tone={t.published ? "live" : "draft"}>
                      {t.published ? "Live" : "Hidden"}
                    </StatusPill>
                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-600">
                      {t.rating || 5} <Star className="h-3.5 w-3.5 fill-current" />
                    </span>
                    {t.categoryLabel && (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {t.categoryLabel}
                      </span>
                    )}
                  </div>
                  {(t.role || t.company || t.projectTitle) && (
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {[t.role, t.company, t.projectTitle].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    “{t.quote}”
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 md:shrink-0">
                <Toggle
                  label={`Publish ${t.clientName}`}
                  checked={t.published}
                  onChange={(v) => {
                    patch(t.id, { published: v });
                    toast.success(
                      v ? `“${t.clientName}” is now live` : `“${t.clientName}” hidden from website`,
                    );
                  }}
                  showText={{ on: "Live", off: "Hidden" }}
                />

                <button
                  type="button"
                  onClick={() => {
                    patch(t.id, { featured: !t.featured });
                    toast.success(
                      !t.featured ? "Highlighted as featured" : "Removed featured highlight",
                    );
                  }}
                  aria-pressed={t.featured}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                    t.featured
                      ? "border-amber-300 bg-amber-50 text-amber-800"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900",
                  )}
                >
                  <Star className={cn("h-3.5 w-3.5", t.featured && "fill-current")} />
                  <span>Featured</span>
                </button>

                <button type="button" onClick={() => setEditing(t)} className={aBtnGhost}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>

                <button
                  type="button"
                  onClick={() => setToDelete(t)}
                  className="cursor-pointer rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                  aria-label={`Delete ${t.clientName}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <TestimonialEditor
          initial={editing}
          isNew={!list.some((x) => x.id === editing.id)}
          onClose={() => setEditing(null)}
        />
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete review by “${toDelete?.clientName || "this client"}”?`}
        message="This removes the testimonial from your website and admin panel."
        confirmLabel="Delete testimonial"
        onConfirm={() => {
          if (!toDelete) return;
          update((d) => ({
            ...d,
            testimonials: (d.testimonials ?? []).filter((x) => x.id !== toDelete.id),
          }));
          toast.success(`Deleted testimonial by ${toDelete.clientName}`);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}

function TestimonialEditor({
  initial,
  isNew,
  onClose,
}: {
  initial: Testimonial;
  isNew: boolean;
  onClose: () => void;
}) {
  const db = useDB();
  const [item, setItem] = useState<Testimonial>(initial);

  const set = <K extends keyof Testimonial>(k: K, v: Testimonial[K]) =>
    setItem((prev) => ({ ...prev, [k]: v }));

  const projects = useMemo(() => [...db.projects].sort(byOrder), [db.projects]);
  const categories = useMemo(
    () => new Map(db.categories.map((c) => [c.id, c.name])),
    [db.categories],
  );

  const handleProjectSelect = (projectId: string) => {
    const p = projects.find((x) => x.id === projectId);
    setItem((prev) => ({
      ...prev,
      projectId: projectId || undefined,
      projectTitle: p ? p.title : prev.projectTitle,
      websiteUrl: p?.liveUrl || prev.websiteUrl,
      categoryLabel: p ? categories.get(p.categoryId) || prev.categoryLabel : prev.categoryLabel,
    }));
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item.clientName.trim()) {
      toast.error("Client name is required");
      return;
    }
    if (!item.quote.trim()) {
      toast.error("Testimonial quote is required");
      return;
    }
    const next: Testimonial = {
      ...item,
      clientName: item.clientName.trim(),
      role: item.role.trim(),
      company: item.company.trim(),
      quote: item.quote.trim(),
      projectTitle: item.projectTitle?.trim() || undefined,
      websiteUrl: item.websiteUrl?.trim() || undefined,
      categoryLabel: item.categoryLabel?.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };

    update((d) => {
      const existing = d.testimonials ?? [];
      return {
        ...d,
        testimonials: existing.some((x) => x.id === next.id)
          ? existing.map((x) => (x.id === next.id ? next : x))
          : [...existing, next],
      };
    });
    toast.success(isNew ? "Testimonial added" : "Testimonial saved");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? "Add testimonial" : "Edit testimonial"}
      onClick={onClose}
    >
      <form
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white text-slate-900 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            {isNew ? "Add Testimonial" : "Edit Testimonial"}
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
          <div className="grid gap-4 sm:grid-cols-2">
            <AField label="Client name *">
              <input
                className={aInput}
                value={item.clientName}
                onChange={(e) => set("clientName", e.target.value)}
                placeholder="e.g. Rohan Mehta"
                required
              />
            </AField>
            <AField label="Star rating">
              <div className="flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => set("rating", n)}
                    aria-label={`${n} stars`}
                    className={cn(
                      "cursor-pointer p-0.5 transition-colors",
                      n <= item.rating ? "text-amber-500" : "text-slate-300 hover:text-amber-300",
                    )}
                  >
                    <Star className="h-5 w-5 fill-current" />
                  </button>
                ))}
                <span className="ml-2 text-xs font-medium text-slate-600">{item.rating}/5</span>
              </div>
            </AField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <AField label="Role / Designation">
              <input
                className={aInput}
                value={item.role}
                onChange={(e) => set("role", e.target.value)}
                placeholder="e.g. Founder & CEO"
              />
            </AField>
            <AField label="Company / Brand">
              <input
                className={aInput}
                value={item.company}
                onChange={(e) => set("company", e.target.value)}
                placeholder="e.g. Wristind"
              />
            </AField>
          </div>

          <AField label="Client quote / review *">
            <textarea
              className={cn(aInput, "min-h-[96px] py-2")}
              rows={4}
              value={item.quote}
              onChange={(e) => set("quote", e.target.value)}
              placeholder="Write what the client shared about working with Scale Flow..."
              required
            />
          </AField>

          <AField label="Link to portfolio project (optional)">
            <select
              className={aInput}
              value={item.projectId ?? ""}
              onChange={(e) => handleProjectSelect(e.target.value)}
            >
              <option value="">None / Custom project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </AField>

          <div className="grid gap-4 sm:grid-cols-2">
            <AField label="Project or website name">
              <input
                className={aInput}
                value={item.projectTitle ?? ""}
                onChange={(e) => set("projectTitle", e.target.value)}
                placeholder="e.g. Wristind Storefront"
              />
            </AField>
            <AField label="Category tag">
              <input
                className={aInput}
                value={item.categoryLabel ?? ""}
                onChange={(e) => set("categoryLabel", e.target.value)}
                placeholder="e.g. E-commerce, 3D Website"
              />
            </AField>
          </div>

          <AField label="Website URL (optional)">
            <input
              type="url"
              className={aInput}
              value={item.websiteUrl ?? ""}
              onChange={(e) => set("websiteUrl", e.target.value)}
              placeholder="https://..."
            />
          </AField>

          <AField label="Client photo or brand logo (optional)">
            <div className="flex flex-wrap items-center gap-3">
              {item.avatarUrl && (
                <img
                  src={item.avatarUrl}
                  alt={item.clientName || "Client avatar"}
                  className="h-14 w-14 rounded-full border border-slate-200 object-cover"
                />
              )}
              <UploadButton
                accept="image/*"
                label={item.avatarUrl ? "Replace photo" : "Upload photo"}
                onDone={(items) => items[0] && set("avatarUrl", items[0].url)}
              />
              {item.avatarUrl && (
                <button
                  type="button"
                  onClick={() => set("avatarUrl", undefined)}
                  className={aBtnGhost}
                >
                  Remove
                </button>
              )}
            </div>
            <input
              className={cn(aInput, "mt-2")}
              value={item.avatarUrl ?? ""}
              onChange={(e) => set("avatarUrl", e.target.value || undefined)}
              placeholder="Or paste image URL..."
            />
          </AField>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5">
            <Toggle
              label="Live on website"
              checked={item.published}
              onChange={(v) => set("published", v)}
              showText={{ on: "Live on /testimonials", off: "Hidden draft" }}
            />
            <button
              type="button"
              onClick={() => set("featured", !item.featured)}
              aria-pressed={item.featured}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                item.featured
                  ? "border-amber-300 bg-amber-50 text-amber-800"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
              )}
            >
              <Star className={cn("h-3.5 w-3.5", item.featured && "fill-current")} />
              Featured highlight
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button type="button" onClick={onClose} className={aBtnGhost}>
            Cancel
          </button>
          <button type="submit" className={aBtn}>
            {isNew ? "Save & Publish" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
