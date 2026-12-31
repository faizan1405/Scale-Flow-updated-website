import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Check, Layers, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { byOrder, update, useDB } from "@/data/store";
import type { Project, Settings as S } from "@/data/types";
import {
  aBtn,
  aBtnGhost,
  ACard,
  AField,
  aInput,
  OrderButtons,
  PageHead,
  SegmentedTabs,
  UploadButton,
} from "@/components/admin/kit";
import { SiteMock } from "@/components/site/SiteMock";
import { normalizePhone } from "@/lib/quote";

type SettingsTab = "general" | "homepage";

export const Route = createFileRoute("/admin/settings")({
  validateSearch: (search: Record<string, unknown>): { tab?: SettingsTab } =>
    search["tab"] === "homepage" ? { tab: "homepage" } : {},
  component: Settings,
});

type StringSettingKey = Exclude<keyof S, "heroProjectIds">;

function Settings() {
  const db = useDB();
  const { tab: searchTab } = Route.useSearch();
  const [tab, setTab] = useState<SettingsTab>(searchTab ?? "general");
  const [s, setS] = useState<S>(db.settings);

  useEffect(() => setS(db.settings), [db.settings]);
  useEffect(() => {
    if (searchTab) setTab(searchTab);
  }, [searchTab]);

  const dirty = JSON.stringify(s) !== JSON.stringify(db.settings);

  const publishedProjects = useMemo(
    () => db.projects.filter((p) => p.published).sort(byOrder),
    [db.projects],
  );
  const projectById = useMemo(
    () => new Map(publishedProjects.map((p) => [p.id, p])),
    [publishedProjects],
  );

  // Default fallback matching homepage Hero behavior when custom heroProjectIds is not set.
  const defaultHeroIds = useMemo(() => {
    const featured = publishedProjects.filter((p) => p.featured);
    const pool = featured.length ? featured : publishedProjects;
    return pool.slice(0, 4).map((p) => p.id);
  }, [publishedProjects]);

  const customHeroActive = Boolean(s.heroProjectIds && s.heroProjectIds.length > 0);
  const heroIds = useMemo(() => {
    const baseIds = customHeroActive ? s.heroProjectIds! : defaultHeroIds;
    return baseIds.filter((id) => projectById.has(id)).slice(0, 4);
  }, [customHeroActive, s.heroProjectIds, defaultHeroIds, projectById]);

  const availableToAdd = useMemo(
    () => publishedProjects.filter((p) => !heroIds.includes(p.id)),
    [publishedProjects, heroIds],
  );

  const setHeroIds = (nextIds: string[] | undefined) =>
    setS((prev) => ({
      ...prev,
      heroProjectIds: nextIds && nextIds.length > 0 ? nextIds.slice(0, 4) : undefined,
    }));

  const moveHero = (idx: number, dir: -1 | 1) => {
    const next = [...heroIds];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target]!, next[idx]!];
    setHeroIds(next);
  };

  const replaceHeroSlot = (idx: number, nextId: string) => {
    if (!nextId) return;
    const next = [...heroIds];
    const existingAt = next.indexOf(nextId);
    if (existingAt >= 0 && existingAt !== idx) {
      [next[idx], next[existingAt]] = [next[existingAt]!, next[idx]!];
    } else {
      next[idx] = nextId;
    }
    setHeroIds(next);
  };

  const removeHeroSlot = (idx: number) => {
    const next = heroIds.filter((_, i) => i !== idx);
    if (next.length === 0) {
      toast.error("Keep at least 1 website in the Homepage Hero.");
      return;
    }
    setHeroIds(next);
  };

  const addHeroSlot = (id: string) => {
    if (!id || heroIds.includes(id) || heroIds.length >= 4) return;
    setHeroIds([...heroIds, id]);
  };

  const f = (k: StringSettingKey) => ({
    value: s[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setS({ ...s, [k]: e.target.value }),
  });

  const save = () => {
    const digits = normalizePhone(s.whatsapp);
    if (digits.length < 10) {
      toast.error("WhatsApp number needs a country code, e.g. 919876543210");
      return;
    }
    update((d) => ({ ...d, settings: { ...s, whatsapp: digits } }));
    toast.success("Settings saved");
  };

  return (
    <>
      <PageHead
        title="Settings"
        desc="Update your WhatsApp contact, brand details, homepage text, and Google SEO preview."
        action={
          <button onClick={save} className={aBtn} disabled={!dirty}>
            <Check className="h-4 w-4" /> {dirty ? "Save changes" : "Saved"}
          </button>
        }
      />

      <div className="mb-6">
        <SegmentedTabs
          value={tab}
          onChange={setTab}
          items={[
            { id: "general", label: "Contact & Brand" },
            { id: "homepage", label: "Homepage Hero & SEO" },
          ]}
        />
      </div>

      {tab === "general" && (
        <div className="space-y-6">
          <ACard>
            <h2 className="font-display text-xl font-semibold text-slate-900">Contact details</h2>
            <p className="mt-1 text-sm text-slate-600">
              Used across WhatsApp inquiry buttons, PDF quotations, and your website footer.
            </p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <AField
                label="WhatsApp number"
                hint="Include country code without + (e.g. 919876543210)."
              >
                <input className={aInput} inputMode="tel" {...f("whatsapp")} />
              </AField>
              <AField label="Brand name">
                <input className={aInput} {...f("brandName")} />
              </AField>
              <AField label="Contact email">
                <input
                  className={aInput}
                  type="email"
                  {...f("email")}
                  placeholder="business@joinscaleflow.in"
                />
              </AField>
              <AField label="Office address / City">
                <input className={aInput} {...f("location")} placeholder="New Delhi, India" />
              </AField>
            </div>
          </ACard>

          <ACard>
            <h2 className="font-display text-xl font-semibold text-slate-900">Brand logos</h2>
            <p className="mt-1 text-sm text-slate-600">
              Active brand marks currently used on your website.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
                <img
                  src="/brand/scaleflow-mark-light.png"
                  alt="ScaleFlow Emblem"
                  className="mx-auto h-10 w-auto object-contain"
                />
                <p className="mt-2 text-xs font-medium text-slate-700">Emblem Mark</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
                <img
                  src="/brand/scaleflow-horizontal-full-light.png"
                  alt="ScaleFlow Full Horizontal"
                  className="mx-auto h-10 w-auto object-contain"
                />
                <p className="mt-2 text-xs font-medium text-slate-700">Horizontal Lockup</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
                <img
                  src="/favicon.png"
                  alt="App Icon"
                  className="mx-auto h-10 w-10 rounded-md object-contain"
                />
                <p className="mt-2 text-xs font-medium text-slate-700">Website Icon</p>
              </div>
            </div>
          </ACard>
        </div>
      )}

      {tab === "homepage" && (
        <div className="space-y-6">
          <ACard>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-slate-900">
                  <Layers className="h-5 w-5 text-amber-700" />
                  Homepage Hero Websites (up to 4)
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Choose and reorder the websites displayed in the layered Hero showcase at the top
                  of your homepage.
                </p>
              </div>
              {customHeroActive && (
                <button type="button" onClick={() => setHeroIds(undefined)} className={aBtnGhost}>
                  <RotateCcw className="h-3.5 w-3.5" /> Use default featured order
                </button>
              )}
            </div>

            <ul className="mt-5 space-y-2.5">
              {heroIds.map((id, idx) => {
                const proj = projectById.get(id) as Project | undefined;
                if (!proj) return null;
                const thumb = proj.coverImage ?? proj.screenshots[0];
                return (
                  <li
                    key={id + idx}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <OrderButtons
                        first={idx === 0}
                        last={idx === heroIds.length - 1}
                        onMove={(d) => moveHero(idx, d)}
                      />
                      <span className="w-6 shrink-0 text-center font-mono text-xs font-semibold text-slate-500">
                        0{idx + 1}
                      </span>
                      <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={proj.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <SiteMock project={proj} chrome={false} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <select
                          aria-label={`Hero slot ${idx + 1}`}
                          className={aInput}
                          value={id}
                          onChange={(e) => replaceHeroSlot(idx, e.target.value)}
                        >
                          {publishedProjects.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeHeroSlot(idx)}
                      className="inline-flex cursor-pointer items-center gap-1 self-end rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 sm:self-auto"
                      aria-label={`Remove ${proj.title} from Hero`}
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </li>
                );
              })}
            </ul>

            {heroIds.length < 4 && availableToAdd.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Plus className="h-4 w-4 text-slate-500" />
                <select
                  aria-label="Add website to Hero"
                  className={aInput + " max-w-sm"}
                  value=""
                  onChange={(e) => addHeroSlot(e.target.value)}
                >
                  <option value="">+ Add another website to Hero…</option>
                  {availableToAdd.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <p className="mt-3 text-xs text-slate-500">
              {customHeroActive
                ? "Custom Hero selection active — click Save changes above to update your live homepage."
                : "Currently using the top 4 Featured projects automatically. Selecting or reordering above overrides that list."}
            </p>
          </ACard>

          <ACard>
            <h2 className="font-display text-xl font-semibold text-slate-900">Homepage showreel</h2>
            <div className="mt-5 space-y-5">
              <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600">
                Homepage heading, numbers, FAQ and pricing cards are edited in{" "}
                <Link to="/admin/site" className="font-semibold text-slate-900 underline">
                  Website Content
                </Link>
                .
              </p>
              <AField
                label="Showreel video link"
                hint="Paste a hosted MP4/WebM video URL, or upload a clip."
              >
                <div className="flex flex-wrap gap-2">
                  <input
                    className={aInput + " min-w-[200px] flex-1"}
                    {...f("showreelUrl")}
                    placeholder="https://…/showreel.mp4"
                  />
                  <UploadButton
                    accept="video/mp4,video/webm"
                    label="Upload video"
                    onDone={(ms) => ms[0] && setS({ ...s, showreelUrl: ms[0].url })}
                  />
                </div>
              </AField>
            </div>
          </ACard>

          <ACard>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Google search preview (SEO)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              How your website title and summary appear when shared or searched.
            </p>
            <div className="mt-5 space-y-5">
              <AField label="Page title">
                <input className={aInput} {...f("seoTitle")} />
              </AField>
              <AField label="Short description">
                <textarea rows={3} className={aInput} {...f("seoDescription")} />
              </AField>
            </div>
          </ACard>
        </div>
      )}

      {dirty && (
        <div className="sticky bottom-4 mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-300 bg-white px-5 py-3.5 shadow-xl">
          <p className="text-sm font-medium text-slate-900">You have unsaved changes.</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setS(db.settings)} className={aBtnGhost}>
              Discard
            </button>
            <button type="button" onClick={save} className={aBtn}>
              <Check className="h-4 w-4" /> Save changes
            </button>
          </div>
        </div>
      )}
    </>
  );
}
