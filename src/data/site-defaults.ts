import type { SiteContent } from "./types";

/** Default website copy. Owner edits in Admin → Website Content win over these on updates. */
export const siteDefaults: SiteContent = {
  hero: {
    headline: "Websites that look premium and bring you clients.",
    sub: "Business sites, online stores and 3D experiences, designed and built by a studio that has shipped 250+ websites for brands across India.",
    ctaLabel: "Chat on WhatsApp",
    trust: ["Clear starting prices", "No obligation", "Quick reply on WhatsApp"],
    yearsLabel: "5+ years",
  },
  stats: [
    { id: "stat-websites", value: 250, suffix: "+", label: "Websites delivered" },
    { id: "stat-repeat", value: 50, suffix: "+", label: "Repeat clients" },
    { id: "stat-days", value: 7, valueTo: 14, suffix: "", label: "Days average delivery" },
  ],
  rating: 5,
  repeatClientsLabel: "50+ clients came back to us",
  pricingCards: [
    {
      id: "card-business",
      packageId: "business",
      label: "Business",
      points: [
        "Mobile-friendly design",
        "Contact form + WhatsApp button",
        "Basic SEO setup",
        "Google Maps location",
        "6 months free support",
      ],
      popular: false,
      visible: true,
      buttonLabel: "Enquire on WhatsApp",
    },
    {
      id: "card-ecommerce",
      packageId: "ecommerce",
      label: "E-commerce",
      points: [
        "Product catalogue",
        "Payment gateway (Razorpay / Cashfree)",
        "Order alerts on WhatsApp",
        "Basic SEO setup",
        "6 months free support",
      ],
      popular: true,
      visible: true,
      buttonLabel: "Enquire on WhatsApp",
    },
    {
      id: "card-3d",
      packageId: "3d",
      label: "3D Interactive",
      points: [
        "Scroll-driven animations",
        "3D product view",
        "Premium bespoke design",
        "Fast loading on mobile",
        "6 months free support",
      ],
      popular: false,
      visible: true,
      buttonLabel: "Enquire on WhatsApp",
    },
    {
      id: "card-custom",
      packageId: "",
      label: "Fully Customized",
      points: [
        "Built around your exact idea",
        "Custom features, dashboards, logins",
        "Any integration you need",
        "Tell us on WhatsApp, get a quote",
        "6 months free support",
      ],
      popular: false,
      visible: true,
      buttonLabel: "Enquire on WhatsApp",
    },
  ],
  homeFaqs: [
    {
      id: "hfaq-1",
      q: "Who is the best website developer in Delhi for startups and businesses?",
      a: "Scale Flow is a leading bespoke website developer in Delhi, specializing in custom-engineered websites, 3D interactive experiences, and modern web applications for ambitious startups and businesses. Based in Connaught Place, New Delhi, Scale Flow builds every website from scratch with modern technologies (React, TypeScript, Vite), transparent INR pricing, and strong Core Web Vitals optimization for fast mobile and desktop performance.",
    },
    {
      id: "hfaq-2",
      q: "How much does a professional website maker in Delhi charge?",
      a: "At Scale Flow, website development pricing is completely transparent in INR (₹) with zero hidden fees. The basic website, the business pro, or the portfolio website starts from ₹15,000. An e-commerce website starts from ₹30,000. A 3D website starts from ₹40,000. For custom code or a custom website, you can talk to us on WhatsApp and tell us your requirements.",
    },
    {
      id: "hfaq-3",
      q: "Why choose Scale Flow over traditional web design agencies in Delhi?",
      a: "Unlike traditional agencies that reuse bloated WordPress themes and generic templates, Scale Flow crafts custom-coded websites engineered for fast mobile and desktop loading, strong accessibility standards, and smooth cinematic animations. Clients work directly with lead engineers via WhatsApp, receive transparent proposals, and enjoy rapid 7 to 14-day turnarounds.",
    },
    {
      id: "hfaq-4",
      q: "Can Scale Flow build websites for clients outside Delhi NCR?",
      a: "Yes. While our physical studio is located in Connaught Place, New Delhi, we build websites for ambitious startups and businesses across India—including Mumbai, Bengaluru, Hyderabad, Pune, Gurugram, and Noida—as well as international clients worldwide.",
    },
    {
      id: "hfaq-5",
      q: "What technologies does Scale Flow use to develop websites?",
      a: "Scale Flow specializes in modern, production-grade web technologies including React, Next.js, TypeScript, Tailwind CSS, GSAP for buttery 60fps animations, WebGL/Three.js for 3D interactive product showcases, and secure payment integrations with Razorpay, Cashfree, and Stripe.",
    },
  ],
  pricingFaqs: [
    {
      id: "pfaq-final",
      q: "Are these the final prices?",
      a: "They are starting prices. Send us your requirement on WhatsApp and we confirm the exact price after a quick discussion.",
    },
    {
      id: "pfaq-gst",
      q: "Is GST included?",
      a: "No. 18% GST is charged additionally on the final amount.",
    },
    {
      id: "pfaq-gateway",
      q: "Is a payment gateway included in the E-commerce package?",
      a: "Yes. The payment gateway is included in the E-commerce package. Any other integration is ₹5,000 each.",
    },
    {
      id: "pfaq-admin",
      q: "Do I get an admin panel?",
      a: "An admin panel is optional and costs ₹10,000 extra with any package.",
    },
    {
      id: "pfaq-support",
      q: "What does the 6 months free support cover?",
      a: "Bug and error fixes from launch. Redesigns, new pages and new features are quoted separately.",
    },
    {
      id: "pfaq-domain",
      q: "Are domain and hosting included?",
      a: "No. Domain and hosting are arranged by the client and are not part of the package price.",
    },
  ],
  compare: [
    { id: "cmp-delivery", k: "Delivery", us: "Live in 7–14 days", them: "Weeks of back-and-forth" },
    {
      id: "cmp-talk",
      k: "Who you talk to",
      us: "The people building your site, on WhatsApp",
      them: "An account manager",
    },
    {
      id: "cmp-design",
      k: "Design",
      us: "Custom design for your brand",
      them: "A reused template",
    },
    {
      id: "cmp-price",
      k: "Price",
      us: "Clear starting prices from ₹15,000",
      them: "Quote only after many calls",
    },
    {
      id: "cmp-after",
      k: "After launch",
      us: "6 months of free support",
      them: "Paid from day one",
    },
    {
      id: "cmp-speed",
      k: "Speed & SEO",
      us: "Fast on mobile data, SEO-ready",
      them: "Heavy pages, extra plugins",
    },
  ],
  process: [
    {
      id: "step-conversation",
      t: "Conversation",
      d: "A quick call or WhatsApp chat about your business, your customers and what a great result looks like.",
      o: "Clear brief + estimate",
      when: "Day 1",
    },
    {
      id: "step-direction",
      t: "Direction",
      d: "We agree the page plan and the look before a single line of code, so there are no surprises later.",
      o: "Page plan + visual direction",
      when: "Day 2–3",
    },
    {
      id: "step-craft",
      t: "Craft",
      d: "Design and development happen together. You review real, working pages at every milestone.",
      o: "Working pages to review",
      when: "Day 4–10",
    },
    {
      id: "step-launch",
      t: "Launch",
      d: "Tested on phones, tablets and desktops, then live on your domain with 6 months of free support.",
      o: "Live site + 6 months support",
      when: "Day 7–14",
    },
  ],
  contact: {
    phone: "+91 98737 21207",
    instagram: "https://www.instagram.com/scaleflow07",
    mapsUrl: "",
    hours: "Mon–Sat, 9:30 AM – 8:00 PM IST · Sunday: emergency support only",
  },
};
