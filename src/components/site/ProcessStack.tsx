import { useRef } from "react";
import { CheckCircle2, MessagesSquare, PenTool, Rocket, Code2 } from "lucide-react";
import { useGsapEffect, prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useDB } from "@/data/store";

/**
 * "How we work" as a stack of sticky 3D cards: each step pins, the next one slides over it
 * and the previous card tilts back and dims. Pure CSS sticky does the stacking (works on every
 * phone); GSAP only adds the depth on top, and is skipped for reduced motion.
 */
export const PROCESS_STEPS = [
  {
    t: "Conversation",
    d: "A quick call or WhatsApp chat about your business, your customers and what a great result looks like.",
    o: "Clear brief + estimate",
    when: "Day 1",
    icon: MessagesSquare,
    tint: "oklch(0.93 0.04 75)",
  },
  {
    t: "Direction",
    d: "We agree the page plan and the look before a single line of code, so there are no surprises later.",
    o: "Page plan + visual direction",
    when: "Day 2–3",
    icon: PenTool,
    tint: "oklch(0.93 0.035 40)",
  },
  {
    t: "Craft",
    d: "Design and development happen together. You review real, working pages at every milestone.",
    o: "Working pages to review",
    when: "Day 4–10",
    icon: Code2,
    tint: "oklch(0.93 0.03 150)",
  },
  {
    t: "Launch",
    d: "Tested on phones, tablets and desktops, then live on your domain with 6 months of free support.",
    o: "Live site + 6 months support",
    when: "Day 7–14",
    icon: Rocket,
    tint: "oklch(0.93 0.03 250)",
  },
] as const;

export function ProcessStack({ className }: { className?: string }) {
  const root = useRef<HTMLOListElement>(null);
  const { site } = useDB();
  // Text comes from Admin → Website Content; icon + tint follow the step position.
  const steps = site.process.map((p, i) => {
    const look = PROCESS_STEPS[i % PROCESS_STEPS.length]!;
    return { ...p, icon: look.icon, tint: look.tint };
  });

  useGsapEffect(({ gsap }) => {
    const el = root.current;
    if (!el || prefersReducedMotion() || !window.matchMedia("(min-width: 768px)").matches) return;
    const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-step-card]"));
    const ctx = gsap.context(() => {
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        gsap.to(card, {
          scale: 0.92,
          rotateX: 8,
          opacity: 0.55,
          ease: "none",
          scrollTrigger: { trigger: next, start: "top 85%", end: "top 30%", scrub: true },
        });
      });
      gsap.fromTo(
        "[data-step-fill]",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 60%", end: "bottom 60%", scrub: true },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div className={cn("relative", className)}>
      {/* phones: compact vertical timeline */}
      <ol className="card-soft relative p-4 md:hidden">
        {steps.map((s, i) => {
          const Icon = s.icon;
          const last = i === steps.length - 1;
          return (
            <li key={s.id} className="relative flex gap-3.5 pb-5 last:pb-0">
              {!last && (
                <span
                  aria-hidden
                  className="absolute left-[1.15rem] top-11 bottom-1 w-px bg-[linear-gradient(to_bottom,var(--gold),transparent)] opacity-40"
                />
              )}
              <span
                className="relative flex h-[2.3rem] w-[2.3rem] shrink-0 items-center justify-center rounded-xl text-gold shadow-[var(--shadow-soft)]"
                style={{ background: `linear-gradient(145deg, oklch(1 0 0), ${s.tint})` }}
              >
                <Icon className="h-[1.1rem] w-[1.1rem]" />
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[15px] font-semibold">
                    <span className="mr-1.5 font-mono text-xs text-gold">0{i + 1}</span>
                    {s.t}
                  </h3>
                  <span className="shrink-0 rounded-full bg-gold/10 px-2 py-0.5 text-[10.5px] font-semibold text-gold">
                    {s.when}
                  </span>
                </div>
                <p className="mt-1 text-[13px] leading-snug text-ivory/60">{s.d}</p>
                <p className="mt-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-ivory/75">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-gold" /> {s.o}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
      {/* progress rail (desktop) */}
      <div
        aria-hidden
        className="absolute bottom-10 left-[1.65rem] top-10 hidden w-px bg-ivory/10 md:block"
      >
        <div data-step-fill className="h-full w-full origin-top bg-gold" />
      </div>
      <ol
        ref={root}
        className="relative hidden md:block md:space-y-10"
        style={{ perspective: "1400px" }}
      >
        {steps.map((s, i) => {
          const Icon = s.icon;
          return (
            <li
              key={s.id}
              className="w-[84vw] shrink-0 snap-start sm:w-[60vw] md:sticky md:w-auto md:pl-16"
              style={{ top: `calc(5.5rem + ${i * 1.1}rem)` }}
            >
              <span
                aria-hidden
                className="absolute left-0 top-8 hidden h-[3.3rem] w-[3.3rem] items-center justify-center rounded-full border border-gold/30 bg-white font-mono text-sm text-gold shadow-[var(--shadow-soft)] md:flex"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <article
                data-step-card
                className="card-soft relative grid h-full origin-top overflow-hidden p-5 [transform-style:preserve-3d] sm:p-8 md:grid-cols-12 md:items-center md:gap-8 md:p-10"
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full blur-3xl"
                  style={{ backgroundColor: s.tint }}
                />
                <div className="relative md:col-span-7">
                  <div className="flex items-center gap-3">
                    <span className="label-mono text-gold">
                      Step {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="chip !py-1 !text-[11px]">{s.when}</span>
                  </div>
                  <h3 className="font-display mt-4 t-h3 md:!text-4xl">{s.t}</h3>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-ivory/65 md:mt-4 md:text-base">
                    {s.d}
                  </p>
                  <p className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-navy/80 px-3.5 py-2 text-xs font-semibold text-ivory/80 md:mt-6 md:rounded-full md:px-4 md:text-sm">
                    <CheckCircle2 className="h-4 w-4 text-gold" /> You get: {s.o}
                  </p>
                </div>
                {/* 3D icon tile */}
                <div className="absolute right-4 top-4 flex justify-center md:relative md:right-auto md:top-auto md:col-span-5">
                  <div
                    className="relative h-14 w-14 md:h-44 md:w-44"
                    style={{ perspective: "600px" }}
                  >
                    <div
                      className="absolute inset-0 rounded-2xl border border-white/70 md:rounded-[2rem] shadow-deep [transform:rotateX(14deg)_rotateY(-18deg)]"
                      style={{
                        background: `linear-gradient(145deg, oklch(1 0 0), ${s.tint})`,
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center [transform:rotateX(14deg)_rotateY(-18deg)_translateZ(12px)] md:[transform:rotateX(14deg)_rotateY(-18deg)_translateZ(30px)]">
                      <Icon className="h-6 w-6 text-gold md:h-14 md:w-14 md:text-gold drop-shadow-[0_10px_12px_oklch(0.5_0.09_65/35%)] md:h-16 md:w-16" />
                    </div>
                    <span
                      aria-hidden
                      className="font-display absolute -bottom-3 -right-3 hidden text-7xl md:block text-ivory/[0.07] md:text-8xl"
                    >
                      {i + 1}
                    </span>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
