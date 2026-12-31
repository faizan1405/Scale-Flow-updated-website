import { useEffect, useState } from "react";
import {
  createFileRoute,
  Link,
  Outlet,
  redirect,
  useNavigate,
  useRouter,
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
} from "lucide-react";
import { Logo } from "@/components/site/Nav";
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

  const navItems = [
    { to: "/admin", label: "Home", icon: Home, exact: true as const },
    { to: "/admin/leads", label: "Leads", icon: Inbox },
    { to: "/admin/projects", label: "Projects", icon: FolderKanban, count: db.projects.length },
    { to: "/admin/blog", label: "Blog", icon: FileText },
    {
      to: "/admin/testimonials",
      label: "Testimonials",
      icon: MessageSquareQuote,
      count: db.testimonials.length,
    },
    { to: "/admin/media", label: "Videos & Files", icon: Film, count: db.videos.length },
    { to: "/admin/categories", label: "Categories", icon: Tags, count: db.categories.length },
    {
      to: "/admin/quotations",
      label: "Pricing & Quotes",
      icon: Receipt,
      count: db.packages.length,
    },
    { to: "/admin/site", label: "Website Content", icon: LayoutTemplate },
    { to: "/admin/settings", label: "Settings", icon: Settings },
  ];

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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 [--gold:oklch(0.55_0.11_65)]">
      {/* Mobile + Tablet Header (< 1024px) so <main> keeps full width */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white lg:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Logo theme="light" className="text-slate-900" />
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-800">
              Admin
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {dbPill}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink className="h-3.5 w-3.5" /> View site
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              aria-label="Sign out"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-rose-300 hover:text-rose-700 disabled:opacity-40"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <nav
          aria-label="Admin"
          className="flex gap-1.5 overflow-x-auto border-t border-slate-100 px-3 py-2 [scrollbar-width:none]"
        >
          {navItems.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: Boolean(n.exact) }}
              className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              activeProps={{
                className: "!bg-slate-900 !text-white",
              }}
            >
              <n.icon className="h-4 w-4 shrink-0" />
              {n.label}
            </Link>
          ))}
        </nav>
      </header>

      <div className="lg:flex">
        {/* Desktop Sidebar (>= 1024px) */}
        <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white">
          <div className="border-b border-slate-100 px-5 py-5">
            <div className="flex items-center justify-between gap-2">
              <Logo theme="light" className="whitespace-nowrap text-slate-900" />
              <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-800">
                Admin
              </span>
            </div>
            <div className="mt-3">{dbPill}</div>
          </div>

          <nav aria-label="Admin" className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
            {navItems.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: Boolean(n.exact) }}
                className="flex items-center justify-between gap-3 whitespace-nowrap rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                activeProps={{
                  className: "!bg-slate-900 !text-white shadow-xs",
                }}
              >
                <span className="flex items-center gap-3">
                  <n.icon className="h-4 w-4 shrink-0" />
                  {n.label}
                </span>
                {n.count !== undefined && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {n.count}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          <div className="border-t border-slate-200 p-4">
            <Link
              to="/"
              className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
            >
              <span>View live site</span>
              <ExternalLink className="h-4 w-4" />
            </Link>
            <div className="mt-3 flex items-center justify-between gap-2 px-1">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-slate-800">
                  {adminEmail ?? "Admin"}
                </p>
                <p className="text-[11px] text-emerald-700">
                  {dbConnected ? "● Synced to MySQL" : "● Local storage"}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                title="Sign out"
                aria-label="Sign out"
                className="cursor-pointer rounded-lg p-2 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">
          <div className="mx-auto max-w-5xl">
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
    </div>
  );
}
