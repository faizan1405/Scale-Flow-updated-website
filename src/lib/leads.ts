import { createServerFn } from "@tanstack/react-start";
import type { LeadInput, LeadRecord, LeadStatus } from "./db.server";

export type { LeadInput, LeadRecord, LeadStatus } from "./db.server";

export type PublicLeadSubmission = LeadInput & {
  /** Hidden anti-spam honeypot field — real users leave this blank. */
  website?: string | undefined;
};

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_LEADS_PER_WINDOW = 8;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= MAX_LEADS_PER_WINDOW) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  if (ipHits.size > 1000) {
    for (const [k, v] of ipHits) {
      if (v.every((t) => now - t >= RATE_WINDOW_MS)) ipHits.delete(k);
    }
  }
  return false;
}

async function requireAdminSession() {
  const [{ getCookie }, auth] = await Promise.all([
    import("@tanstack/react-start/server"),
    import("./admin-auth.server"),
  ]);
  const config = auth.getAdminAuthConfig();
  const token = getCookie(auth.ADMIN_SESSION_COOKIE);
  const status = auth.verifySessionToken(token, config);
  if (!status.authenticated) {
    throw new Error("Admin authentication required.");
  }
  return status;
}

export const submitLeadFn = createServerFn({ method: "POST" })
  .validator((input: PublicLeadSubmission): PublicLeadSubmission => {
    if (!input || typeof input !== "object") {
      throw new Error("Lead details are required.");
    }
    const honeypot = typeof input.website === "string" ? input.website.trim() : "";
    if (honeypot.length > 0) {
      return { source: "contact", name: "filtered", phone: "00000000", website: honeypot };
    }
    const name = typeof input.name === "string" ? input.name.trim() : "";
    const phone = typeof input.phone === "string" ? input.phone.trim() : "";
    if (name.length < 2) throw new Error("Please enter your name.");
    if (!/^\+?[\d\s-]{8,18}$/.test(phone)) throw new Error("Please enter a valid phone number.");
    return {
      source: input.source === "calculator" ? "calculator" : "contact",
      name,
      phone,
      business: typeof input.business === "string" ? input.business.trim() : "",
      email: typeof input.email === "string" ? input.email.trim() : "",
      packageName: typeof input.packageName === "string" ? input.packageName.trim() : "",
      estimatedBudget:
        typeof input.estimatedBudget === "string" ? input.estimatedBudget.trim() : "",
      goals: Array.isArray(input.goals) ? input.goals.map(String).slice(0, 20) : [],
      features: Array.isArray(input.features) ? input.features.map(String).slice(0, 30) : [],
      message: typeof input.message === "string" ? input.message.trim() : "",
      referenceProject:
        typeof input.referenceProject === "string" ? input.referenceProject.trim() : undefined,
      website: "",
    };
  })
  .handler(async ({ data }): Promise<{ saved: boolean; id: string; source: "mysql" | "none" }> => {
    if (data.website && data.website.length > 0) {
      return { saved: false, id: "filtered", source: "none" };
    }
    const [server, { createLead }] = await Promise.all([
      import("@tanstack/react-start/server"),
      import("./db.server"),
    ]);
    const ip = server.getRequestIP({ xForwardedFor: true }) ?? "unknown";
    if (isRateLimited(ip)) {
      throw new Error(
        "Too many inquiries submitted. Please try again in a few minutes or message us on WhatsApp.",
      );
    }
    return createLead(data);
  });

export const listAdminLeadsFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ leads: LeadRecord[]; source: "mysql" | "none" }> => {
    await requireAdminSession();
    const { listLeads } = await import("./db.server");
    return listLeads();
  },
);

export const updateAdminLeadFn = createServerFn({ method: "POST" })
  .validator(
    (input: { id: string; status?: LeadStatus | undefined; notes?: string | undefined }) => {
      if (!input || typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("Lead ID is required.");
      }
      return input;
    },
  )
  .handler(async ({ data }): Promise<{ ok: true }> => {
    await requireAdminSession();
    const { updateLead } = await import("./db.server");
    await updateLead(data.id, { status: data.status, notes: data.notes });
    return { ok: true };
  });

export const deleteAdminLeadFn = createServerFn({ method: "POST" })
  .validator((id: string) => {
    if (typeof id !== "string" || !id.trim()) throw new Error("Lead ID is required.");
    return id.trim();
  })
  .handler(async ({ data }): Promise<{ ok: true }> => {
    await requireAdminSession();
    const { deleteLead } = await import("./db.server");
    await deleteLead(data);
    return { ok: true };
  });
