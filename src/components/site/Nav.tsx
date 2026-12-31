import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  BadgeIndianRupee,
  Briefcase,
  Info,
  Mail,
  MessageSquareQuote,
  Newspaper,
  Phone,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { WhatsAppIcon, WhatsAppLink } from "./WhatsApp";

const links = [
  { to: "/work", label: "Work", n: "01" },
  { to: "/", hash: "pricing", label: "Pricing", n: "02" },
  { to: "/testimonials", label: "Reviews", n: "03" },
  { to: "/about", label: "About", n: "04" },
  { to: "/contact", label: "Contact", n: "05" },
] as const;

const MENU_TILES = [
  { to: "/work", label: "Work", icon: Briefcase },
  { to: "/", hash: "pricing", label: "Pricing", icon: BadgeIndianRupee },
  { to: "/testimonials", label: "Reviews", icon: MessageSquareQuote },
  { to: "/about", label: "About", icon: Info },
  { to: "/contact", label: "Contact", icon: Mail },
  { to: "/blog", label: "Blog", icon: Newspaper },
] as const satisfies readonly {
  to: string;
  hash?: string;
  label: string;
  icon: typeof Briefcase;
}[];

export interface LogoProps {
  className?: string;
  variant?: "mark" | "horizontal" | "full";
  theme?: "dark" | "light";
  showTagline?: boolean;
}

export function Logo({
  className,
  variant = "mark",
  theme = "dark",
  showTagline = false,
}: LogoProps) {
  const markSrc =
    theme === "light" ? "/brand/scaleflow-mark-light.png" : "/brand/scaleflow-mark-dark.png";
  const fullSrc =
    theme === "light" ? "/brand/scaleflow-logo-light.png" : "/brand/scaleflow-logo-dark.png";
  const horizontalSrc =
    theme === "light"
      ? "/brand/scaleflow-horizontal-full-light.png"
      : "/brand/scaleflow-horizontal-full-dark.png";

  if (variant === "full") {
    return (
      <Link
        to="/"
        className={cn("group inline-flex flex-col items-start gap-2", className)}
        aria-label="Scale Flow home"
      >
        <img
          src={fullSrc}
          alt="Scale Flow — Strategic Growth Partner"
          className="h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02] sm:h-16"
          width="210"
          height="160"
        />
      </Link>
    );
  }

  if (variant === "horizontal") {
    return (
      <Link
        to="/"
        className={cn("group inline-flex items-center", className)}
        aria-label="Scale Flow home"
      >
        <img
          src={horizontalSrc}
          alt="Scale Flow — Strategic Growth Partner"
          className="h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02] sm:h-11"
          width="240"
          height="55"
        />
      </Link>
    );
  }

  return (
    <Link
      to="/"
      className={cn(
        "group flex items-center gap-2.5 text-ivory transition-opacity hover:opacity-90",
        className,
      )}
      aria-label="Scale Flow home"
    >
      <img
        src={markSrc}
        alt="Scale Flow Emblem"
        loading="eager"
        decoding="async"
        className="h-7 w-auto object-contain transition-transform duration-300 group-hover:scale-105 sm:h-8"
        width="48"
        height="28"
      />
      <div className="flex flex-col">
        <span className="font-display text-2xl leading-none">
          Scale <span className="text-gold">Flow</span>
        </span>
        {showTagline && (
          <span className="label-mono mt-1 text-[9px] tracking-[0.24em] text-gold/85">
            STRATEGIC GROWTH PARTNER
          </span>
        )}
      </div>
    </Link>
  );
}

export function Nav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        setCompact(window.scrollY > 24);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-[max(env(safe-area-inset-top),0.75rem)] md:px-8">
      <nav
        aria-label="Main"
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between rounded-full border border-ivory/10 px-3 pl-5 text-ivory backdrop-blur-xl transition-[background-color,padding,box-shadow] duration-500 md:px-3 md:pl-6",
          compact || open
            ? "bg-white/85 py-2 shadow-[0_12px_32px_-20px_oklch(0.2_0.02_260/40%)]"
            : "bg-white/60 py-2.5",
        )}
      >
        <Logo theme="light" />
        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.label}>
              <Link
                to={l.to}
                {...("hash" in l ? { hash: l.hash } : {})}
                className="rounded-full px-4 py-2 text-sm font-medium text-ivory/70 transition-colors hover:bg-navy hover:text-ivory"
                activeOptions={{ exact: l.to === "/", includeHash: "hash" in l }}
                activeProps={{ className: "!text-ivory bg-navy" }}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <WhatsAppLink
            message="Hi Scale Flow, I want a website developed."
            className="btn hidden !min-h-0 bg-[linear-gradient(135deg,#25D366,#128C7E)] px-5 py-2.5 text-sm text-white shadow-[0_10px_24px_-12px_rgba(18,140,126,0.9)] hover:brightness-105 sm:inline-flex"
          >
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp us
          </WhatsAppLink>
          <button
            onClick={() => setOpen((o) => !o)}
            className={cn(
              "relative flex h-10 items-center gap-2 rounded-full pl-3.5 pr-3 text-sm font-semibold transition-colors lg:hidden",
              open ? "bg-ivory text-white" : "border border-ivory/15 bg-white text-ivory",
            )}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            <span>{open ? "Close" : "Menu"}</span>
            <span aria-hidden className="relative block h-3 w-4">
              <span
                className={cn(
                  "absolute left-0 h-[2px] w-4 rounded-full bg-current transition-all duration-300",
                  open ? "top-[5px] rotate-45" : "top-0.5",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 h-[2px] rounded-full bg-current transition-all duration-300",
                  open ? "top-[5px] w-4 -rotate-45" : "top-[8px] w-2.5",
                )}
              />
            </span>
          </button>
        </div>
      </nav>

      {/* backdrop */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={cn(
          "fixed inset-0 -z-10 bg-[oklch(0.2_0.02_60/35%)] backdrop-blur-[2px] transition-opacity duration-300 lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      {/* menu card */}
      <div
        id="mobile-menu"
        inert={!open ? true : undefined}
        aria-hidden={!open}
        className={cn(
          "mx-auto mt-2 max-w-md origin-top-right rounded-[1.6rem] border border-ivory/10 bg-white p-3 shadow-[0_30px_60px_-24px_oklch(0.2_0.02_60/45%)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden",
          open ? "scale-100 opacity-100" : "pointer-events-none -translate-y-2 scale-95 opacity-0",
        )}
      >
        <ul className="grid grid-cols-3 gap-2">
          {MENU_TILES.map((t, i) => (
            <li
              key={t.label}
              className={cn(
                "transition-all duration-300",
                open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
              )}
              style={{ transitionDelay: open ? `${40 + i * 30}ms` : "0ms" }}
            >
              <Link
                to={t.to}
                {...("hash" in t ? { hash: t.hash } : {})}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="flex flex-col items-center gap-2 rounded-2xl bg-navy/70 px-2 py-3.5 text-center transition-colors active:bg-gold/15"
                activeOptions={{ exact: t.to === "/" }}
                activeProps={{ className: "!bg-gold/15 ring-1 ring-gold/30" }}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-gold shadow-[var(--shadow-soft)]">
                  <t.icon className="h-[18px] w-[18px]" />
                </span>
                <span className="text-[13px] font-semibold">{t.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
          <WhatsAppLink
            source="mobile_menu"
            message="Hi Scale Flow, I want a website developed."
            tabIndex={open ? 0 : -1}
            className="flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#25D366,#128C7E)] py-3.5 text-sm font-semibold text-white"
          >
            <WhatsAppIcon className="h-5 w-5" /> Chat on WhatsApp
          </WhatsAppLink>
          <a
            href="tel:+919873721207"
            tabIndex={open ? 0 : -1}
            aria-label="Call Scale Flow"
            className="flex w-14 items-center justify-center rounded-2xl border border-ivory/10 bg-white text-gold"
          >
            <Phone className="h-5 w-5" />
          </a>
        </div>
        <p className="mt-3 flex items-center justify-center gap-2 pb-1 text-[11px] text-ivory/55">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-whatsapp opacity-60" />
            <span className="relative h-2 w-2 rounded-full bg-whatsapp" />
          </span>
          Taking new projects · Reply within minutes
        </p>
      </div>
    </header>
  );
}
