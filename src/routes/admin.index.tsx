import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useDB } from "@/data/store";
import { formatINR } from "@/lib/quote";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

type Shortcut = {
  title: string;
  sub: string;
  link:
    | { to: "/admin/site"; tab: "homepage" | "pricing" | "pages" | "contact" }
    | {
        to:
          | "/admin/projects"
          | "/admin/testimonials"
          | "/admin/blog"
          | "/admin/leads"
          | "/admin/settings";
      };
};

function Dashboard() {
  const db = useDB();
  const [greet, setGreet] = useState("Welcome back");
  useEffect(() => {
    const h = new Date().getHours();
    setGreet(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
  }, []);

  const shown = db.site.pricingCards.filter((c) => c.visible && c.packageId);
  const priceLine = shown
    .map((c) => db.packages.find((p) => p.id === c.packageId)?.price)
    .filter((p): p is number => typeof p === "number")
    .map(formatINR)
    .join(", ");
  const liveProjects = db.projects.filter((p) => p.published).length;
  const liveReviews = db.testimonials.filter((t) => t.published).length;
  const wa =
    "+" + db.settings.whatsapp.replace(/\D/g, "").replace(/^(\d{2})(\d{5})(\d+)$/, "$1 $2 $3");

  const shortcuts: Shortcut[] = [
    {
      title: "Change a price",
      sub: priceLine || "Set your prices",
      link: { to: "/admin/site", tab: "pricing" },
    },
    {
      title: "Edit the homepage",
      sub: db.site.hero.headline,
      link: { to: "/admin/site", tab: "homepage" },
    },
    {
      title: "Add or reorder projects",
      sub: `${liveProjects} on the Work page`,
      link: { to: "/admin/projects" },
    },
    {
      title: "Manage reviews",
      sub: `${liveReviews} live reviews`,
      link: { to: "/admin/testimonials" },
    },
    { title: "Write a post", sub: "Blog articles", link: { to: "/admin/blog" } },
    { title: "Change the WhatsApp number", sub: wa, link: { to: "/admin/settings" } },
    {
      title: "Edit About, Work or Terms",
      sub: "Other pages",
      link: { to: "/admin/site", tab: "pages" },
    },
    {
      title: "See new enquiries",
      sub: "Leads from the Contact page",
      link: { to: "/admin/leads" },
    },
  ];

  return (
    <div>
      <div className="sticky top-[57px] z-10 -mx-4 -mt-4 lg:top-0 mb-6 border-b border-[#ECE6DC] bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:-mt-6 sm:px-6 lg:-mx-8 lg:-mt-8 lg:px-8">
        <p className="text-sm font-medium text-[#A0702F]">{greet} 👋</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#1B1712]">Start</h1>
      </div>

      <div className="rounded-3xl bg-[#F1E6D2] p-6 sm:p-7">
        <p className="flex items-center gap-2 font-display text-2xl font-semibold text-[#1B1712]">
          <CheckCircle2 className="h-6 w-6 text-emerald-700" /> Your website is up to date
        </p>
        <p className="mt-2 text-[15px] text-[#5B5348]">
          What you see in the preview is what visitors see. Changes save by themselves a second
          after you stop typing.
        </p>
      </div>

      <h2 className="mb-1 mt-8 text-xs font-semibold uppercase tracking-wider text-[#9A8F80]">
        What do you want to do?
      </h2>
      <ul className="grid sm:grid-cols-2 sm:gap-x-8">
        {shortcuts.map((s) => (
          <li key={s.title} className="border-b border-[#ECE6DC]">
            <Link
              to={s.link.to}
              {...("tab" in s.link ? { search: { tab: s.link.tab } } : {})}
              className="group flex items-center justify-between gap-3 py-4"
            >
              <span className="min-w-0">
                <span className="block text-[17px] font-semibold text-[#1B1712] group-hover:text-[#A0702F]">
                  {s.title}
                </span>
                <span className="mt-0.5 block truncate text-sm text-[#7A7064]">{s.sub}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#C9BCA8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#A0702F]" />
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 rounded-3xl border border-[#ECE6DC] p-6">
        <p className="font-display text-xl font-semibold text-[#1B1712]">Admin password</p>
        <p className="mt-1.5 text-sm leading-relaxed text-[#5B5348]">
          Your login is set on the server (Hostinger → your website → Environment variables:
          ADMIN_EMAIL and ADMIN_PASSWORD). If you ever shared the password, change it there.
        </p>
      </div>
    </div>
  );
}
