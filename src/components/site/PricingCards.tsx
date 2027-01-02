import { Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { useDB } from "@/data/store";
import { formatINR } from "@/lib/quote";
import { cn } from "@/lib/utils";
import { Rail } from "./Rail";
import { WhatsAppIcon, WhatsAppLink } from "./WhatsApp";

export function PricingCards({ showNote = true }: { showNote?: boolean }) {
  const { packages, site } = useDB();
  // Cards (labels, points, popular, show/hide) come from Admin → Website Content.
  // Prices come from Admin → Pricing & Quotes (packages).
  const cards = site.pricingCards
    .filter((c) => c.visible)
    .map((c) => ({ ...c, custom: !c.packageId }));
  return (
    <>
      <Rail
        label="packages"
        trackClassName="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 pt-5 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:items-stretch md:gap-5 lg:grid-cols-4 md:overflow-visible md:px-0 md:pb-2 md:pt-6 [&::-webkit-scrollbar]:hidden"
      >
        {cards.map((c) => {
          const pkg = c.custom ? undefined : packages.find((p) => p.id === c.packageId);
          if (pkg && !pkg.enabled) return null;
          return (
            <div
              key={c.id}
              data-reveal
              className={cn(
                "card-soft relative flex w-[82vw] shrink-0 snap-center flex-col p-6 sm:w-[60vw] md:w-auto md:p-8",
                c.popular &&
                  "border-gold/50 bg-[linear-gradient(180deg,oklch(0.985_0.012_75),oklch(1_0_0))] shadow-deep ring-4 ring-gold/10",
              )}
            >
              {c.popular && (
                <span className="absolute -top-3 left-7 rounded-full bg-gold px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                  Most popular
                </span>
              )}
              <h3 className="font-display text-2xl">{c.label}</h3>
              <p className="mt-5 text-sm text-ivory/55">{c.custom ? "Price" : "Starting from"}</p>
              <p className="font-display mt-1 text-[2.4rem] leading-none">
                {c.custom ? "Custom quote" : pkg?.price != null ? formatINR(pkg.price) : "Custom"}
              </p>
              <p className="mt-1 text-xs text-grey">
                {c.custom ? "Based on your requirements" : "+ 18% GST"}
              </p>
              <ul className="mt-7 flex-1 space-y-3 text-sm">
                {c.points.map((pt, i) => (
                  <li
                    key={`${i}-${pt}`}
                    className={cn(
                      "flex items-start gap-2.5",
                      /support/i.test(pt) && "font-semibold",
                    )}
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {pt}
                  </li>
                ))}
              </ul>
              <WhatsAppLink
                source={`pricing_${c.id}`}
                message={
                  c.custom
                    ? "Hi Scale Flow, I want a fully customized website. Here is my requirement:"
                    : `Hi Scale Flow, I'm interested in the ${c.label} website (starting ${pkg?.price != null ? formatINR(pkg.price) : ""}). Please share details.`
                }
                className={cn(
                  "mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition",
                  "bg-[linear-gradient(135deg,#25D366,#128C7E)] text-white shadow-[0_12px_28px_-12px_rgba(18,140,126,0.9)] hover:brightness-105",
                )}
              >
                <WhatsAppIcon className="h-4 w-4" />
                {c.buttonLabel || "Enquire on WhatsApp"}
              </WhatsAppLink>
            </div>
          );
        })}
      </Rail>
      {showNote && (
        <div
          data-reveal
          className="mx-auto mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-center"
        >
          <Link
            to="/pricing"
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/25 bg-white px-4 py-2 text-sm font-semibold text-gold shadow-[var(--shadow-soft)] transition-colors hover:border-gold hover:bg-gold hover:text-white"
          >
            See full pricing details →
          </Link>
          <Link
            to="/terms"
            className="text-xs font-medium text-grey underline-offset-4 transition-colors hover:text-ivory hover:underline"
          >
            Terms &amp; Conditions apply
          </Link>
        </div>
      )}
    </>
  );
}
