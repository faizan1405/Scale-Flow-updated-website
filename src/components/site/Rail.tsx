import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Mobile horizontal carousel: snap track + left/right arrows + gentle autoplay.
 * On md+ the track usually becomes a grid (via trackClassName) and the arrows hide.
 * Autoplay pauses while the user touches/hovers, when off-screen, and for reduced motion.
 */
export function Rail({
  children,
  trackClassName,
  className,
  interval = 4000,
  label = "items",
}: {
  children: ReactNode;
  trackClassName: string;
  className?: string;
  interval?: number;
  label?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const pausedUntil = useRef(0);
  const [visible, setVisible] = useState(false);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    if (items.length === 0) return;

    // Find which child card is currently closest to the viewport center of the track
    const viewCenter = el.scrollLeft + el.clientWidth / 2;
    let currentIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < items.length; i++) {
      const item = items[i]!;
      const itemCenter = item.offsetLeft + item.offsetWidth / 2;
      const dist = Math.abs(itemCenter - viewCenter);
      if (dist < bestDist) {
        bestDist = dist;
        currentIdx = i;
      }
    }

    const nextIdx = (currentIdx + dir + items.length) % items.length;
    const target = items[nextIdx]!;
    const centeredLeft = target.offsetLeft - (el.clientWidth - target.offsetWidth) / 2;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = Math.max(0, Math.min(maxScroll, centeredLeft));
    el.scrollTo({ left, behavior: "smooth" });
  };

  const hold = (ms = 6000) => {
    pausedUntil.current = Date.now() + ms;
  };

  useEffect(() => {
    const el = track.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting), {
      threshold: 0.4,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(min-width: 768px)").matches) return;
    const id = window.setInterval(() => {
      if (document.hidden || Date.now() < pausedUntil.current) return;
      step(1);
    }, interval);
    return () => window.clearInterval(id);
  }, [visible, interval]);

  const arrow =
    "flex h-10 w-10 items-center justify-center rounded-full border border-ivory/10 bg-white text-ivory shadow-[0_8px_20px_-12px_rgba(0,0,0,0.4)] transition active:scale-90 active:bg-gold active:text-white";

  return (
    <div className={cn("relative", className)}>
      <div
        ref={track}
        className={trackClassName}
        onTouchStart={() => hold()}
        onPointerDown={() => hold()}
        onMouseEnter={() => hold(60_000)}
        onMouseLeave={() => hold(1500)}
      >
        {children}
      </div>
      <div className="mt-2 flex items-center justify-center gap-3 md:hidden">
        <button
          type="button"
          aria-label={`Previous ${label}`}
          onClick={() => {
            hold();
            step(-1);
          }}
          className={arrow}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ivory/40">
          Swipe
        </span>
        <button
          type="button"
          aria-label={`Next ${label}`}
          onClick={() => {
            hold();
            step(1);
          }}
          className={arrow}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
