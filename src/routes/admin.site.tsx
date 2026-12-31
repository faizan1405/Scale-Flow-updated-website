import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Check, ExternalLink, Eye, EyeOff, Plus, RotateCcw, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { update, uid, useDB } from "@/data/store";
import { siteDefaults } from "@/data/site-defaults";
import type { SiteContent, SiteFaq } from "@/data/types";
import {
  aBtn,
  aBtnDanger,
  aBtnGhost,
  ACard,
  AField,
  aInput,
  OrderButtons,
  PageHead,
  SegmentedTabs,
} from "@/components/admin/kit";
import { formatINR } from "@/lib/quote";
import { cn } from "@/lib/utils";

type Tab = "homepage" | "pricing" | "faqs" | "why" | "process" | "contact";
const TABS: Tab[] = ["homepage", "pricing", "faqs", "why", "process", "contact"];

export const Route = createFileRoute("/admin/site")({
  validateSearch: (search: Record<string, unknown>): { tab?: Tab } =>
    TABS.includes(search["tab"] as Tab) ? { tab: search["tab"] as Tab } : {},
  component: SiteContentAdmin,
});

function move<T>(list: T[], i: number, d: -1 | 1): T[] {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j]!, next[i]!];
  return next;
}

function SiteContentAdmin() {
  const db = useDB();
  const { tab: searchTab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const tab: Tab = searchTab ?? "homepage";
  const [d, setD] = useState<SiteContent>(db.site);
  useEffect(() => setD(db.site), [db.site]);
  const dirty = JSON.stringify(d) !== JSON.stringify(db.site);

  const save = () => {
    const ok = update((x) => ({ ...x, site: d }));
    if (ok) toast.success("Saved — your website is updated.");
    else toast.error("Could not save. Please try again.");
  };
  const set = <K extends keyof SiteContent>(k: K, v: SiteContent[K]) =>
    setD((p) => ({ ...p, [k]: v }));

  const resetTab = () => {
    const map: Record<Tab, (keyof SiteContent)[]> = {
      homepage: ["hero", "stats", "rating", "repeatClientsLabel"],
      pricing: ["pricingCards"],
      faqs: ["homeFaqs", "pricingFaqs"],
      why: ["compare"],
      process: ["process"],
      contact: ["contact"],
    };
    setD((p) => {
      const next = { ...p } as Record<string, unknown>;
      for (const k of map[tab]) next[k] = siteDefaults[k];
      return next as unknown as SiteContent;
    });
    toast("Default text restored for this tab — click Save to publish.");
  };

  return (
    <div>
      <PageHead
        title="Website Content"
        desc="Edit the text on your homepage, pricing page and contact details. Changes go live when you click Save."
        action={
          <div className="flex flex-wrap gap-2">
            <a href="/" target="_blank" rel="noopener noreferrer" className={aBtnGhost}>
              <ExternalLink className="h-4 w-4" /> View website
            </a>
            <button className={aBtn} disabled={!dirty} onClick={save}>
              <Check className="h-4 w-4" /> {dirty ? "Save changes" : "Saved"}
            </button>
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs<Tab>
          value={tab}
          onChange={(t) => navigate({ search: { tab: t }, replace: true })}
          items={[
            { id: "homepage", label: "Homepage" },
            { id: "pricing", label: "Pricing cards" },
            { id: "faqs", label: "FAQ" },
            { id: "why", label: "Why Scale Flow" },
            { id: "process", label: "How we work" },
            { id: "contact", label: "Contact & social" },
          ]}
        />
        <button className={aBtnGhost} onClick={resetTab}>
          <RotateCcw className="h-4 w-4" /> Restore default text
        </button>
      </div>

      {dirty && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          You have unsaved changes.
          <span className="flex gap-2">
            <button className={aBtnGhost} onClick={() => setD(db.site)}>
              Discard
            </button>
            <button className={aBtn} onClick={save}>
              Save changes
            </button>
          </span>
        </div>
      )}

      {tab === "homepage" && <HomepageTab d={d} set={set} />}
      {tab === "pricing" && <PricingTab d={d} set={set} />}
      {tab === "faqs" && (
        <div className="grid gap-5 xl:grid-cols-2">
          <FaqEditor title="Homepage FAQ" items={d.homeFaqs} onChange={(v) => set("homeFaqs", v)} />
          <FaqEditor
            title="Pricing page FAQ"
            items={d.pricingFaqs}
            onChange={(v) => set("pricingFaqs", v)}
          />
        </div>
      )}
      {tab === "why" && <WhyTab d={d} set={set} />}
      {tab === "process" && <ProcessTab d={d} set={set} />}
      {tab === "contact" && <ContactTab d={d} set={set} />}
    </div>
  );
}

type TabProps = {
  d: SiteContent;
  set: <K extends keyof SiteContent>(k: K, v: SiteContent[K]) => void;
};

function Row({
  children,
  index,
  total,
  onMove,
  onRemove,
  label,
}: {
  children: ReactNode;
  index: number;
  total: number;
  onMove: (d: -1 | 1) => void;
  onRemove: () => void;
  label: string;
}) {
  return (
    <li className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label} {index + 1}
        </span>
        <span className="flex gap-1">
          <OrderButtons onMove={onMove} first={index === 0} last={index === total - 1} />
          <button
            type="button"
            className={aBtnDanger + " !px-2.5 !py-1.5"}
            onClick={onRemove}
            aria-label={`Delete ${label} ${index + 1}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </span>
      </div>
      <div className="space-y-3">{children}</div>
    </li>
  );
}

/** One line per item — easiest way to edit bullet points. */
function LinesField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  hint?: string;
}) {
  return (
    <AField label={label} hint={hint ?? "One point per line."}>
      <textarea
        rows={Math.max(3, value.length + 1)}
        className={aInput}
        value={value.join("\n")}
        onChange={(e) => onChange(e.target.value.split("\n"))}
        onBlur={(e) =>
          onChange(
            e.target.value
              .split("\n")
              .map((x) => x.trim())
              .filter(Boolean),
          )
        }
      />
    </AField>
  );
}

function HomepageTab({ d, set }: TabProps) {
  const h = d.hero;
  const setHero = (patch: Partial<SiteContent["hero"]>) => set("hero", { ...h, ...patch });
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <ACard>
        <h2 className="font-display text-xl font-semibold text-slate-900">
          Hero (top of homepage)
        </h2>
        <div className="mt-5 space-y-4">
          <AField label="Main heading" hint="The last word is shown in the gold italic style.">
            <input
              className={aInput}
              value={h.headline}
              onChange={(e) => setHero({ headline: e.target.value })}
            />
          </AField>
          <AField label="Sub-line under the heading">
            <textarea
              rows={3}
              className={aInput}
              value={h.sub}
              onChange={(e) => setHero({ sub: e.target.value })}
            />
          </AField>
          <div className="grid gap-4 sm:grid-cols-2">
            <AField label="Button text (opens WhatsApp)">
              <input
                className={aInput}
                value={h.ctaLabel}
                onChange={(e) => setHero({ ctaLabel: e.target.value })}
              />
            </AField>
            <AField label="Experience badge">
              <input
                className={aInput}
                value={h.yearsLabel}
                onChange={(e) => setHero({ yearsLabel: e.target.value })}
                placeholder="5+ years"
              />
            </AField>
          </div>
          <LinesField
            label="Trust points under the button"
            value={h.trust}
            onChange={(v) => setHero({ trust: v })}
          />
        </div>
      </ACard>

      <ACard>
        <h2 className="font-display text-xl font-semibold text-slate-900">Numbers bar</h2>
        <p className="mt-1 text-sm text-slate-500">
          The cards just below the hero. Up to 3 cards, plus the rating card.
        </p>
        <ul className="mt-5 space-y-3">
          {d.stats.map((st, i) => {
            const patch = (p: Partial<typeof st>) =>
              set(
                "stats",
                d.stats.map((x) => (x.id === st.id ? { ...x, ...p } : x)),
              );
            return (
              <Row
                key={st.id}
                label="Card"
                index={i}
                total={d.stats.length}
                onMove={(dir) => set("stats", move(d.stats, i, dir))}
                onRemove={() =>
                  set(
                    "stats",
                    d.stats.filter((x) => x.id !== st.id),
                  )
                }
              >
                <div className="grid grid-cols-3 gap-3">
                  <AField label="Number">
                    <input
                      type="number"
                      min={0}
                      className={aInput}
                      value={st.value}
                      onChange={(e) => patch({ value: Number(e.target.value) || 0 })}
                    />
                  </AField>
                  <AField label="To (optional)" hint="For a range like 7–14">
                    <input
                      type="number"
                      min={0}
                      className={aInput}
                      value={st.valueTo ?? ""}
                      onChange={(e) =>
                        patch({
                          valueTo: e.target.value === "" ? undefined : Number(e.target.value),
                        })
                      }
                    />
                  </AField>
                  <AField label="After number">
                    <input
                      className={aInput}
                      value={st.suffix}
                      placeholder="+"
                      onChange={(e) => patch({ suffix: e.target.value })}
                    />
                  </AField>
                </div>
                <AField label="Label">
                  <input
                    className={aInput}
                    value={st.label}
                    onChange={(e) => patch({ label: e.target.value })}
                  />
                </AField>
              </Row>
            );
          })}
        </ul>
        {d.stats.length < 3 && (
          <button
            className={aBtnGhost + " mt-3"}
            onClick={() =>
              set("stats", [
                ...d.stats,
                { id: `stat-${uid()}`, value: 0, suffix: "+", label: "New stat" },
              ])
            }
          >
            <Plus className="h-4 w-4" /> Add card
          </button>
        )}
        <div className="mt-5 grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
          <AField label="Client rating (out of 5)">
            <input
              type="number"
              min={1}
              max={5}
              step={0.1}
              className={aInput}
              value={d.rating}
              onChange={(e) => set("rating", Math.min(5, Math.max(1, Number(e.target.value) || 5)))}
            />
          </AField>
          <AField label="Rating badge line (hero)">
            <input
              className={aInput}
              value={d.repeatClientsLabel}
              onChange={(e) => set("repeatClientsLabel", e.target.value)}
            />
          </AField>
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Projects in the hero slideshow are picked in{" "}
          <Link
            to="/admin/settings"
            search={{ tab: "homepage" }}
            className="font-semibold underline"
          >
            Settings → Homepage
          </Link>
          .
        </p>
      </ACard>
    </div>
  );
}

function PricingTab({ d, set }: TabProps) {
  const { packages } = useDB();
  const cards = d.pricingCards;
  const patch = (id: string, p: Partial<(typeof cards)[number]>) =>
    set(
      "pricingCards",
      cards.map((c) => (c.id === id ? { ...c, ...p } : c)),
    );
  return (
    <div>
      <p className="mb-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
        Prices come from{" "}
        <Link to="/admin/quotations" className="font-semibold text-slate-900 underline">
          Pricing &amp; Quotes
        </Link>
        . Here you change what each card says. These cards show on the homepage and the Pricing
        page.
      </p>
      <ul className="grid gap-5 lg:grid-cols-2">
        {cards.map((c, i) => {
          const pkg = packages.find((p) => p.id === c.packageId);
          return (
            <li
              key={c.id}
              className={cn(
                "rounded-xl border bg-white p-5 shadow-xs",
                c.visible ? "border-slate-200" : "border-dashed border-slate-300 opacity-70",
              )}
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  Card {i + 1}
                  {c.popular && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                      Most popular
                    </span>
                  )}
                </span>
                <span className="flex flex-wrap gap-1">
                  <OrderButtons
                    onMove={(dir) => set("pricingCards", move(cards, i, dir))}
                    first={i === 0}
                    last={i === cards.length - 1}
                  />
                  <button
                    type="button"
                    className={aBtnGhost + " !px-2.5 !py-1.5"}
                    onClick={() => patch(c.id, { visible: !c.visible })}
                  >
                    {c.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    {c.visible ? "Shown" : "Hidden"}
                  </button>
                  <button
                    type="button"
                    className={aBtnDanger + " !px-2.5 !py-1.5"}
                    onClick={() => {
                      if (window.confirm(`Delete the "${c.label}" card?`))
                        set(
                          "pricingCards",
                          cards.filter((x) => x.id !== c.id),
                        );
                    }}
                    aria-label="Delete card"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </span>
              </div>
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <AField label="Card name">
                    <input
                      className={aInput}
                      value={c.label}
                      onChange={(e) => patch(c.id, { label: e.target.value })}
                    />
                  </AField>
                  <AField
                    label="Price from package"
                    hint={
                      pkg
                        ? `Shows ${pkg.price != null ? formatINR(pkg.price) : "Custom"}`
                        : "Shows “Custom quote”"
                    }
                  >
                    <select
                      className={aInput}
                      value={c.packageId}
                      onChange={(e) => patch(c.id, { packageId: e.target.value })}
                    >
                      <option value="">No price — Custom quote</option>
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.price != null ? formatINR(p.price) : "Custom"})
                        </option>
                      ))}
                    </select>
                  </AField>
                </div>
                <LinesField
                  label="Points on the card"
                  value={c.points}
                  onChange={(v) => patch(c.id, { points: v })}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <AField label="Button text (opens WhatsApp)">
                    <input
                      className={aInput}
                      value={c.buttonLabel}
                      onChange={(e) => patch(c.id, { buttonLabel: e.target.value })}
                    />
                  </AField>
                  <label className="flex items-center gap-2 self-end pb-2.5 text-sm font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={c.popular}
                      onChange={(e) =>
                        set(
                          "pricingCards",
                          cards.map((x) => ({
                            ...x,
                            popular:
                              x.id === c.id
                                ? e.target.checked
                                : e.target.checked
                                  ? false
                                  : x.popular,
                          })),
                        )
                      }
                    />
                    <Star className="h-4 w-4 text-amber-600" /> Mark as “Most popular”
                  </label>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <button
        className={aBtnGhost + " mt-4"}
        onClick={() =>
          set("pricingCards", [
            ...cards,
            {
              id: `card-${uid()}`,
              packageId: "",
              label: "New package",
              points: ["Point one", "Point two"],
              popular: false,
              visible: false,
              buttonLabel: "Enquire on WhatsApp",
            },
          ])
        }
      >
        <Plus className="h-4 w-4" /> Add card
      </button>
    </div>
  );
}

function FaqEditor({
  title,
  items,
  onChange,
}: {
  title: string;
  items: SiteFaq[];
  onChange: (v: SiteFaq[]) => void;
}) {
  return (
    <ACard>
      <h2 className="font-display text-xl font-semibold text-slate-900">{title}</h2>
      <ul className="mt-5 space-y-3">
        {items.map((f, i) => (
          <Row
            key={f.id}
            label="Question"
            index={i}
            total={items.length}
            onMove={(dir) => onChange(move(items, i, dir))}
            onRemove={() => onChange(items.filter((x) => x.id !== f.id))}
          >
            <AField label="Question">
              <input
                className={aInput}
                value={f.q}
                onChange={(e) =>
                  onChange(items.map((x) => (x.id === f.id ? { ...x, q: e.target.value } : x)))
                }
              />
            </AField>
            <AField label="Answer">
              <textarea
                rows={3}
                className={aInput}
                value={f.a}
                onChange={(e) =>
                  onChange(items.map((x) => (x.id === f.id ? { ...x, a: e.target.value } : x)))
                }
              />
            </AField>
          </Row>
        ))}
      </ul>
      <button
        className={aBtnGhost + " mt-3"}
        onClick={() =>
          onChange([...items, { id: `faq-${uid()}`, q: "New question?", a: "Answer." }])
        }
      >
        <Plus className="h-4 w-4" /> Add question
      </button>
    </ACard>
  );
}

function WhyTab({ d, set }: TabProps) {
  const rows = d.compare;
  return (
    <ACard>
      <h2 className="font-display text-xl font-semibold text-slate-900">
        Why Scale Flow — comparison rows
      </h2>
      <ul className="mt-5 grid gap-3 lg:grid-cols-2">
        {rows.map((r, i) => {
          const patch = (p: Partial<typeof r>) =>
            set(
              "compare",
              rows.map((x) => (x.id === r.id ? { ...x, ...p } : x)),
            );
          return (
            <Row
              key={r.id}
              label="Row"
              index={i}
              total={rows.length}
              onMove={(dir) => set("compare", move(rows, i, dir))}
              onRemove={() =>
                set(
                  "compare",
                  rows.filter((x) => x.id !== r.id),
                )
              }
            >
              <AField label="Topic">
                <input
                  className={aInput}
                  value={r.k}
                  onChange={(e) => patch({ k: e.target.value })}
                />
              </AField>
              <div className="grid gap-3 sm:grid-cols-2">
                <AField label="✅ Scale Flow">
                  <input
                    className={aInput}
                    value={r.us}
                    onChange={(e) => patch({ us: e.target.value })}
                  />
                </AField>
                <AField label="❌ Typical agency">
                  <input
                    className={aInput}
                    value={r.them}
                    onChange={(e) => patch({ them: e.target.value })}
                  />
                </AField>
              </div>
            </Row>
          );
        })}
      </ul>
      <button
        className={aBtnGhost + " mt-3"}
        onClick={() =>
          set("compare", [...rows, { id: `cmp-${uid()}`, k: "New topic", us: "", them: "" }])
        }
      >
        <Plus className="h-4 w-4" /> Add row
      </button>
    </ACard>
  );
}

function ProcessTab({ d, set }: TabProps) {
  const steps = d.process;
  return (
    <ACard>
      <h2 className="font-display text-xl font-semibold text-slate-900">How we work — steps</h2>
      <p className="mt-1 text-sm text-slate-500">
        Shown on the homepage and About page. Best with 4 steps.
      </p>
      <ul className="mt-5 grid gap-3 lg:grid-cols-2">
        {steps.map((st, i) => {
          const patch = (p: Partial<typeof st>) =>
            set(
              "process",
              steps.map((x) => (x.id === st.id ? { ...x, ...p } : x)),
            );
          return (
            <Row
              key={st.id}
              label="Step"
              index={i}
              total={steps.length}
              onMove={(dir) => set("process", move(steps, i, dir))}
              onRemove={() =>
                set(
                  "process",
                  steps.filter((x) => x.id !== st.id),
                )
              }
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <AField label="Step name">
                  <input
                    className={aInput}
                    value={st.t}
                    onChange={(e) => patch({ t: e.target.value })}
                  />
                </AField>
                <AField label="When">
                  <input
                    className={aInput}
                    value={st.when}
                    placeholder="Day 1"
                    onChange={(e) => patch({ when: e.target.value })}
                  />
                </AField>
              </div>
              <AField label="Description">
                <textarea
                  rows={2}
                  className={aInput}
                  value={st.d}
                  onChange={(e) => patch({ d: e.target.value })}
                />
              </AField>
              <AField label="What the client gets">
                <input
                  className={aInput}
                  value={st.o}
                  onChange={(e) => patch({ o: e.target.value })}
                />
              </AField>
            </Row>
          );
        })}
      </ul>
      {steps.length < 6 && (
        <button
          className={aBtnGhost + " mt-3"}
          onClick={() =>
            set("process", [
              ...steps,
              { id: `step-${uid()}`, t: "New step", d: "", o: "", when: "" },
            ])
          }
        >
          <Plus className="h-4 w-4" /> Add step
        </button>
      )}
    </ACard>
  );
}

function ContactTab({ d, set }: TabProps) {
  const c = d.contact;
  const patch = (p: Partial<SiteContent["contact"]>) => set("contact", { ...c, ...p });
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <ACard>
        <h2 className="font-display text-xl font-semibold text-slate-900">Contact & social</h2>
        <div className="mt-5 space-y-4">
          <AField
            label="Phone number for calls"
            hint="Used by every “Call” button. Leave empty to use the WhatsApp number."
          >
            <input
              className={aInput}
              value={c.phone}
              placeholder="+91 98737 21207"
              onChange={(e) => patch({ phone: e.target.value })}
            />
          </AField>
          <AField label="Instagram link">
            <input
              className={aInput}
              value={c.instagram}
              placeholder="https://www.instagram.com/…"
              onChange={(e) => patch({ instagram: e.target.value })}
            />
          </AField>
          <AField
            label="Google Maps link"
            hint="Optional. Leave empty to open Maps with your address."
          >
            <input
              className={aInput}
              value={c.mapsUrl}
              placeholder="https://maps.app.goo.gl/…"
              onChange={(e) => patch({ mapsUrl: e.target.value })}
            />
          </AField>
          <AField label="Working hours (Contact page)">
            <input
              className={aInput}
              value={c.hours}
              onChange={(e) => patch({ hours: e.target.value })}
            />
          </AField>
        </div>
      </ACard>
      <ACard>
        <h2 className="font-display text-xl font-semibold text-slate-900">Also in Settings</h2>
        <p className="mt-2 text-sm text-slate-600">
          Your WhatsApp number, email and office address are set in Settings, and used across the
          whole website.
        </p>
        <Link to="/admin/settings" className={aBtnGhost + " mt-4"}>
          Open Settings
        </Link>
      </ACard>
    </div>
  );
}
