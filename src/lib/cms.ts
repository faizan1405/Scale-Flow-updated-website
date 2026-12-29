import { createServerFn } from "@tanstack/react-start";
import type { DB } from "@/data/types";

export type CmsPayload = Omit<DB, "posts">;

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

export const getPublicCmsFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ data: CmsPayload; source: "mysql" | "seed" }> => {
    const { getCmsData } = await import("./db.server");
    return getCmsData(false);
  },
);

export const getAdminCmsFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ data: CmsPayload; source: "mysql" | "seed" }> => {
    await requireAdminSession();
    const { getCmsData } = await import("./db.server");
    return getCmsData(true);
  },
);

export const saveAdminCmsFn = createServerFn({ method: "POST" })
  .validator((sections: Partial<CmsPayload>) => {
    if (!sections || typeof sections !== "object") {
      throw new Error("Valid CMS payload is required.");
    }
    return sections;
  })
  .handler(async ({ data }): Promise<{ ok: true; source: "mysql" }> => {
    await requireAdminSession();
    const { saveCmsSections } = await import("./db.server");
    return saveCmsSections(data);
  });
