import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Instagram, Mail, MapPin, Phone } from "lucide-react";
import { useDB } from "@/data/store";
import { useReveal } from "@/lib/motion";
import { Logo } from "./Nav";
import { WhatsAppIcon, WhatsAppLink } from "./WhatsApp";

const GROUPS = [
  {
    title: "Explore",
    links: [
      { to: "/work", label: "Our Work" },
      { to: "/testimonials", label: "Client Reviews" },
      { to: "/about", label: "About Us" },
      { to: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Get started",
    links: [
      { to: "/build-your-website", label: "Free Estimate" },
      { to: "/", hash: "pricing", label: "Pricing" },
      { to: "/blog", label: "Blog & Insights" },
      { to: "/videos", label: "Motion Vault" },
    ],
  },
] as const;

export function Footer() {
  const { settings } = useDB();
  const ref = useReveal<HTMLElement>();
  const digits = settings.whatsapp.replace(/\D/g, "");
  const display = "+" + digits.replace(/^(\d{2})(\d{5})(\d+)$/, "$1 $2 $3");
  const email = settings.email || "business@joinscaleflow.in";
  return (
    <footer
      ref={ref}
      className="cv-auto relative overflow-hidden px-6 pb-20 pt-6 text-ivory md:px-12 md:pb-8 md:pt-10"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[70vw] -translate-x-1/2 rounded-full bg-gold/[0.07] blur-[120px]"
      />
      <div className="relative mx-auto max-w-7xl">
        {/* Closing call to action */}
        <div className="relative grid gap-8 overflow-hidden rounded-[2rem] border border-ivory/10 bg-white p-8 shadow-deep md:grid-cols-12 md:items-end md:p-14">
          <div
            aria-hidden
            className="mesh-bronze pointer-events-none absolute inset-0 opacity-90"
          />
          <div className="relative md:col-span-7">
            <p className="label-mono mb-5 flex items-center gap-3 text-gold">
              <span className="h-px w-8 bg-gold" /> 250+ websites · 7–14 day delivery
            </p>
            <h2 className="font-display t-h2">
              Have a website in mind?{" "}
              <span className="font-serif-accent text-[1.06em] text-gold">Let's build it.</span>
            </h2>
          </div>
          <div className="relative flex flex-wrap gap-3 md:col-span-5 md:justify-end">
            <Link
              to="/build-your-website"
              className="group inline-flex items-center gap-3 rounded-full bg-ivory px-7 py-4 text-sm font-semibold text-midnight transition-colors duration-300 hover:bg-gold hover:text-white"
            >
              Get Free Estimate{" "}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <WhatsAppLink
              message="Hi Scale Flow, I want a website developed."
              className="inline-flex items-center gap-3 rounded-full border border-ivory/20 bg-white px-7 py-4 text-sm font-semibold transition-colors duration-300 hover:border-whatsapp hover:bg-whatsapp hover:text-white"
            >
              <WhatsAppIcon className="h-4 w-4" /> WhatsApp us
            </WhatsAppLink>
          </div>
        </div>

        {/* Navigation + business information */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:py-16 lg:grid-cols-12 lg:gap-x-10">
          {/* brand */}
          <div className="col-span-2 lg:col-span-4">
            <Logo theme="light" showTagline />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ivory/60">
              Websites, online stores and 3D experiences, designed and built in Connaught Place, New
              Delhi. 250+ websites delivered.
            </p>
            <span className="chip mt-6">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-whatsapp opacity-60" />
                <span className="relative h-2 w-2 rounded-full bg-whatsapp" />
              </span>
              Taking new projects
            </span>
            <div className="mt-6 flex gap-3">
              <a
                href="https://www.instagram.com/scaleflow07"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Scale Flow on Instagram"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/10 bg-white shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-0.5 hover:text-white text-[#E1306C] hover:border-transparent hover:bg-[linear-gradient(45deg,#F58529,#DD2A7B,#8134AF)]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-[18px] w-[18px]"
                  fill="currentColor"
                  aria-hidden
                >
                  <path d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8zm5.4-9.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z" />
                </svg>
              </a>
              <WhatsAppLink
                message="Hi Scale Flow, I want a website developed."
                aria-label="Chat with Scale Flow on WhatsApp"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/10 bg-white shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-0.5 hover:text-white text-[#25D366] hover:border-[#25D366] hover:bg-[#25D366]"
              >
                <WhatsAppIcon className="h-[18px] w-[18px]" />
              </WhatsAppLink>
              <a
                href={`mailto:${email}`}
                aria-label="Email Scale Flow"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/10 bg-white shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-0.5 hover:text-white text-gold hover:border-gold hover:bg-gold"
              >
                <Mail className="h-[18px] w-[18px]" />
              </a>
            </div>
          </div>

          {/* link groups */}
          {GROUPS.map((g) => (
            <nav key={g.title} aria-label={g.title} className="lg:col-span-2">
              <p className="label-mono mb-5 text-gold">{g.title}</p>
              <ul className="space-y-3">
                {g.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      {...("hash" in l ? { hash: l.hash } : {})}
                      className="group inline-flex items-center gap-1.5 text-[15px] text-ivory/75 transition-colors hover:text-ivory"
                    >
                      {l.label}
                      <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* contact */}
          <div className="col-span-2 lg:col-span-4">
            <p className="label-mono mb-5 text-gold">Visit or call</p>
            <ul className="space-y-3">
              <li>
                <a
                  href={`tel:+${digits}`}
                  className="flex items-center gap-3 rounded-2xl border border-ivory/10 bg-white px-4 py-3 text-sm shadow-[var(--shadow-soft)] transition-colors hover:border-gold/40"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/12 text-gold">
                    <Phone className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-xs text-ivory/50">Call us</span>
                    <span className="font-semibold">{display}</span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${email}`}
                  className="flex items-center gap-3 rounded-2xl border border-ivory/10 bg-white px-4 py-3 text-sm shadow-[var(--shadow-soft)] transition-colors hover:border-gold/40"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/12 text-gold">
                    <Mail className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs text-ivory/50">Email</span>
                    <span className="block truncate font-semibold">{email}</span>
                  </span>
                </a>
              </li>
              {settings.location && (
                <li>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.location)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 rounded-2xl border border-ivory/10 bg-white px-4 py-3 text-sm shadow-[var(--shadow-soft)] transition-colors hover:border-gold/40"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/12 text-gold">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-xs text-ivory/50">Studio · open in Maps</span>
                      <span className="block leading-relaxed text-ivory/80">
                        {settings.location}
                      </span>
                    </span>
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div aria-hidden className="relative select-none overflow-hidden pb-2">
          <p className="footer-wordmark font-display text-center leading-[0.8] tracking-[-0.06em]">
            SCALE FLOW
          </p>
        </div>

        <div className="flex flex-col gap-4 border-t border-ivory/10 py-6 pr-16 text-xs text-grey md:flex-row md:items-center md:justify-between">
          <span>
            © {new Date().getFullYear()} {settings.brandName}. All rights reserved.
          </span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/privacy" className="hover:text-ivory">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-ivory">
              Terms &amp; Conditions
            </Link>
            <span>Made in New Delhi</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
