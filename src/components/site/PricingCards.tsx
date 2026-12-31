import { Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { useDB } from "@/data/store";
import { formatINR } from "@/lib/quote";
import { cn } from "@/lib/utils";
import { Rail } from "./Rail";
import { WhatsAppIcon, WhatsAppLink } from "./WhatsApp";

/** The four website packages. Prices come from the admin-managed packages (db.packages). */
const PRICING: {
  id: string;
  label: string;
  popular?: boolean;
  custom?: boolean;
  points: string[];
}[] = [
  {
    id: "business",
    label: "Business",
    points: [
      "Mobile-friendly design",
      "Contact form + WhatsApp button",
      "Basic SEO setup",
      "Google Maps location",
    ],
  },
  {
    id: "ecommerce",
    label: "E-commerce",
    popular: true,
    points: [
      "Product catalogue",
      "Payment gateway (Razorpay / Cashfree)",
      "Order alerts on WhatsApp",
      "Basic SEO setup",
    ],
  },
  {
    id: "3d",
    label: "3D Interactive",
    points: [
      "Scroll-driven animations",
      "3D product view",
      "Premium bespoke design",
      "Fast loading on mobile",
    ],
  },
  {
    id: "custom-card",
    label: "Fully Customized",
    custom: true,
    points: [
      "Built around your exact idea",
      "Custom features, dashboards, logins",
      "Any integration you need",
      "Tell us on WhatsApp, get a quote",
    ],
  },
];

export function PricingCards({ showNote = true }: { showNote?: boolean }) {
  const { packages, features } = useDB();
  const admin = features.find((f) => f.id === "admin");
  return (
    <>
      <Rail
        label="packages"
        trackClassName="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 pt-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:items-stretch md:gap-5 lg:grid-cols-4 md:overflow-visible md:px-0 md:pb-0 md:pt-0 [&::-webkit-scrollbar]:hidden"
      >
        {PRICING.map((c) => {
          const pkg = packages.find((p) => p.id === c.id);
          if (pkg && !pkg.enabled) return null;
          return (
            <div
              key={c.id}
              data-reveal
              className={cn(
                "card-soft relative flex w-[82vw] shrink-0 snap-center flex-col p-6 sm:w-[60vw] md:w-auto md:p-8",
                c.popular &&
                  "border-gold/50 bg-[linear-gradient(180deg,oklch(0.985_0.012_75),oklch(1_0_0))] shadow-deep ring-4 ring-gold/10 md:-my-4 md:py-12",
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
                {c.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {pt}
                  </li>
                ))}
                <li className="flex items-start gap-2.5 font-semibold">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> 6 months free
                  support
                </li>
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
                Enquire on WhatsApp
              </WhatsAppLink>
            </div>
          );
        })}
      </Rail>
      {showNote && (
        <div
          data-reveal
          className="mx-auto mt-10 flex max-w-3xl flex-col items-center gap-3 text-center text-sm text-ivory/70"
        >
          {admin?.price != null && (
            <p>
              Need an admin panel to manage content yourself?{" "}
              <strong className="text-ivory">+{formatINR(admin.price)}</strong> with any package.
            </p>
          )}
          <Link to="/terms" className="text-xs text-grey underline-offset-4 hover:underline">
            Terms &amp; Conditions apply
          </Link>
        </div>
      )}
    </>
  );
}
