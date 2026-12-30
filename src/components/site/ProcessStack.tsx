import { useRef } from "react";
import { CheckCircle2, MessagesSquare, PenTool, Rocket, Code2 } from "lucide-react";
import { useGsapEffect, prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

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

  useGsapEffect(({ gsap }) => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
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
      {/* progress rail (desktop) */}
      <div
        aria-hidden
        className="absolute bottom-10 left-[1.65rem] top-10 hidden w-px bg-ivory/10 md:block"
      >
        <div data-step-fill className="h-full w-full origin-top bg-gold" />
      </div>
      <ol ref={root} className="relative space-y-6 md:space-y-10" style={{ perspective: "1400px" }}>
        {PROCESS_STEPS.map((s, i) => {
          const Icon = s.icon;
          return (
            <li
              key={s.t}
              className="sticky md:pl-16"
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
                className="card-soft relative grid origin-top overflow-hidden p-6 [transform-style:preserve-3d] sm:p-8 md:grid-cols-12 md:items-center md:gap-8 md:p-10"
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
                  <h3 className="font-display mt-4 text-4xl md:text-5xl">{s.t}</h3>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-ivory/65">{s.d}</p>
                  <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-navy/80 px-4 py-2 text-sm font-semibold text-ivory/80">
                    <CheckCircle2 className="h-4 w-4 text-gold" /> You get: {s.o}
                  </p>
                </div>
                {/* 3D icon tile */}
                <div className="relative mt-8 flex justify-center md:col-span-5 md:mt-0">
                  <div
                    className="relative h-36 w-36 md:h-44 md:w-44"
                    style={{ perspective: "600px" }}
                  >
                    <div
                      className="absolute inset-0 rounded-[2rem] border border-white/70 shadow-deep [transform:rotateX(14deg)_rotateY(-18deg)]"
                      style={{
                        background: `linear-gradient(145deg, oklch(1 0 0), ${s.tint})`,
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center [transform:rotateX(14deg)_rotateY(-18deg)_translateZ(30px)]">
                      <Icon className="h-14 w-14 text-gold drop-shadow-[0_10px_12px_oklch(0.5_0.09_65/35%)] md:h-16 md:w-16" />
                    </div>
                    <span
                      aria-hidden
                      className="font-display absolute -bottom-3 -right-3 text-7xl text-ivory/[0.07] md:text-8xl"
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
