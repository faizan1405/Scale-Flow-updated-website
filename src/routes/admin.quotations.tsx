import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ExternalLink, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { byOrder, moveItem, uid, update, useDB } from "@/data/store";
import type { QuoteFeature, QuotePackage } from "@/data/types";
import {
  aBtn,
  aBtnGhost,
  AField,
  aInput,
  ConfirmDialog,
  fmtInr,
  OrderButtons,
  PageHead,
  SegmentedTabs,
  StatusPill,
  Toggle,
} from "@/components/admin/kit";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/quotations")({ component: Quotations });

type QuoteTab = "packages" | "features";

function Quotations() {
  const db = useDB();
  const [tab, setTab] = useState<QuoteTab>("packages");
  const [editingPkg, setEditingPkg] = useState<QuotePackage | null>(null);
  const [editingFeat, setEditingFeat] = useState<QuoteFeature | null>(null);
  const [deletePkg, setDeletePkg] = useState<QuotePackage | null>(null);
  const [deleteFeat, setDeleteFeat] = useState<QuoteFeature | null>(null);

  const pkgs = [...db.packages].sort(byOrder);
  const feats = [...db.features].sort(byOrder);

  const patchPkg = (id: string, patch: Partial<QuotePackage>) =>
    update((d) => ({
      ...d,
      packages: d.packages.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));

  const patchFeat = (id: string, patch: Partial<QuoteFeature>) =>
    update((d) => ({
      ...d,
      features: d.features.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));

  const blankPackage = (): QuotePackage => ({
    id: uid(),
    name: "",
    tagline: "",
    price: 25000,
    includedFeatureIds: [],
    enabled: true,
    order: db.packages.length + 1,
  });

  const blankFeature = (): QuoteFeature => ({
    id: uid(),
    name: "",
    description: "",
    price: 5000,
    availableFor: [],
    enabled: true,
    order: db.features.length + 1,
  });

  return (
    <>
      <PageHead
        title="Pricing & Quotes"
        desc="Set your website packages and optional add-ons shown on the Build Your Website calculator."
        action={
          <div className="flex flex-wrap gap-2">
            <Link to="/build-your-website" className={aBtnGhost}>
              <ExternalLink className="h-4 w-4" /> Preview calculator
            </Link>
            {tab === "packages" ? (
              <button className={aBtn} onClick={() => setEditingPkg(blankPackage())}>
                <Plus className="h-4 w-4" /> Add package
              </button>
            ) : (
              <button className={aBtn} onClick={() => setEditingFeat(blankFeature())}>
                <Plus className="h-4 w-4" /> Add feature
              </button>
            )}
          </div>
        }
      />

      <div className="mb-6">
        <SegmentedTabs
          value={tab}
          onChange={setTab}
          items={[
            { id: "packages", label: "Packages", count: pkgs.length },
            { id: "features", label: "Add-on Features", count: feats.length },
          ]}
        />
      </div>

      {tab === "packages" ? (
        <ul className="space-y-3">
          {pkgs.map((p, i) => (
            <li
              key={p.id}
              className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between"
            >
              <div className="flex min-w-0 flex-1 items-start gap-3.5 md:min-w-[260px]">
                <OrderButtons
                  first={i === 0}
                  last={i === pkgs.length - 1}
                  onMove={(dir) =>
                    update((d) => ({ ...d, packages: moveItem(d.packages, p.id, dir) }))
                  }
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-base font-semibold text-slate-900">
                      {p.name || "Untitled package"}
                    </p>
                    <StatusPill tone="gold">
                      {p.price === null ? "Custom Quote" : fmtInr(p.price)}
                    </StatusPill>
                    <span className="text-xs text-slate-500">
                      {p.includedFeatureIds.length} included
                    </span>
                  </div>
                  {p.tagline && <p className="mt-1 text-sm text-slate-600">{p.tagline}</p>}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 md:shrink-0">
                <Toggle
                  label={`Enable ${p.name}`}
                  checked={p.enabled}
                  onChange={(v) => {
                    patchPkg(p.id, { enabled: v });
                    toast.success(v ? `“${p.name}” enabled` : `“${p.name}” hidden`);
                  }}
                  showText={{ on: "Active", off: "Hidden" }}
                />

                <button type="button" onClick={() => setEditingPkg(p)} className={aBtnGhost}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>

                <button
                  type="button"
                  onClick={() => setDeletePkg(p)}
                  className="cursor-pointer rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                  aria-label={`Delete ${p.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="space-y-3">
          {feats.map((f, i) => (
            <li
              key={f.id}
              className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between"
            >
              <div className="flex min-w-0 flex-1 items-start gap-3.5 md:min-w-[260px]">
                <OrderButtons
                  first={i === 0}
                  last={i === feats.length - 1}
                  onMove={(dir) =>
                    update((d) => ({ ...d, features: moveItem(d.features, f.id, dir) }))
                  }
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-base font-semibold text-slate-900">
                      {f.name || "Untitled feature"}
                    </p>
                    <StatusPill tone="gold">
                      {f.price === null ? "Custom Quote" : `+ ${fmtInr(f.price)}`}
                    </StatusPill>
                    <span className="text-xs text-slate-500">
                      {f.availableFor.length === 0
                        ? "All packages"
                        : `${f.availableFor.length} package${f.availableFor.length > 1 ? "s" : ""}`}
                    </span>
                  </div>
                  {f.description && <p className="mt-1 text-sm text-slate-600">{f.description}</p>}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 md:shrink-0">
                <Toggle
                  label={`Enable ${f.name}`}
                  checked={f.enabled}
                  onChange={(v) => {
                    patchFeat(f.id, { enabled: v });
                    toast.success(v ? `“${f.name}” enabled` : `“${f.name}” hidden`);
                  }}
                  showText={{ on: "Active", off: "Hidden" }}
                />

                <button type="button" onClick={() => setEditingFeat(f)} className={aBtnGhost}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteFeat(f)}
                  className="cursor-pointer rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                  aria-label={`Delete ${f.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editingPkg && <PackageEditor initial={editingPkg} onClose={() => setEditingPkg(null)} />}
      {editingFeat && <FeatureEditor initial={editingFeat} onClose={() => setEditingFeat(null)} />}

      <ConfirmDialog
        open={Boolean(deletePkg)}
        title={`Delete “${deletePkg?.name}”?`}
        message="This removes the package from the quotation calculator."
        confirmLabel="Delete package"
        onConfirm={() => {
          if (!deletePkg) return;
          update((d) => ({
            ...d,
            packages: d.packages.filter((x) => x.id !== deletePkg.id),
          }));
          toast.success("Package deleted");
          setDeletePkg(null);
        }}
        onCancel={() => setDeletePkg(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteFeat)}
        title={`Delete “${deleteFeat?.name}”?`}
        message="This removes the add-on feature from the quotation calculator and any packages."
        confirmLabel="Delete feature"
        onConfirm={() => {
          if (!deleteFeat) return;
          update((d) => ({
            ...d,
            features: d.features.filter((x) => x.id !== deleteFeat.id),
            packages: d.packages.map((p) => ({
              ...p,
              includedFeatureIds: p.includedFeatureIds.filter((x) => x !== deleteFeat.id),
            })),
          }));
          toast.success("Feature deleted");
          setDeleteFeat(null);
        }}
        onCancel={() => setDeleteFeat(null)}
      />
    </>
  );
}

function PriceField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
}) {
  return (
    <AField label={label}>
      <div className="space-y-2.5">
        <div className="relative">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500">
            ₹
          </span>
          <input
            type="number"
            min={0}
            step={500}
            className={aInput + " pl-8"}
            disabled={value === null}
            value={value ?? ""}
            placeholder={value === null ? "Custom quote" : "0"}
            onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          />
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={value === null}
            onChange={(e) => onChange(e.target.checked ? null : 0)}
            className="rounded border-slate-300"
          />
          Show “Custom Quote” instead of a fixed price
        </label>
      </div>
    </AField>
  );
}

function PackageEditor({ initial, onClose }: { initial: QuotePackage; onClose: () => void }) {
  const db = useDB();
  const [p, setP] = useState<QuotePackage>(initial);
  const isNew = !db.packages.some((x) => x.id === p.id);
  const feats = [...db.features].sort(byOrder);

  const toggleFeature = (fid: string) =>
    setP({
      ...p,
      includedFeatureIds: p.includedFeatureIds.includes(fid)
        ? p.includedFeatureIds.filter((x) => x !== fid)
        : [...p.includedFeatureIds, fid],
    });

  const save = () => {
    if (!p.name.trim()) {
      toast.error("Please enter a package name");
      return;
    }
    update((d) => ({
      ...d,
      packages: isNew ? [...d.packages, p] : d.packages.map((x) => (x.id === p.id ? p : x)),
    }));
    toast.success("Package saved");
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? "Add package" : "Edit package"}
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white text-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            {isNew ? "New package" : p.name || "Edit package"}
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
          <AField label="Package name *">
            <input
              className={aInput}
              placeholder="e.g. Growth Website"
              value={p.name}
              onChange={(e) => setP({ ...p, name: e.target.value })}
            />
          </AField>

          <AField label="Short tagline">
            <input
              className={aInput}
              placeholder="e.g. Best for growing brands & bookings"
              value={p.tagline}
              onChange={(e) => setP({ ...p, tagline: e.target.value })}
            />
          </AField>

          <PriceField
            label="Starting price (₹)"
            value={p.price}
            onChange={(v) => setP({ ...p, price: v })}
          />

          <div>
            <p className="mb-2 text-sm font-medium text-slate-800">
              Included features ({p.includedFeatureIds.length} selected)
            </p>
            <div className="flex flex-wrap gap-2">
              {feats.map((f) => {
                const on = p.includedFeatureIds.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleFeature(f.id)}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                      on
                        ? "border-amber-400 bg-amber-50 text-amber-900"
                        : "border-slate-200 bg-white text-slate-600 hover:text-slate-900",
                    )}
                  >
                    {f.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label className="flex items-center gap-3 text-sm text-slate-700">
              <Toggle
                label="Enabled"
                checked={p.enabled}
                onChange={(v) => setP({ ...p, enabled: v })}
              />
              Show this package on the website
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button type="button" onClick={onClose} className={aBtnGhost}>
            Cancel
          </button>
          <button type="button" onClick={save} className={aBtn}>
            Save package
          </button>
        </div>
      </div>
    </div>
  );
}

function FeatureEditor({ initial, onClose }: { initial: QuoteFeature; onClose: () => void }) {
  const db = useDB();
  const [f, setF] = useState<QuoteFeature>(initial);
  const isNew = !db.features.some((x) => x.id === f.id);
  const pkgs = [...db.packages].sort(byOrder);

  const togglePackage = (pid: string) =>
    setF({
      ...f,
      availableFor: f.availableFor.includes(pid)
        ? f.availableFor.filter((x) => x !== pid)
        : [...f.availableFor, pid],
    });

  const save = () => {
    if (!f.name.trim()) {
      toast.error("Please enter a feature name");
      return;
    }
    update((d) => ({
      ...d,
      features: isNew ? [...d.features, f] : d.features.map((x) => (x.id === f.id ? f : x)),
    }));
    toast.success("Feature saved");
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? "Add feature" : "Edit feature"}
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white text-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            {isNew ? "New add-on feature" : f.name || "Edit feature"}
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
          <AField label="Feature name *">
            <input
              className={aInput}
              placeholder="e.g. WhatsApp Booking Bot"
              value={f.name}
              onChange={(e) => setF({ ...f, name: e.target.value })}
            />
          </AField>

          <AField label="Description">
            <textarea
              rows={2}
              className={aInput}
              placeholder="Short explanation for clients"
              value={f.description}
              onChange={(e) => setF({ ...f, description: e.target.value })}
            />
          </AField>

          <PriceField
            label="Add-on price (₹)"
            value={f.price}
            onChange={(v) => setF({ ...f, price: v })}
          />

          <div>
            <p className="mb-1 text-sm font-medium text-slate-800">Available for packages</p>
            <p className="mb-2.5 text-xs text-slate-500">
              {f.availableFor.length === 0
                ? "Currently available for ALL packages."
                : "Only shown for the selected packages below."}
            </p>
            <div className="flex flex-wrap gap-2">
              {pkgs.map((p) => {
                const on = f.availableFor.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => togglePackage(p.id)}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                      on
                        ? "border-amber-400 bg-amber-50 text-amber-900"
                        : "border-slate-200 bg-white text-slate-600 hover:text-slate-900",
                    )}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label className="flex items-center gap-3 text-sm text-slate-700">
              <Toggle
                label="Enabled"
                checked={f.enabled}
                onChange={(v) => setF({ ...f, enabled: v })}
              />
              Show this add-on on the website
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button type="button" onClick={onClose} className={aBtnGhost}>
            Cancel
          </button>
          <button type="button" onClick={save} className={aBtn}>
            Save feature
          </button>
        </div>
      </div>
    </div>
  );
}
