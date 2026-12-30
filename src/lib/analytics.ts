/**
 * Privacy-safe GA4 conversion event helper (uses global gtag loaded in __root.tsx).
 * Never sends PII (names, phone numbers, emails) — only non-identifying event metadata.
 */

type GtagFn = (command: "event", eventName: string, params?: Record<string, unknown>) => void;

export function trackEvent(eventName: string, params?: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: GtagFn }).gtag;
  if (typeof gtag !== "function") return;
  try {
    gtag("event", eventName, params);
  } catch {
    // Ignore analytics errors so user flows are never blocked.
  }
}

export function trackWhatsAppClick(source: string, label?: string): void {
  trackEvent("whatsapp_click", {
    event_category: "engagement",
    source,
    ...(label ? { event_label: label } : {}),
    page_path: typeof window !== "undefined" ? window.location.pathname : undefined,
  });
}

export interface QuoteEventParams {
  packageId: string;
  packageName: string;
  estimatedTotal: number | null;
  addonsCount: number;
  isCustom: boolean;
}

export function trackQuotePdfDownload(p: QuoteEventParams, redownload = false): void {
  trackEvent("quote_pdf_download", {
    event_category: "lead",
    package_id: p.packageId,
    package_name: p.packageName,
    addons_count: p.addonsCount,
    is_custom: p.isCustom,
    currency: "INR",
    value: p.estimatedTotal ?? 0,
    redownload,
  });
}

export function trackCalculatorLead(
  p: QuoteEventParams & { pdfStatus: "ok" | "failed"; whatsappStatus: "ok" | "blocked" },
): void {
  trackEvent("generate_lead", {
    event_category: "lead",
    lead_source: "website_cost_calculator",
    package_id: p.packageId,
    package_name: p.packageName,
    addons_count: p.addonsCount,
    is_custom: p.isCustom,
    pdf_status: p.pdfStatus,
    whatsapp_status: p.whatsappStatus,
    currency: "INR",
    value: p.estimatedTotal ?? 0,
  });
}
