import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ExternalLink, Inbox, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteAdminLeadFn,
  listAdminLeadsFn,
  updateAdminLeadFn,
  type LeadRecord,
  type LeadStatus,
} from "@/lib/leads";
import {
  aBtnDanger,
  aBtnGhost,
  ACard,
  aInput,
  ConfirmDialog,
  PageHead,
  SearchBar,
  SegmentedTabs,
  StatusPill,
} from "@/components/admin/kit";
import { whatsappLink } from "@/lib/quote";

export const Route = createFileRoute("/admin/leads")({
  loader: () => listAdminLeadsFn(),
  component: AdminLeads,
});

type FilterTab = "all" | LeadStatus;

const STATUS_TONE: Record<LeadStatus, "gold" | "live" | "draft"> = {
  new: "gold",
  contacted: "draft",
  converted: "live",
  archived: "draft",
};

function AdminLeads() {
  const initial = Route.useLoaderData();
  const [leads, setLeads] = useState<LeadRecord[]>(initial.leads);
  const [source, setSource] = useState<"mysql" | "none">(initial.source);
  const [tab, setTab] = useState<FilterTab>("all");
  const [q, setQ] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [toDelete, setToDelete] = useState<LeadRecord | null>(null);

  const reload = async () => {
    setRefreshing(true);
    try {
      const res = await listAdminLeadsFn();
      setLeads(res.leads);
      setSource(res.source);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not refresh leads");
    } finally {
      setRefreshing(false);
    }
  };

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return leads.filter((l) => {
      if (tab !== "all" && l.status !== tab) return false;
      if (!query) return true;
      return (
        l.name.toLowerCase().includes(query) ||
        l.business.toLowerCase().includes(query) ||
        l.phone.toLowerCase().includes(query) ||
        l.email.toLowerCase().includes(query) ||
        l.packageName.toLowerCase().includes(query) ||
        l.message.toLowerCase().includes(query)
      );
    });
  }, [leads, tab, q]);

  const counts = useMemo(
    () => ({
      all: leads.length,
      new: leads.filter((l) => l.status === "new").length,
      contacted: leads.filter((l) => l.status === "contacted").length,
      converted: leads.filter((l) => l.status === "converted").length,
      archived: leads.filter((l) => l.status === "archived").length,
    }),
    [leads],
  );

  const changeStatus = async (lead: LeadRecord, status: LeadStatus) => {
    setLeads((prev) => prev.map((x) => (x.id === lead.id ? { ...x, status } : x)));
    try {
      await updateAdminLeadFn({ data: { id: lead.id, status } });
      toast.success(`Marked ${lead.name} as ${status}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update lead");
      void reload();
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    const id = toDelete.id;
    setToDelete(null);
    setLeads((prev) => prev.filter((x) => x.id !== id));
    try {
      await deleteAdminLeadFn({ data: id });
      toast.success("Lead deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete lead");
      void reload();
    }
  };

  return (
    <>
      <PageHead
        title="Leads & Inquiries"
        desc="Every Website Cost Calculator estimate and Contact Form brief is saved here automatically so no lead is lost if someone closes WhatsApp."
        action={
          <button type="button" onClick={reload} disabled={refreshing} className={aBtnGhost}>
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      {source === "none" && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Hostinger MySQL (<code>DATABASE_URL</code>) is not configured in this local environment.
          On the live Hostinger/Vercel server, incoming calculator and contact inquiries are stored
          automatically in the <code>leads</code> table.
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          value={tab}
          onChange={setTab}
          items={[
            { id: "all", label: "All", count: counts.all },
            { id: "new", label: "New", count: counts.new },
            { id: "contacted", label: "Contacted", count: counts.contacted },
            { id: "converted", label: "Converted", count: counts.converted },
            { id: "archived", label: "Archived", count: counts.archived },
          ]}
        />
        <SearchBar value={q} onChange={setQ} placeholder="Search name, phone, business, package…" />
      </div>

      {filtered.length === 0 ? (
        <ACard className="py-12 text-center">
          <Inbox className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-sm font-medium text-slate-700">No leads found</p>
          <p className="mt-1 text-xs text-slate-500">
            New website inquiries from the Cost Calculator and Contact page will show up here.
          </p>
        </ACard>
      ) : (
        <div className="space-y-4">
          {filtered.map((lead) => (
            <ACard key={lead.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">{lead.name}</h3>
                    {lead.business && (
                      <span className="text-sm text-slate-500">· {lead.business}</span>
                    )}
                    <StatusPill tone={STATUS_TONE[lead.status]}>{lead.status}</StatusPill>
                    <StatusPill tone="draft">
                      {lead.source === "calculator" ? "Cost Calculator" : "Contact Form"}
                    </StatusPill>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span className="font-mono">{lead.phone}</span>
                    {lead.email && <span>{lead.email}</span>}
                    {lead.packageName && (
                      <span>
                        Package: <strong>{lead.packageName}</strong>
                      </span>
                    )}
                    {lead.estimatedBudget && (
                      <span>
                        Estimate: <strong>{lead.estimatedBudget}</strong>
                      </span>
                    )}
                    <span className="text-slate-400">
                      {new Date(lead.createdAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Asia/Kolkata",
                      })}
                    </span>
                  </div>
                  {lead.features.length > 0 && (
                    <p className="mt-2 text-xs text-slate-600">
                      <strong>Features:</strong> {lead.features.join(", ")}
                    </p>
                  )}
                  {lead.message && (
                    <p className="mt-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                      {lead.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Status for ${lead.name}`}
                    value={lead.status}
                    onChange={(e) => void changeStatus(lead, e.target.value as LeadStatus)}
                    className={aInput + " w-auto py-1.5 text-xs"}
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="converted">Converted</option>
                    <option value="archived">Archived</option>
                  </select>
                  <a
                    href={whatsappLink(
                      lead.phone,
                      `Hi ${lead.name}, thanks for reaching out to Scale Flow${lead.packageName ? ` regarding ${lead.packageName}` : ""}. How can we help?`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={aBtnGhost + " py-1.5 text-xs"}
                  >
                    WhatsApp <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setToDelete(lead)}
                    className={aBtnDanger + " py-1.5 text-xs"}
                    aria-label={`Delete lead ${lead.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </ACard>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete lead?"
        message={`Remove ${toDelete?.name ?? "this inquiry"} from your saved leads? This cannot be undone.`}
        confirmLabel="Delete lead"
        onCancel={() => setToDelete(null)}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}
