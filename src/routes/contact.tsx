import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { useDB } from "@/data/store";
import { Words } from "@/components/site/Words";
import { btnPrimary } from "@/components/site/Magnetic";
import { WhatsAppIcon, WhatsAppLink } from "@/components/site/WhatsApp";
import { useReveal } from "@/lib/motion";
import { CONTACT_PAGE_SCHEMA, getBreadcrumbSchema } from "@/lib/seo-schema";
import { submitLeadFn } from "@/lib/leads";
import { trackEvent } from "@/lib/analytics";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Scale Flow | Best Website Maker & Developer in Delhi" },
      {
        name: "description",
        content:
          "Connect with Scale Flow, the premier website maker and web developer in Connaught Place, New Delhi. Get instant website cost estimates, visit our studio, or chat on WhatsApp.",
      },
      {
        name: "keywords",
        content:
          "contact scale flow, website maker in delhi, website developer in delhi, web design agency connaught place, website development studio delhi, hire website maker delhi",
      },
      { property: "og:title", content: "Contact Scale Flow | Web Developer in Delhi" },
      {
        property: "og:description",
        content:
          "Visit our Delhi studio in Connaught Place or chat on WhatsApp. Transparent pricing in INR and instant estimates.",
      },
      { property: "og:url", content: "https://www.joinscaleflow.in/contact" },
      { property: "og:type", content: "website" },
      {
        property: "og:image",
        content: "https://www.joinscaleflow.in/brand/scaleflow-social-card.png",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Contact Scale Flow | Website Maker in Delhi" },
      {
        name: "twitter:description",
        content: "Bespoke websites and digital experiences built in New Delhi, India.",
      },
      {
        name: "twitter:image",
        content: "https://www.joinscaleflow.in/brand/scaleflow-social-card.png",
      },
    ],
    links: [{ rel: "canonical", href: "https://www.joinscaleflow.in/contact" }],
  }),
  component: Contact,
});

function Contact() {
  const { settings } = useDB();
  const ref = useReveal<HTMLElement>();
  const digits = settings.whatsapp.replace(/\D/g, "");
  const display = "+" + digits.replace(/^(\d{2})(\d{5})(\d+)$/, "$1 $2 $3");
  const email = settings.email || "business@joinscaleflow.in";

  const [form, setForm] = useState({
    name: "",
    business: "",
    phone: "",
    email: "",
    message: "",
    website: "",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleInquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (form.name.trim().length < 2) {
      setFormError("Please enter your name.");
      return;
    }
    if (!/^\+?[\d\s-]{8,18}$/.test(form.phone.trim())) {
      setFormError("Please enter a valid phone / WhatsApp number.");
      return;
    }
    if (form.message.trim().length < 5) {
      setFormError("Please share a short summary of what you want to build.");
      return;
    }
    setSubmitting(true);
    try {
      await submitLeadFn({
        data: {
          source: "contact",
          name: form.name.trim(),
          business: form.business.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
          website: form.website,
        },
      });
      trackEvent("generate_lead", {
        event_category: "lead",
        lead_source: "contact_form",
      });
      setSubmitted(true);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not send inquiry. Please try WhatsApp.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ];

  const field = "w-full rounded-xl border px-4 py-3 text-sm text-ivory";
  const label = "mb-1.5 block text-xs font-medium text-ivory/65";

  return (
    <main id="main" ref={ref} className="surface-light px-5 pb-16 pt-28 sm:px-8 md:px-12 md:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(CONTACT_PAGE_SCHEMA) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getBreadcrumbSchema(breadcrumbs)) }}
      />

      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="max-w-2xl">
          <p data-reveal className="label-mono mb-4 text-gold">
            Contact · Connaught Place, New Delhi
          </p>
          <Words
            as="h1"
            text="Let's build something exceptional."
            italicLast
            className="font-display block t-display"
          />
          <p data-reveal className="mt-5 text-base leading-relaxed text-ivory/65">
            Tell us what you need. We usually reply within 15 minutes during business hours.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Form */}
          <div data-reveal className="card-soft p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-display text-2xl">Send your project brief</h2>
            <p className="mt-1 text-sm text-ivory/55">Takes under a minute. No spam, ever.</p>
            {submitted ? (
              <div
                role="status"
                className="mt-6 rounded-2xl border border-gold/30 bg-gold/10 p-6 text-sm text-ivory"
              >
                <p className="flex items-center gap-2 font-semibold text-gold">
                  <Check className="h-4 w-4" /> Brief received — we&apos;ll reach out shortly.
                </p>
                <p className="mt-2 text-ivory/75">
                  Want an even faster reply? Continue on WhatsApp with your summary prefilled.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <WhatsAppLink
                    source="contact_form_followup"
                    message={`Hi Scale Flow, I'm ${form.name}${form.business ? ` from ${form.business}` : ""}. ${form.message}`}
                    className="btn btn-md bg-whatsapp text-white"
                  >
                    <WhatsAppIcon className="h-4 w-4" /> Continue on WhatsApp
                  </WhatsAppLink>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({
                        name: "",
                        business: "",
                        phone: "",
                        email: "",
                        message: "",
                        website: "",
                      });
                    }}
                    className="rounded-full border border-ivory/20 px-4 py-2 text-xs text-ivory/80 hover:border-gold hover:text-gold"
                  >
                    Send another inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleInquirySubmit}
                className="mt-6 grid gap-4 sm:grid-cols-2"
                noValidate
              >
                <input
                  type="text"
                  name="website"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />
                <label className="block">
                  <span className={label}>Your name *</span>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Full name"
                    autoComplete="name"
                    className={field}
                  />
                </label>
                <label className="block">
                  <span className={label}>Phone / WhatsApp *</span>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    autoComplete="tel"
                    className={field}
                  />
                </label>
                <label className="block">
                  <span className={label}>Business / brand</span>
                  <input
                    type="text"
                    value={form.business}
                    onChange={(e) => setForm({ ...form, business: e.target.value })}
                    placeholder="Company name"
                    autoComplete="organization"
                    className={field}
                  />
                </label>
                <label className="block">
                  <span className={label}>Email (optional)</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@company.com"
                    autoComplete="email"
                    className={field}
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className={label}>What do you want to build? *</span>
                  <textarea
                    rows={3}
                    required
                    maxLength={1500}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Type of website, timeline, reference links…"
                    className={field}
                  />
                </label>
                {formError && (
                  <p role="alert" className="text-xs text-coral sm:col-span-2">
                    {formError}
                  </p>
                )}
                <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
                  <button
                    type="submit"
                    disabled={submitting}
                    className={btnPrimary + " w-full sm:w-auto disabled:opacity-50"}
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? "Sending..." : "Send brief"}
                  </button>
                  <Link
                    to="/build-your-website"
                    className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-gold hover:underline"
                  >
                    Or get an instant price <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </form>
            )}
          </div>

          {/* Quick contact */}
          <div data-reveal className="space-y-4 lg:col-span-5">
            <WhatsAppLink
              message="Hi Scale Flow, I'd like an estimate for my website."
              source="contact_page"
              className="group flex items-center gap-4 rounded-[1.25rem] bg-[linear-gradient(135deg,#25D366,#128C7E)] p-5 text-white shadow-[0_24px_50px_-24px_rgba(18,140,126,0.8)] transition-transform hover:-translate-y-0.5"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/20">
                <WhatsAppIcon className="h-6 w-6" />
              </span>
              <span className="flex-1">
                <span className="block text-xs text-white/80">Fastest reply</span>
                <span className="block text-lg font-semibold">Chat on WhatsApp</span>
              </span>
              <ArrowUpRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </WhatsAppLink>
            <a
              href={`tel:+${digits}`}
              className="card-soft flex items-center gap-4 p-5 transition-colors hover:border-gold/40"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold/12 text-gold">
                <Phone className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-xs text-ivory/50">Call us</span>
                <span className="block font-semibold">{display}</span>
              </span>
            </a>
            <a
              href={`mailto:${email}`}
              className="card-soft flex items-center gap-4 p-5 transition-colors hover:border-gold/40"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold/12 text-gold">
                <Mail className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs text-ivory/50">Email</span>
                <span className="block truncate font-semibold">{email}</span>
              </span>
            </a>
            <div className="card-soft p-5">
              <a
                href="https://maps.google.com/?q=Regal+Building+Connaught+Place+New+Delhi"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold/12 text-gold">
                  <MapPin className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-xs text-ivory/50">Studio · open in Maps</span>
                  <span className="block text-sm leading-relaxed text-ivory/80">
                    3rd Floor, 44, Regal Building, 69, Connaught Cir, Connaught Place, New Delhi
                    110001
                  </span>
                </span>
              </a>
              <p className="mt-4 flex items-center gap-2 border-t border-ivory/10 pt-4 text-xs text-ivory/60">
                <Clock className="h-4 w-4 text-gold" /> Mon–Sat, 9:30 AM – 8:00 PM IST · Sunday:
                emergency support only
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
