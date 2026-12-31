import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeIndianRupee,
  Briefcase,
  FileText,
  Film,
  FolderKanban,
  Home,
  Inbox,
  Info,
  MessageSquareQuote,
  Phone,
  ScrollText,
  Tags,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useDB } from "@/data/store";
import { ACard, StatusPill } from "@/components/admin/kit";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

function Dashboard() {
  const db = useDB();
  // Greeting uses the visitor's clock, so it is set after load (server time would differ).
  const [greet, setGreet] = useState("Welcome back");
  useEffect(() => {
    const h = new Date().getHours();
    setGreet(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
  }, []);

  const publishedProjects = db.projects.filter((p) => p.published).length;
  const featuredProjects = db.projects.filter((p) => p.featured).length;
  const liveVideos = db.videos.filter((v) => v.published && v.src).length;
  const liveTestimonials = (db.testimonials ?? []).filter((t) => t.published).length;
  const activePackages = db.packages.filter((p) => p.enabled).length;

  const pages = [
    {
      title: "Homepage",
      desc: "Heading, numbers, sections, FAQ",
      tab: "homepage" as const,
      icon: Home,
    },
    {
      title: "Pricing page",
      desc: "Prices, cards, add-ons, FAQ",
      tab: "pricing" as const,
      icon: BadgeIndianRupee,
    },
    {
      title: "Work page",
      desc: "Heading of your portfolio",
      tab: "work" as const,
      icon: Briefcase,
    },
    { title: "About page", desc: "Your story and numbers", tab: "about" as const, icon: Info },
    {
      title: "Contact & footer",
      desc: "Phone, Instagram, footer text",
      tab: "contact" as const,
      icon: Phone,
    },
    { title: "Terms", desc: "Terms & Conditions points", tab: "terms" as const, icon: ScrollText },
  ];

  const manage = [
    {
      title: "Projects",
      desc: `${publishedProjects} live on your Work page`,
      to: "/admin/projects" as const,
      icon: FolderKanban,
    },
    {
      title: "Reviews",
      desc: `${liveTestimonials} live · featured ones show first`,
      to: "/admin/testimonials" as const,
      icon: MessageSquareQuote,
    },
    {
      title: "Blog",
      desc: "Write and publish articles",
      to: "/admin/blog" as const,
      icon: FileText,
    },
    {
      title: "Leads",
      desc: "Contact form enquiries",
      to: "/admin/leads" as const,
      icon: Inbox,
    },
    {
      title: "Videos & files",
      desc: `${liveVideos} live videos`,
      to: "/admin/media" as const,
      icon: Film,
    },
    {
      title: "Categories",
      desc: `${db.categories.length} portfolio filters`,
      to: "/admin/categories" as const,
      icon: Tags,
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
      <div className="mb-7">
        <p className="text-sm font-medium text-amber-800">{greet} 👋</p>
        <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          What do you want to change today?
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Pick a page to edit its text, or manage your projects, reviews and leads. Every change
          goes live when you click Save.
        </p>
      </div>

      {/* Edit a page */}
      <section aria-labelledby="pages-title">
        <h2
          id="pages-title"
          className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500"
        >
          Edit a page
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {pages.map((pg) => (
            <Link
              key={pg.title}
              to="/admin/site"
              search={{ tab: pg.tab }}
              className="group flex flex-col gap-3 rounded-2xl border border-[#ECE6DC] bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md sm:flex-row sm:items-center sm:p-5"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-800 transition-colors group-hover:bg-amber-700 group-hover:text-white">
                <pg.icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-slate-900">{pg.title}</span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500">{pg.desc}</span>
              </span>
              <ArrowRight className="hidden h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-700 sm:block" />
            </Link>
          ))}
        </div>
      </section>

      {/* Manage */}
      <section aria-labelledby="manage-title" className="mt-8">
        <h2
          id="manage-title"
          className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500"
        >
          Manage
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {manage.map((m) => (
            <Link
              key={m.title}
              to={m.to}
              className="group flex items-center gap-3 rounded-2xl border border-[#ECE6DC] bg-white p-4 transition-all hover:border-amber-300 hover:shadow-md"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition-colors group-hover:bg-slate-900 group-hover:text-white">
                <m.icon className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-slate-900">{m.title}</span>
                <span className="block truncate text-xs text-slate-500">{m.desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-8 flex flex-wrap gap-3 rounded-2xl border border-[#ECE6DC] bg-white p-4 text-sm">
        <span className="font-semibold text-slate-900">Quick links:</span>
        <Link to="/admin/settings" className="text-amber-800 hover:underline">
          WhatsApp number & email
        </Link>
        <span className="text-slate-300">·</span>
        <Link
          to="/admin/settings"
          search={{ tab: "homepage" }}
          className="text-amber-800 hover:underline"
        >
          Projects in the hero slideshow
        </Link>
        <span className="text-slate-300">·</span>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-amber-800 hover:underline"
        >
          Open website
        </a>
      </div>

      {/* Recent Activity */}
      <section className="mt-8">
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
