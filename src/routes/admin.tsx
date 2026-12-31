import { useEffect, useState } from "react";
import {
  createFileRoute,
  Link,
  Outlet,
  redirect,
  useNavigate,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import {
  Database,
  ExternalLink,
  FileText,
  Film,
  FolderKanban,
  Home,
  Inbox,
  LogOut,
  MessageSquareQuote,
  Receipt,
  Settings,
  Tags,
  LayoutTemplate,
  BadgeIndianRupee,
  Files,
  Phone,
  Eye,
} from "lucide-react";
import { PreviewPane, PreviewProvider } from "@/components/admin/preview";
import type { DB } from "@/data/types";
import { Toaster } from "@/components/ui/sonner";
import { hydrateFromServer, useDB, useDbSyncStatus } from "@/data/store";
import { getAdminCmsFn } from "@/lib/cms";
import { getAdminSessionFn, logoutAdminFn, sanitizeAdminRedirect } from "@/lib/admin-auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  beforeLoad: async ({ location }) => {
    const session = await getAdminSessionFn();
    if (!session.authenticated) {
      const target = sanitizeAdminRedirect(location.pathname);
      throw redirect({
        to: "/admin/login",
        search: target !== "/admin" ? { redirect: target } : {},
      });
    }
    return { adminEmail: session.email };
  },
  loader: async () => {
    try {
      return await getAdminCmsFn();
    } catch {
      return null;
    }
  },
  head: () => ({
    meta: [
      { title: "Admin — Scale Flow" },
      { name: "description", content: "Scale Flow content administration." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Admin — Scale Flow" },
      { property: "og:description", content: "Scale Flow content administration." },
    ],
  }),
  component: AdminLayout,
});

type NavItem = {
  label: string;
  icon: typeof Home;
  to:
    | "/admin"
    | "/admin/site"
    | "/admin/projects"
    | "/admin/testimonials"
    | "/admin/blog"
    | "/admin/media"
    | "/admin/categories"
    | "/admin/leads"
    | "/admin/quotations"
    | "/admin/settings";
  tab?: "homepage" | "pricing" | "pages" | "contact";
  exact?: true;
};

const NAV: NavItem[] = [
  { label: "Start", icon: Home, to: "/admin", exact: true },
  { label: "Homepage", icon: LayoutTemplate, to: "/admin/site", tab: "homepage" },
  { label: "Pricing", icon: BadgeIndianRupee, to: "/admin/site", tab: "pricing" },
  { label: "Projects", icon: FolderKanban, to: "/admin/projects" },
  { label: "Reviews", icon: MessageSquareQuote, to: "/admin/testimonials" },
  { label: "Blog", icon: FileText, to: "/admin/blog" },
  { label: "Other pages", icon: Files, to: "/admin/site", tab: "pages" },
  { label: "Contact", icon: Phone, to: "/admin/site", tab: "contact" },
  { label: "Leads", icon: Inbox, to: "/admin/leads" },
  { label: "Settings", icon: Settings, to: "/admin/settings" },
];
const MORE: NavItem[] = [
  { label: "Videos & files", icon: Film, to: "/admin/media" },
  { label: "Categories", icon: Tags, to: "/admin/categories" },
  { label: "Packages", icon: Receipt, to: "/admin/quotations" },
];

/** Which public page the live preview shows for each admin screen (null = no preview). */
function previewPathFor(pathname: string, tab: string | undefined): string | null {
  if (pathname === "/admin" || pathname === "/admin/") return "/";
  if (pathname.startsWith("/admin/site")) {
    return (
      { homepage: "/", pricing: "/pricing", pages: "/about", contact: "/contact" }[
        tab ?? "homepage"
      ] ?? "/"
    );
  }
  if (pathname.startsWith("/admin/projects") || pathname.startsWith("/admin/categories"))
    return "/work";
  if (pathname.startsWith("/admin/testimonials")) return "/testimonials";
  if (pathname.startsWith("/admin/blog")) return "/blog";
  if (pathname.startsWith("/admin/media")) return "/videos";
  if (pathname.startsWith("/admin/quotations")) return "/pricing";
  if (pathname.startsWith("/admin/settings")) return "/";
  return null;
}

function AdminLayout() {
  const { adminEmail } = Route.useRouteContext();
  const adminCms = Route.useLoaderData();
  const db = useDB();
  const { source, syncState, syncError } = useDbSyncStatus();
  const navigate = useNavigate();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (adminCms?.source === "mysql" && adminCms.data) {
      hydrateFromServer(adminCms.data, "mysql");
    }
  }, [adminCms]);

  useEffect(() => {
    if (syncState === "error" && syncError) {
      import("sonner").then(({ toast }) => toast.error(syncError));
    }
  }, [syncState, syncError]);

  const location = useRouterState({ select: (st) => st.location });
  const tab = (location.search as { tab?: string }).tab;
  const [previewOn, setPreviewOn] = useState(true);
  useEffect(() => {
    try {
      setPreviewOn(localStorage.getItem("sf-admin-preview") !== "off");
    } catch {
      /* storage unavailable */
    }
  }, []);
  const togglePreview = (on: boolean) => {
    setPreviewOn(on);
    try {
      localStorage.setItem("sf-admin-preview", on ? "on" : "off");
    } catch {
      /* storage unavailable */
    }
  };
  const basePreview = previewPathFor(location.pathname, tab);
  // List screens need more room for their rows.
  const wide = /^\/admin\/(projects|testimonials|blog|media|quotations|categories)/.test(
    location.pathname,
  );
  const showPane = Boolean(basePreview) && previewOn;
  const [mobilePreview, setMobilePreview] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    setMenuOpen(false);
    setMobilePreview(false);
  }, [location.pathname, tab]);
  const isActive = (n: NavItem) => {
    if (n.exact) return location.pathname === n.to || location.pathname === n.to + "/";
    if (n.tab) return location.pathname.startsWith(n.to) && (tab ?? "homepage") === n.tab;
    return location.pathname.startsWith(n.to);
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logoutAdminFn();
      await router.invalidate();
      await navigate({ to: "/admin/login" });
    } finally {
      setSigningOut(false);
    }
  };

  const dbConnected = source === "mysql" || adminCms?.source === "mysql";

  const dbPill = (
    <span
      title={syncError ?? undefined}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap",
        syncState === "error"
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : dbConnected
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : "border-amber-200 bg-amber-50 text-amber-800",
      )}
    >
      <Database className="h-3.5 w-3.5 shrink-0" />
      {syncState === "saving"
        ? "Saving to MySQL…"
        : syncState === "error"
          ? "Sync error"
          : dbConnected
            ? "Hostinger MySQL Connected"
            : "MySQL Not Connected"}
    </span>
  );

  const navLink = (n: NavItem, small = false) => {
    const on = isActive(n);
    return (
      <Link
        key={n.label}
        to={n.to}
        {...(n.tab ? { search: { tab: n.tab } } : {})}
        className={cn(
          "flex items-center gap-3 rounded-xl px-3.5 font-medium transition-colors",
          small ? "py-2 text-[13px]" : "py-2.5 text-[15px]",
          on
            ? "bg-[#F1E6D2] text-[#1B1712]"
            : "text-white/75 hover:bg-white/[0.06] hover:text-white",
        )}
      >
        <n.icon className={cn("shrink-0", small ? "h-4 w-4" : "h-[18px] w-[18px]")} />
        {n.label}
      </Link>
    );
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-5 pb-4 pt-6">
        <img
          src="/brand/scaleflow-mark-dark.png"
          alt=""
          className="h-8 w-auto"
          width="48"
          height="28"
        />
        <span className="font-display text-xl text-white">
          Scale <span className="text-[#D9B77E]">Flow</span>
        </span>
      </div>
      <div className="px-5 pb-3">{dbPill}</div>
      <nav aria-label="Admin" className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-2">
        {NAV.map((n) => navLink(n))}
        <p className="mt-5 px-3.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/35">
          More
        </p>
        {MORE.map((n) => navLink(n, true))}
      </nav>
      <div className="border-t border-white/10 px-3 py-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/75 hover:bg-white/[0.06] hover:text-white"
        >
          <ExternalLink className="h-[18px] w-[18px]" /> Open website
        </a>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/75 hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
        >
          <LogOut className="h-[18px] w-[18px]" /> Sign out
        </button>
        <p className="truncate px-3.5 pt-1 text-[11px] text-white/40">{adminEmail ?? "Admin"}</p>
      </div>
    </div>
  );

  return (
    <PreviewProvider
      render={({ draft, target, seq }) => {
        const path = target?.path ?? basePreview;
        if (!path) return null;
        const data: Partial<DB> = {
          categories: db.categories,
          projects: db.projects,
          videos: db.videos,
          packages: db.packages,
          features: db.features,
          settings: db.settings,
          testimonials: db.testimonials,
          site: db.site,
          ...(draft ?? {}),
        };
        return (
          <>
            {previewOn ? (
              <PreviewPane
                path={path}
                data={data}
                selector={target?.selector}
                label={target?.label}
                seq={seq}
                onHide={() => togglePreview(false)}
                className={cn(
                  "fixed inset-y-0 right-0 z-20 hidden min-w-[400px] xl:flex",
                  wide ? "w-[calc(100%-16rem-780px)]" : "w-[calc(100%-16rem-600px)]",
                )}
              />
            ) : (
              <button
                type="button"
                onClick={() => togglePreview(true)}
                className="fixed right-5 top-5 z-30 hidden items-center gap-2 rounded-full bg-[#1B1712] px-4 py-2.5 text-sm font-semibold text-white shadow-lg xl:flex"
              >
                <Eye className="h-4 w-4" /> Show live preview
              </button>
            )}
            {/* phones & tablets: open the preview full screen */}
            <button
              type="button"
              onClick={() => setMobilePreview(true)}
              className="fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full bg-[#1B1712] px-5 py-3 text-sm font-semibold text-white shadow-lg xl:hidden"
            >
              <Eye className="h-4 w-4" /> Preview
            </button>
            {mobilePreview && (
              <div className="fixed inset-0 z-50 flex flex-col bg-[#EEE7DB] xl:hidden">
                <button
                  type="button"
                  onClick={() => setMobilePreview(false)}
                  className="m-3 self-end rounded-full bg-white px-4 py-2 text-sm font-semibold shadow"
                >
                  Close preview
                </button>
                <PreviewPane
                  path={path}
                  data={data}
                  selector={target?.selector}
                  label={target?.label}
                  seq={seq}
                  className="flex-1"
                />
              </div>
            )}
          </>
        );
      }}
    >
      <div className="min-h-screen bg-white text-[#1B1712] [--gold:oklch(0.55_0.11_65)]">
        {/* phone / tablet top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#ECE6DC] bg-[#1B1712] px-4 py-3 lg:hidden">
          <span className="flex items-center gap-2">
            <img
              src="/brand/scaleflow-mark-dark.png"
              alt=""
              className="h-7 w-auto"
              width="48"
              height="28"
            />
            <span className="font-display text-lg text-white">
              Scale <span className="text-[#D9B77E]">Flow</span>
            </span>
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold text-white"
            aria-expanded={menuOpen}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </header>
        {menuOpen && (
          <div className="fixed inset-x-0 bottom-0 top-[57px] z-40 bg-[#1B1712] lg:hidden">
            {sidebar}
          </div>
        )}

        <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 bg-[#1B1712] lg:block">
          {sidebar}
        </aside>

        <main
          className={cn(
            "min-w-0 lg:pl-64",
            showPane &&
              (wide ? "xl:w-[calc(16rem+780px)]" : "xl:w-[calc(16rem+600px)]") +
                " xl:border-r xl:border-[#ECE6DC]",
          )}
        >
          <div
            className={cn(
              "mx-auto p-4 sm:p-6 lg:p-8",
              showPane ? "max-w-4xl xl:max-w-none" : "max-w-6xl",
            )}
          >
            <Outlet />
          </div>
        </main>
      </div>
      <Toaster
        theme="light"
        richColors
        toastOptions={{
          classNames: {
            toast: "!bg-white !text-slate-900 !border-slate-200 !shadow-lg",
            description: "!text-slate-600",
          },
        }}
      />
    </PreviewProvider>
  );
}
