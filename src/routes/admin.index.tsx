import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  FileText,
  Film,
  FolderKanban,
  Inbox,
  MessageSquareQuote,
  Receipt,
  Settings,
  Tags,
} from "lucide-react";
import { useDB } from "@/data/store";
import { ACard, PageHead, StatusPill } from "@/components/admin/kit";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

function Dashboard() {
  const db = useDB();

  const publishedProjects = db.projects.filter((p) => p.published).length;
  const featuredProjects = db.projects.filter((p) => p.featured).length;
  const liveVideos = db.videos.filter((v) => v.published && v.src).length;
  const liveTestimonials = (db.testimonials ?? []).filter((t) => t.published).length;
  const activePackages = db.packages.filter((p) => p.enabled).length;

  const quickActions = [
    {
      title: "Leads & Inquiries",
      desc: "Review incoming Cost Calculator estimates and Contact Form briefs.",
      to: "/admin/leads" as const,
      icon: Inbox,
      badge: "CRM",
    },
    {
      title: "Manage Projects",
      desc: "Add client work, upload screenshots, or pick homepage highlights.",
      to: "/admin/projects" as const,
      icon: FolderKanban,
      badge: `${publishedProjects} live`,
    },
    {
      title: "Blog Articles",
      desc: "Write, edit, and publish articles to your blog.",
      to: "/admin/blog" as const,
      icon: FileText,
      badge: "Blog CMS",
    },
    {
      title: "Testimonials",
      desc: "Add, feature, and publish verified client reviews.",
      to: "/admin/testimonials" as const,
      icon: MessageSquareQuote,
      badge: `${liveTestimonials} live`,
    },
    {
      title: "Videos & Media",
      desc: "Upload walkthrough videos, thumbnails, and photos.",
      to: "/admin/media" as const,
      icon: Film,
      badge: `${liveVideos} live`,
    },
    {
      title: "Pricing & Quotes",
      desc: "Update website packages, add-ons, and quote calculator.",
      to: "/admin/quotations" as const,
      icon: Receipt,
      badge: `${activePackages} packages`,
    },
    {
      title: "Categories",
      desc: "Organize portfolio and video filter tabs.",
      to: "/admin/categories" as const,
      icon: Tags,
      badge: `${db.categories.length} total`,
    },
    {
      title: "Homepage Hero & Settings",
      desc: "Pick Hero websites, update contact number, text, and SEO.",
      to: "/admin/settings" as const,
      icon: Settings,
      badge: db.settings.brandName || "Settings",
    },
  ];

  const stats = [
    {
      label: "Live projects",
      value: publishedProjects,
      sub: `of ${db.projects.length} total`,
      to: "/admin/projects" as const,
    },
    {
      label: "Featured on home",
      value: featuredProjects,
      sub: "homepage highlights",
      to: "/admin/projects" as const,
    },
    {
      label: "Live videos",
      value: liveVideos,
      sub: `of ${db.videos.length} in gallery`,
      to: "/admin/media" as const,
    },
    {
      label: "Active packages",
      value: activePackages,
      sub: `${db.categories.filter((c) => c.enabled).length} categories`,
      to: "/admin/quotations" as const,
    },
  ];

  const recent = [
    ...db.projects.map((p) => ({
      id: p.id,
      kind: "Project" as const,
      name: p.title || "Untitled project",
      live: p.published,
      at: p.updatedAt,
      to: "/admin/projects" as const,
    })),
    ...db.videos.map((v) => ({
      id: v.id,
      kind: "Video" as const,
      name: v.title || "Untitled video",
      live: v.published,
      at: v.updatedAt,
      to: "/admin/media" as const,
    })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6);

  return (
    <>
      <PageHead
        title="Welcome back"
        desc="Choose a section below to update your website content."
      />

      {/* Quick Actions */}
      <section aria-label="Quick actions">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-all hover:border-amber-400 hover:shadow-sm"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-800">
                  <item.icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-slate-900 group-hover:text-amber-800">
                      {item.title}
                    </h2>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {item.badge}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              </div>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-700" />
            </Link>
          ))}
        </div>
      </section>

      {/* Summary Numbers */}
      <section className="mt-7" aria-label="Overview">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) => (
            <Link
              key={s.label}
              to={s.to}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-amber-400"
            >
              <p className="text-xs font-medium text-slate-500">{s.label}</p>
              <p className="font-display mt-2 text-3xl font-semibold text-slate-900 sm:text-4xl">
                {s.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{s.sub}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Activity */}
      <section className="mt-7">
        <ACard>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-900">Recently updated</h2>
            <Link
              to="/admin/projects"
              className="text-xs font-semibold text-amber-800 hover:underline"
            >
              View all projects
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No content added yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.map((r) => (
                <li key={r.kind + r.id}>
                  <Link
                    to={r.to}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm transition-colors hover:text-amber-800"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {r.kind}
                      </span>
                      <span className="truncate font-medium text-slate-900">{r.name}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <StatusPill tone={r.live ? "live" : "draft"}>
                        {r.live ? "Live" : "Hidden"}
                      </StatusPill>
                      <span className="text-xs text-slate-500">
                        {new Date(r.at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          timeZone: "UTC",
                        })}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </ACard>
      </section>
    </>
  );
}
