import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { update, useDB } from "@/data/store";
import type { Settings as S } from "@/data/types";
import {
  aBtn,
  aBtnGhost,
  ACard,
  AField,
  aInput,
  PageHead,
  SegmentedTabs,
  UploadButton,
} from "@/components/admin/kit";
import { normalizePhone } from "@/lib/quote";

export const Route = createFileRoute("/admin/settings")({ component: Settings });

type SettingsTab = "general" | "homepage";

function Settings() {
  const db = useDB();
  const [tab, setTab] = useState<SettingsTab>("general");
  const [s, setS] = useState<S>(db.settings);

  useEffect(() => setS(db.settings), [db.settings]);

  const dirty = JSON.stringify(s) !== JSON.stringify(db.settings);

  const f = (k: keyof S) => ({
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
            { id: "homepage", label: "Homepage & Google SEO" },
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
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Homepage text & showreel
            </h2>
            <div className="mt-5 space-y-5">
              <AField label="Main headline">
                <input className={aInput} {...f("heroHeadline")} />
              </AField>
              <AField label="Supporting paragraph">
                <textarea rows={3} className={aInput} {...f("heroSub")} />
              </AField>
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
