import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/types";
import { SiteMock } from "./SiteMock";
import { prefersReducedMotion, useGsapEffect } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Editorial hero composition: layered panels of real portfolio screenshots.
 * Intro: main panel unmasks, back panel and phone emerge in a stagger, then cursor depth becomes active.
 * Picking a project from the index swaps the panels with a masked transition.
 */
export function HeroStack({
  projects,
  labels,
  autoplayMs = 4500,
}: {
  projects: Project[];
  /** Optional chip labels (e.g. industry names) shown instead of project titles. */
  labels?: string[];
  autoplayMs?: number;
}) {
  const list = projects.slice(0, labels?.length ?? 6);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const n = list.length;
  const main = list[active % Math.max(n, 1)];
  const back = list[(active + 1) % Math.max(n, 1)];
  // Phone shows the active project's own mobile view when it has one, so no device is ever empty.
  const phone = main?.mobileScreenshots[0]
    ? main
    : (list.find((p, i) => i !== active % n && p.mobileScreenshots[0]) ?? main);

  // Gentle autoplay through the industries; resets whenever active changes and pauses on hover/focus.
  useEffect(() => {
    if (n < 2 || paused || prefersReducedMotion()) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % n), autoplayMs);
    return () => window.clearInterval(id);
  }, [n, paused, autoplayMs, active]);

  // Intro sequence + cursor depth + gentle scroll hand-off (desktop only; phones stay light).
  useGsapEffect(
    ({ gsap }) => {
      const el = root.current;
      if (!el || !window.matchMedia("(min-width: 768px)").matches) return;
      const layers = Array.from(el.querySelectorAll<HTMLElement>("[data-depth]"));
      const ctx = gsap.context(() => {
        // scroll: layers drift apart slightly and the composition settles toward the next section
        layers.forEach((l) => {
          const d = Number(l.dataset["depth"]);
          gsap.to(l, {
            yPercent: -d * 14,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 20%", end: "bottom top", scrub: true },
          });
        });
      }, el);

      const fine = window.matchMedia("(pointer: fine)").matches;
      const movers = layers.map((l) => ({
        d: Number(l.dataset["depth"]),
        x: gsap.quickTo(l, "x", { duration: 1.2, ease: "power3.out" }),
        y: gsap.quickTo(l, "y", { duration: 1.2, ease: "power3.out" }),
      }));
      const tilt = {
        rx: gsap.quickTo(el, "rotateX", { duration: 1.4, ease: "power3.out" }),
        ry: gsap.quickTo(el, "rotateY", { duration: 1.4, ease: "power3.out" }),
      };
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        movers.forEach((m) => (m.x(px * m.d * 22), m.y(py * m.d * 16)));
        tilt.ry(px * 5);
        tilt.rx(-py * 4);
      };
      const onLeave = () => {
        movers.forEach((m) => (m.x(0), m.y(0)));
        tilt.rx(0);
        tilt.ry(0);
      };
      const host = el.closest("section") ?? el;
      if (fine) {
        host.addEventListener("pointermove", onMove as EventListener);
        host.addEventListener("pointerleave", onLeave);
      }
      return () => {
        host.removeEventListener("pointermove", onMove as EventListener);
        host.removeEventListener("pointerleave", onLeave);
        ctx.revert();
      };
    },
    [n],
  );

  // Project swap transition (desktop only; phones swap immediately without heavy clipPath repaints).
  useGsapEffect(
    ({ gsap }) => {
      if (first.current) return void (first.current = false);
      const el = root.current;
      if (!el || !window.matchMedia("(min-width: 768px)").matches) return;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          "[data-panel=main]",
          { clipPath: "inset(0% 0% 0% 100% round 18px)" },
          { clipPath: "inset(0% 0% 0% 0% round 18px)", duration: 1.1, ease: "expo.inOut" },
        );
        gsap.fromTo(
          "[data-panel=main] img",
          { scale: 1.1 },
          { scale: 1, duration: 1.4, ease: "expo.out" },
        );
        gsap.fromTo(
          "[data-panel=back]",
          { opacity: 0.2, x: -30 },
          { opacity: 1, x: 0, duration: 1, ease: "expo.out", delay: 0.15 },
        );
        gsap.fromTo(
          "[data-panel=phone]",
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, ease: "expo.out", delay: 0.25 },
        );
      }, el);
      return () => ctx.revert();
    },
    [active],
  );

  if (!main || !back) return null;
  const glow = main.ambient ?? main.palette.accent;

  return (
    <div
      className="relative"
      style={{ perspective: "1400px" }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div
        ref={root}
        className="relative z-10 mx-auto aspect-[1/1] w-full max-w-[640px] sm:aspect-[6/5] md:[transform-style:preserve-3d]"
      >
        {/* ambient light picks up the active project's colour (desktop only to avoid 90px mobile GPU blur) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-[10%] hidden rounded-full opacity-25 blur-[90px] transition-[background-color] duration-1000 md:block"
          style={{ backgroundColor: glow }}
        />

        {/* back panel */}
        <div data-depth="0.5" className="absolute right-0 top-[2%] w-[60%]">
          <button
            data-panel="back"
            type="button"
            onClick={() => setActive((a) => (a + 1) % n)}
            aria-label={`Show ${back.title}`}
            className="block w-full overflow-hidden rounded-[14px] bg-white shadow-deep ring-1 ring-ivory/10 transition-[filter] duration-500 [filter:saturate(0.9)] hover:[filter:saturate(1)]"
          >
            <SiteMock
              project={back}
              chrome={false}
              priority={true}
              sizes="(max-width: 768px) 240px, 420px"
            />
          </button>
        </div>

        {/* main panel */}
        <div
          data-depth="1"
          id="hero-main-panel"
          role="tabpanel"
          aria-labelledby={`tab-hero-${active % n}`}
          className="absolute left-0 top-[20%] w-[84%] sm:top-[22%]"
        >
          <a
            href={main.liveUrl || "/work"}
            target={main.liveUrl ? "_blank" : undefined}
            rel={main.liveUrl ? "noopener noreferrer" : undefined}
            data-panel="main"
            className="group block overflow-hidden rounded-[18px] bg-white shadow-deep ring-1 ring-ivory/10"
            aria-label={`Open ${main.title} live website`}
          >
            <SiteMock project={main} priority={true} sizes="(max-width: 768px) 340px, 560px" />
          </a>
          <p className="mt-4 flex min-w-0 items-center gap-3 pr-[22%] text-sm sm:gap-4">
            <span className="label-mono shrink-0 whitespace-nowrap text-gold">
              {String((active % n) + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
            <a
              href={main.liveUrl || "/work"}
              target={main.liveUrl ? "_blank" : undefined}
              rel={main.liveUrl ? "noopener noreferrer" : undefined}
              className="link-underline inline-flex min-w-0 items-center gap-1.5 font-medium"
            >
              <span className="truncate">{main.title}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
            </a>
          </p>
        </div>

        {/* phone panel */}
        {phone?.mobileScreenshots[0] && (
          <div data-depth="1.8" className="absolute bottom-[4%] right-[2%] w-[24%] sm:bottom-[6%]">
            <div
              data-panel="phone"
              className="overflow-hidden rounded-[20px] border-[4px] border-[oklch(0.2_0.004_260)] bg-[oklch(0.2_0.004_260)] shadow-deep"
            >
              <SiteMock
                project={phone}
                variant="mobile"
                priority={true}
                sizes="(max-width: 768px) 110px, 160px"
              />
            </div>
          </div>
        )}
      </div>

      {/* project index */}
      {n > 1 && (
        <div
          className="relative z-30 -mx-6 mt-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-start sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Featured projects"
        >
          {list.map((p, i) => (
            <button
              key={p.id}
              id={`tab-hero-${i}`}
              type="button"
              role="tab"
              aria-selected={i === active % n}
              aria-controls="hero-main-panel"
              onClick={() => {
                setPaused(true);
                setActive(i);
              }}
              className={cn(
                "shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs transition-colors duration-300",
                i === active % n
                  ? "border-ivory bg-ivory text-midnight"
                  : "border-ivory/15 bg-white/70 text-ivory/70 hover:border-ivory/40 hover:text-ivory",
              )}
            >
              {labels?.[i] ?? p.title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
