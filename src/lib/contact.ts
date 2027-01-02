import { useDB } from "@/data/store";

const pretty = (digits: string) => "+" + digits.replace(/^(\d{2})(\d{5})(\d+)$/, "$1 $2 $3");

/** Contact details from Settings + Admin → Website Content, in ready-to-use form. */
export function useContact() {
  const { settings, site } = useDB();
  const waDigits = settings.whatsapp.replace(/\D/g, "");
  const callDigits = (site.contact.phone || settings.whatsapp).replace(/\D/g, "");
  const rawLocation = settings.location;
  const location = rawLocation.replace(/Delhi\s+1$/, "Delhi 110001");
  return {
    email: settings.email || "business@joinscaleflow.in",
    location,
    whatsappDisplay: pretty(waDigits),
    callDisplay: pretty(callDigits),
    callHref: `tel:+${callDigits}`,
    instagram: site.contact.instagram,
    hours: site.contact.hours,
    mapsHref:
      site.contact.mapsUrl ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`,
  };
}
