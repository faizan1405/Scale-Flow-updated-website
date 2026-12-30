import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { WhatsAppIcon, WhatsAppLink } from "./WhatsApp";

const links = [
  { to: "/work", label: "Work", n: "01" },
  { to: "/", hash: "pricing", label: "Pricing", n: "02" },
  { to: "/testimonials", label: "Reviews", n: "03" },
  { to: "/about", label: "About", n: "04" },
  { to: "/contact", label: "Contact", n: "05" },
] as const;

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
          <Link
            to="/build-your-website"
            className="hidden rounded-full px-4 py-2 text-sm font-medium text-ivory/75 transition-colors hover:text-gold md:inline-flex lg:hidden xl:inline-flex"
          >
            Get estimate
          </Link>
          <WhatsAppLink
            message="Hi Scale Flow, I want a website developed."
            className="btn hidden !min-h-0 bg-[linear-gradient(135deg,#25D366,#128C7E)] px-5 py-2.5 text-sm text-white shadow-[0_10px_24px_-12px_rgba(18,140,126,0.9)] hover:brightness-105 sm:inline-flex"
          >
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp us
          </WhatsAppLink>
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/15 bg-white lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        inert={!open ? true : undefined}
        className={cn(
          "fixed inset-0 -z-10 flex flex-col justify-between bg-midnight px-6 pb-10 pt-28 transition-[clip-path] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] lg:hidden",
          open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]",
        )}
        aria-hidden={!open}
      >
        <ul className="flex flex-col gap-1">
          {[
            ...links,
            { to: "/build-your-website", label: "Get Free Estimate", n: "06" } as const,
          ].map((l, i) => (
            <li
              key={l.label}
              className={cn(
                "transition-all duration-700",
                open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
              )}
              style={{ transitionDelay: open ? `${150 + i * 60}ms` : "0ms" }}
            >
              <Link
                to={l.to}
                {...("hash" in l ? { hash: l.hash } : {})}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="flex items-baseline gap-4 border-b border-ivory/10 py-4"
              >
                <span className="label-mono text-gold">{l.n}</span>
                <span className="font-display text-4xl">{l.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="space-y-4">
          <div className="flex gap-5 text-sm text-ivory/60">
            <Link to="/videos" tabIndex={open ? 0 : -1}>
              Videos
            </Link>
            <Link to="/blog" tabIndex={open ? 0 : -1}>
              Blog
            </Link>
          </div>
          <WhatsAppLink
            message="Hi Scale Flow, I want a website developed."
            tabIndex={open ? 0 : -1}
            className="btn w-full bg-whatsapp py-4 font-semibold text-white"
          >
            <WhatsAppIcon className="h-5 w-5" /> Chat on WhatsApp
          </WhatsAppLink>
        </div>
      </div>
    </header>
  );
}
