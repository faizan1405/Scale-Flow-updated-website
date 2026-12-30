import { afterEach, describe, expect, it, vi } from "vitest";
import {
  trackCalculatorLead,
  trackEvent,
  trackQuotePdfDownload,
  trackWhatsAppClick,
} from "./analytics";

describe("GA4 conversion tracking helper", () => {
  afterEach(() => {
    delete (window as unknown as { gtag?: unknown }).gtag;
  });

  it("no-ops safely when window.gtag is unavailable", () => {
    expect(() => trackEvent("whatsapp_click", { source: "test" })).not.toThrow();
    expect(() => trackWhatsAppClick("fab")).not.toThrow();
  });

  it("forwards whatsapp_click, quote_pdf_download, and generate_lead events to gtag", () => {
    const gtag = vi.fn();
    (window as unknown as { gtag?: unknown }).gtag = gtag;

    trackWhatsAppClick("floating_fab", "Chat on WhatsApp");
    expect(gtag).toHaveBeenCalledWith(
      "event",
      "whatsapp_click",
      expect.objectContaining({
        source: "floating_fab",
        event_label: "Chat on WhatsApp",
      }),
    );

    trackQuotePdfDownload({
      packageId: "ecommerce",
      packageName: "E-commerce Website",
      estimatedTotal: 35000,
      addonsCount: 1,
      isCustom: false,
    });
    expect(gtag).toHaveBeenCalledWith(
      "event",
      "quote_pdf_download",
      expect.objectContaining({
        package_id: "ecommerce",
        currency: "INR",
        value: 35000,
        redownload: false,
      }),
    );

    trackCalculatorLead({
      packageId: "ecommerce",
      packageName: "E-commerce Website",
      estimatedTotal: 35000,
      addonsCount: 1,
      isCustom: false,
      pdfStatus: "ok",
      whatsappStatus: "ok",
    });
    expect(gtag).toHaveBeenCalledWith(
      "event",
      "generate_lead",
      expect.objectContaining({
        lead_source: "website_cost_calculator",
        currency: "INR",
        value: 35000,
        pdf_status: "ok",
        whatsapp_status: "ok",
      }),
    );
  });
});
