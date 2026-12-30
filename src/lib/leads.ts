import { createServerFn } from "@tanstack/react-start";
import type { LeadInput, LeadRecord, LeadStatus } from "./db.server";

export type { LeadInput, LeadRecord, LeadStatus } from "./db.server";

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
  .validator((input: LeadInput): LeadInput => {
    if (!input || typeof input !== "object") {
      throw new Error("Lead details are required.");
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
    };
  })
  .handler(async ({ data }): Promise<{ saved: boolean; id: string; source: "mysql" | "none" }> => {
    const { createLead } = await import("./db.server");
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
