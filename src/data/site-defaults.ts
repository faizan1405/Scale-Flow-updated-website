import type { SiteContent } from "./types";

/** Default website copy. Owner edits in Admin → Website Content win over these on updates. */
export const siteDefaults: SiteContent = {
  heroSlides: [],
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
    { id: "stat-days", value: 7, valueTo: 14, suffix: " days", label: "Fast delivery" },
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
      a: "Yes. Payment gateway integration is included in the E-commerce package. Any additional third-party integrations are optional and scoped on call or WhatsApp based on your requirements.",
    },
    {
      id: "pfaq-admin",
      q: "Do I get an admin panel?",
      a: "Yes. A custom admin panel to manage your content yourself is available as an optional add-on with any package — we share the exact quote on call or WhatsApp based on what you need to manage.",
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
  sections: {
    work: { title: "Work our clients love.", sub: "" },
    industries: {
      title: "Built for your industry.",
      sub: "Pick your field and see real websites we have shipped for it.",
    },
    process: {
      title: "From first call to launch in 4 steps.",
      sub: "You always know where your project stands. Most websites go live in 7–14 days.",
    },
    reviews: { title: "What our clients say.", sub: "" },
    pricing: {
      title: "Clear prices. No surprises.",
      sub: "Pick a starting point, then message us on WhatsApp. We reply with your exact price.",
    },
    why: {
      title: "Why businesses choose us.",
      sub: "Delhi's website maker and web developer in Connaught Place, serving businesses across India.",
    },
    faq: {
      title: "Frequently Asked Questions.",
      sub: "Everything you need to know about working with Delhi's top custom website maker and web developer.",
    },
  },
  industries: [
    {
      id: "ind-3d",
      name: "3D Interactive",
      line: "Scroll-driven product stories",
      categorySlug: "3d-interactive",
    },
    {
      id: "ind-ecom",
      name: "E-commerce",
      line: "Stores built to sell on mobile",
      categorySlug: "e-commerce",
    },
    {
      id: "ind-realestate",
      name: "Real Estate",
      line: "Projects, plots & interiors",
      categorySlug: "real-estate-interiors",
    },
    {
      id: "ind-business",
      name: "Business",
      line: "Services that win enquiries",
      categorySlug: "business",
    },
    {
      id: "ind-fashion",
      name: "Fashion",
      line: "Collections & lookbooks",
      categorySlug: "fashion",
    },
    { id: "ind-travel", name: "Travel", line: "Itineraries & bookings", categorySlug: "travel" },
    {
      id: "ind-catalogue",
      name: "Product Catalogue",
      line: "Catalogues with quote requests",
      categorySlug: "catalogue",
    },
    {
      id: "ind-creative",
      name: "Creative",
      line: "Portfolios that stand out",
      categorySlug: "creative",
    },
  ],
  builtFor: ["Real Estate", "Healthcare", "D2C", "Travel", "Cosmetics", "E-commerce", "Business"],
  stripWords: [
    "Business websites",
    "Online stores",
    "3D experiences",
    "Real estate",
    "Healthcare",
    "D2C brands",
    "Travel",
    "Cosmetics",
  ],
  pricingPage: {
    title: "Clear prices. No surprises.",
    sub: "Four ways to get your website. Pick one, message us on WhatsApp, and we reply with your exact price.",
    included: [
      {
        id: "inc-mobile",
        t: "Mobile-friendly design",
        d: "Looks right on every phone, tablet and laptop.",
      },
      { id: "inc-seo", t: "Basic SEO setup", d: "Ready for Google from day one." },
      { id: "inc-wa", t: "WhatsApp button", d: "Customers reach you in one tap." },
      { id: "inc-fast", t: "Live in 7–14 days", d: "Most websites go live within two weeks." },
      { id: "inc-support", t: "6 months free support", d: "Bug and error fixes after launch." },
    ],
    integrationPrice: 5000,
    gstPercent: 18,
    ctaTitle: "Not sure which one fits?",
    ctaSub:
      "Tell us about your business on WhatsApp. We suggest the right package and send your exact price.",
  },
  workPage: {
    title: "Real websites. Real businesses.",
    sub: "Every project here is a real website we designed and built. Tap any one to open the live site.",
  },
  contactPage: {
    title: "Let's build something exceptional.",
    sub: "Tell us what you need. We usually reply within 15 minutes during business hours.",
  },
  about: {
    title: "Built in Connaught Place. Trusted across India.",
    story:
      "Scale Flow started with a simple belief: every business deserves a website that looks as good as a big brand's. For 5+ years, our founder Faizan has led the studio through 250+ websites for real estate firms, clinics, D2C brands, travel companies and more, and 50+ clients have come back to us. You talk directly to the people building your site, from first call to launch.",
    stats: [
      { id: "ab-1", value: "250+", label: "Websites delivered" },
      { id: "ab-2", value: "50+", label: "Repeat clients" },
      { id: "ab-3", value: "5+ yrs", label: "Building websites" },
      { id: "ab-4", value: "7–14 days", label: "Fast delivery" },
    ],
  },
  footer: {
    eyebrow: "250+ websites · 7–14 day delivery",
    title: "Have a website in mind?",
    accent: "Let's build it.",
    about:
      "Websites, online stores and 3D experiences, designed and built in Connaught Place, New Delhi. 250+ websites delivered.",
  },
  terms: [
    {
      id: "t-start",
      h: "Prices are starting prices",
      p: "Package prices shown on this website are starting prices. The final scope, timeline, and price are confirmed after discussing your project requirements on call or WhatsApp.",
    },
    {
      id: "t-gst",
      h: "GST",
      p: "All prices are exclusive of GST. 18% GST is charged additionally on the final invoice amount.",
    },
    {
      id: "t-payment",
      h: "Payment schedule & milestones",
      p: "Work begins after an advance booking payment (typically 50% upfront). Remaining milestone payments are due upon design and development review and before final handover or live launch.",
    },
    {
      id: "t-admin",
      h: "Admin panel & custom add-ons",
      p: "A custom admin panel to manage website content yourself is available as an optional add-on with any package. Pricing is confirmed on call based on the modules and controls you require.",
    },
    {
      id: "t-integrations",
      h: "Third-party integrations",
      p: "A payment gateway is included in the E-commerce package. Additional third-party tools, CRMs, APIs, or custom integrations are quoted separately on call based on technical scope.",
    },
    {
      id: "t-content",
      h: "Client content, assets & approvals",
      p: "Fast delivery (7–14 days for standard websites) depends on timely provision of logos, text, product details, and milestone feedback. Delays in client content or approvals may extend the delivery schedule accordingly.",
    },
    {
      id: "t-revisions",
      h: "Revisions & scope changes",
      p: "Reasonable design and copy refinements within the agreed brief are included during development. Major layout overhauls, extra pages, or new features requested after approval are quoted separately.",
    },
    {
      id: "t-support",
      h: "Free technical support (6 months)",
      p: "Every package includes 6 months of free technical support from launch. This covers bug and error fixes only. Redesigns, new pages, third-party outages, and new features are quoted separately.",
    },
    {
      id: "t-domain",
      h: "Domain, hosting & third-party subscriptions",
      p: "Domain registration, web hosting, SSL renewals, paid APIs, and third-party SaaS subscriptions are arranged and paid for directly by the client and are not included in the package price.",
    },
    {
      id: "t-ownership",
      h: "Ownership, intellectual property & portfolio rights",
      p: "Upon full and final payment, 100% ownership of the custom website code and deliverables transfers to the client. Scale Flow retains the right to showcase completed work in its portfolio unless a written NDA states otherwise.",
    },
  ],
};
