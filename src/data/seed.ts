import { siteDefaults } from "./site-defaults";
import type { DB } from "./types";
import { portfolio } from "./portfolio";
import { initialTestimonials } from "./testimonials";

const now = "2026-10-25T00:00:00.000Z";

export const seed: DB = {
  categories: [
    { id: "c-3d", name: "3D Interactive", slug: "3d-interactive", enabled: true, order: 1 },
    { id: "c-descriptive", name: "Live", slug: "live", enabled: true, order: 2 },
    { id: "c-ecommerce", name: "E-commerce", slug: "e-commerce", enabled: true, order: 3 },
    { id: "c-business", name: "Business", slug: "business", enabled: true, order: 4 },
    { id: "c-fashion", name: "Fashion", slug: "fashion", enabled: true, order: 5 },
    { id: "c-travel", name: "Travel", slug: "travel", enabled: true, order: 6 },
    {
      id: "c-realestate",
      name: "Real Estate & Interiors",
      slug: "real-estate-interiors",
      enabled: true,
      order: 7,
    },
    { id: "c-creative", name: "Creative", slug: "creative", enabled: true, order: 8 },
    { id: "c-catalogue", name: "Product Catalogue", slug: "catalogue", enabled: true, order: 9 },
  ],
  projects: portfolio,
  videos: [
    {
      id: "v-bmw",
      title: "BMW Interactive Experience",
      description:
        "Cinematic, scroll-driven real-time 3D presentation of the BMW M4 Competition xDrive.",
      projectId: "pf-bmw",
      categoryId: "c-3d",
      src: "/videos/automotive.mp4",
      thumbnail: "/videos/thumbnails/automotive.jpg",
      featured: true,
      published: true,
      order: 1,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-velora",
      title: "VELORA Serum",
      description:
        "Scroll-led 3D product story exploring active ingredients and luxury cosmetic presentation.",
      projectId: "pf-velora",
      categoryId: "c-3d",
      src: "/videos/beauty-skincare-02.mp4",
      thumbnail: "/videos/thumbnails/beauty-skincare-02.jpg",
      featured: true,
      published: true,
      order: 2,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-ai-realty-3d",
      title: "A & I Realty — 3D Architecture Tour",
      description:
        "Interactive 3D real estate villa visualization with daylight toggle and architectural walkthrough.",
      projectId: "pf-ai-realty",
      categoryId: "c-3d",
      src: "/videos/real-estate-3d.mp4",
      thumbnail: "/videos/thumbnails/real-estate-3d.jpg",
      featured: true,
      published: true,
      order: 3,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-noctra",
      title: "Noctra Mattress",
      description:
        "3D interactive exploded layer tour exploring mattress core ergonomics and cooling memory foam.",
      projectId: "pf-noctra",
      categoryId: "c-ecommerce",
      src: "/videos/bedding.mp4",
      thumbnail: "/videos/thumbnails/bedding.jpg",
      featured: true,
      published: true,
      order: 4,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-ayurveda",
      title: "Ananta Ayurveda",
      description:
        "Holistic Ayurvedic wellness brand experience with interactive botanical ingredient journey.",
      projectId: "pf-ayurveda",
      categoryId: "c-3d",
      src: "/videos/ayurveda.mp4",
      thumbnail: "/videos/thumbnails/ayurveda.jpg",
      featured: true,
      published: true,
      order: 5,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-afforda",
      title: "Afforda Technologies",
      description:
        "Interactive technical catalogue for forestry, surveying, geological optics and field equipment.",
      projectId: "pf-afforda",
      categoryId: "c-catalogue",
      src: "/videos/scientific-equipment.mp4",
      thumbnail: "/videos/thumbnails/scientific-equipment.jpg",
      featured: true,
      published: true,
      order: 6,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-vandenberg",
      title: "Vandenberg & Co.",
      description:
        "Luxury storefront presentation for custom slate pool tables, tournament cues and billiards craft.",
      projectId: "pf-vandenberg",
      categoryId: "c-ecommerce",
      src: "/videos/billiards.mp4",
      thumbnail: "/videos/thumbnails/billiards.jpg",
      featured: false,
      published: true,
      order: 7,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-ironforge",
      title: "Ironforge",
      description:
        "Commercial fitness equipment website with 3D product view, engineering specs and quote engine.",
      projectId: "pf-ironforge",
      categoryId: "c-business",
      src: "/videos/fitness.mp4",
      thumbnail: "/videos/thumbnails/fitness.jpg",
      featured: false,
      published: true,
      order: 8,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-silver-circle",
      title: "Silver Circle Travel",
      description:
        "Curated international journeys designed around comfort and companionship for senior travellers.",
      projectId: "pf-tourism",
      categoryId: "c-travel",
      src: "/videos/travel-03.mp4",
      thumbnail: "/videos/thumbnails/travel-03.jpg",
      featured: false,
      published: true,
      order: 9,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-tripzip",
      title: "TripZip Holidays",
      description:
        "Holiday booking portal with domestic packages, honeymoon getaways and adventure tours.",
      projectId: "pf-tripzip",
      categoryId: "c-travel",
      src: "/videos/travel-01.mp4",
      thumbnail: "/videos/thumbnails/travel-01.jpg",
      featured: false,
      published: true,
      order: 10,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-ss-herbal",
      title: "SS Herbal Cosmetics",
      description:
        "Storefront showcase for herbal skincare and haircare formulated with pure botanical extracts.",
      projectId: "pf-cosmetic",
      categoryId: "c-ecommerce",
      src: "/videos/beauty-skincare-01.mp4",
      thumbnail: "/videos/thumbnails/beauty-skincare-01.jpg",
      featured: false,
      published: true,
      order: 11,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-studio-dyota",
      title: "Studio Dyota — Architecture & Real Estate",
      description:
        "Modern architectural and interior design firm walkthrough with project showcases.",
      projectId: "pf-realestate",
      categoryId: "c-realestate",
      src: "/videos/architecture-interiors-01.mp4",
      thumbnail: "/videos/thumbnails/architecture-interiors-01.jpg",
      featured: false,
      published: true,
      order: 12,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-thrift-hauz",
      title: "Thrift Hauz — Streetwear",
      description:
        "Dark streetwear label with limited drops, oversized hoodies and instant WhatsApp ordering.",
      projectId: "pf-clothing",
      categoryId: "c-fashion",
      src: "/videos/fashion-04.mp4",
      thumbnail: "/videos/thumbnails/fashion-04.jpg",
      featured: false,
      published: true,
      order: 13,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-ai-realty-site",
      title: "A & I Realty — Architecture & Interiors",
      description:
        "Full portal for construction, luxury villas, property rentals and premium building materials.",
      projectId: "pf-interior",
      categoryId: "c-realestate",
      src: "/videos/architecture-interiors-02.mp4",
      thumbnail: "/videos/thumbnails/architecture-interiors-02.jpg",
      featured: false,
      published: true,
      order: 14,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-mehek",
      title: "Mehek Fragrances",
      description:
        "Artisanal luxury perfumery walkthrough presenting rare oud, amber, rose and leather extraits.",
      projectId: "pf-perfume",
      categoryId: "c-ecommerce",
      src: "/videos/fragrance.mp4",
      thumbnail: "/videos/thumbnails/fragrance.jpg",
      featured: false,
      published: true,
      order: 15,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-ca",
      title: "Swayam Goyal & Associates — Chartered Accountants",
      description:
        "Professional practice website for industrial subsidy, GST, audit and corporate taxation.",
      projectId: "pf-ca",
      categoryId: "c-business",
      src: "/videos/accounting.mp4",
      thumbnail: "/videos/thumbnails/accounting.jpg",
      featured: false,
      published: true,
      order: 16,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-clickographers",
      title: "Clickographers — Wedding Photography",
      description:
        "Interactive visual deck showcasing luxury Indian destination wedding films and photography.",
      projectId: "pf-photography",
      categoryId: "c-creative",
      src: "/videos/photography.mp4",
      thumbnail: "/videos/thumbnails/photography.jpg",
      featured: false,
      published: true,
      order: 17,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-porville",
      title: "Porville — Meat Shop",
      description:
        "Online butcher shop experience with fresh cuts, poultry, gourmet meats and express ordering.",
      projectId: "pf-meatshop",
      categoryId: "c-ecommerce",
      src: "/videos/food.mp4",
      thumbnail: "/videos/thumbnails/food.jpg",
      featured: false,
      published: true,
      order: 18,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-ezymiles",
      title: "eZyMiles — Travel Atelier",
      description:
        "Comprehensive holiday planning and flight booking portal with departure countdowns and itineraries.",
      projectId: "pf-ezymiles",
      categoryId: "c-travel",
      src: "/videos/travel-02.mp4",
      thumbnail: "/videos/thumbnails/travel-02.jpg",
      featured: false,
      published: true,
      order: 19,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-kalavruti",
      title: "Kalavruti — Designer Lehengas",
      description:
        "Sensory festive couture showcase featuring mirror work, authentic thread embroidery and bridal wear.",
      projectId: "pf-lehenga",
      categoryId: "c-fashion",
      src: "/videos/fashion-05.mp4",
      thumbnail: "/videos/thumbnails/fashion-05.jpg",
      featured: false,
      published: true,
      order: 20,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-suryavan",
      title: "Suryavan Solar",
      description:
        "Clean rooftop solar energy solutions for commercial and residential buildings with savings estimate.",
      projectId: "pf-solar",
      categoryId: "c-business",
      src: "/videos/solar-energy.mp4",
      thumbnail: "/videos/thumbnails/solar-energy.jpg",
      featured: false,
      published: true,
      order: 21,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-mainika",
      title: "Mainika — Resortwear",
      description:
        "Pondicherry luxury resortwear featuring handmade crochet dresses, beach sets and resort co-ords.",
      projectId: "pf-mainika",
      categoryId: "c-fashion",
      src: "/videos/jewellery.mp4",
      thumbnail: "/videos/thumbnails/jewellery.jpg",
      featured: false,
      published: true,
      order: 23,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-teenntees",
      title: "Teen & Tees",
      description:
        "Vibrant youth streetwear destination featuring bold typography, graphic tees and trending drops.",
      projectId: "pf-teenntees",
      categoryId: "c-fashion",
      src: "/videos/fashion-03.mp4",
      thumbnail: "/videos/thumbnails/fashion-03.jpg",
      featured: false,
      published: true,
      order: 25,
      sample: false,
      updatedAt: now,
    },
    {
      id: "v-moms-jewellery",
      title: "Moms Jewellery — Kundan & Bridal Heritage",
      description:
        "Regal Indian heritage jewellery collection with antique Kundan choker sets and bridal craftsmanship.",
      categoryId: "c-ecommerce",
      src: "/videos/moms-jewellery.mp4",
      thumbnail: "/videos/thumbnails/moms-jewellery.jpg",
      featured: false,
      published: true,
      order: 26,
      sample: false,
      updatedAt: now,
    },
  ],
  packages: [
    {
      id: "basic",
      name: "Basic Website",
      tagline: "A clean, fast presence for getting started.",
      price: 15000,
      includedFeatureIds: ["whatsapp"],
      enabled: true,
      order: 1,
    },
    {
      id: "business",
      name: "Business Pro Website",
      tagline: "Multi-page site built to showcase your business and generate enquiries.",
      price: 15000,
      includedFeatureIds: ["whatsapp", "forms"],
      enabled: true,
      order: 2,
    },
    {
      id: "portfolio",
      name: "Portfolio Website",
      tagline: "Visually driven showcase for creatives, agencies, models and professionals.",
      price: 15000,
      includedFeatureIds: ["whatsapp", "forms"],
      enabled: true,
      order: 3,
    },
    {
      id: "ecommerce",
      name: "E-commerce Website",
      tagline: "A storefront with products, cart and payments.",
      price: 30000,
      includedFeatureIds: ["whatsapp", "ecommerce", "products", "payments"],
      enabled: true,
      order: 4,
    },
    {
      id: "3d",
      name: "3D Interactive Website",
      tagline: "Real-time 3D storytelling and product presentations in the browser.",
      price: 40000,
      includedFeatureIds: ["whatsapp", "animations", "three"],
      enabled: true,
      order: 5,
    },
    {
      id: "app",
      name: "Custom Code / Custom Website",
      tagline:
        "Bespoke logic, custom web applications and specialized integrations. Talk to us on WhatsApp.",
      price: null,
      includedFeatureIds: ["accounts", "dashboard", "admin"],
      enabled: true,
      order: 6,
    },
  ],
  features: [
    {
      id: "admin",
      name: "Admin panel",
      description:
        "Update your website independently without contacting your developer for every small change.",
      price: 10000,
      availableFor: [],
      enabled: true,
      order: 1,
    },
    {
      id: "ecommerce",
      name: "E-commerce functionality",
      description: "Show products, manage orders and enable online purchases.",
      price: null,
      availableFor: ["ecommerce", "app"],
      enabled: true,
      order: 2,
    },
    {
      id: "payments",
      name: "Payment gateway integration",
      description: "Allow customers to pay online, securely and instantly.",
      price: 5000,
      availableFor: ["business", "portfolio", "ecommerce", "app"],
      enabled: true,
      order: 3,
    },
    {
      id: "products",
      name: "Product management",
      description: "Add, price and organise products yourself as your range grows.",
      price: 6000,
      availableFor: ["business", "portfolio", "ecommerce", "app"],
      enabled: true,
      order: 4,
    },
    {
      id: "booking",
      name: "Booking / appointments",
      description: "Let visitors request or book appointments easily.",
      price: 7000,
      availableFor: [],
      enabled: true,
      order: 5,
    },
    {
      id: "blog",
      name: "Blog / content management",
      description: "Publish and update content without editing code.",
      price: 5000,
      availableFor: [],
      enabled: true,
      order: 6,
    },
    {
      id: "forms",
      name: "Advanced inquiry system",
      description:
        "Collect structured customer requirements so sales conversations become more productive.",
      price: 3000,
      availableFor: [],
      enabled: true,
      order: 7,
    },
    {
      id: "whatsapp",
      name: "WhatsApp integration",
      description: "Turn visitors into conversations with one-tap, prefilled WhatsApp chats.",
      price: 2000,
      availableFor: [],
      enabled: true,
      order: 8,
    },
    {
      id: "animations",
      name: "Smooth animations",
      description: "Refined motion that makes your brand feel considered and premium.",
      price: 5000,
      availableFor: [],
      enabled: true,
      order: 9,
    },
    {
      id: "three",
      name: "3D interactive experience",
      description: "Create visually memorable and immersive product presentations.",
      price: null,
      availableFor: ["business", "portfolio", "3d", "app"],
      enabled: true,
      order: 10,
    },
    {
      id: "accounts",
      name: "User login / accounts",
      description: "Give customers their own account for orders, history and saved details.",
      price: 10000,
      availableFor: ["business", "portfolio", "ecommerce", "app"],
      enabled: true,
      order: 11,
    },
    {
      id: "dashboard",
      name: "Custom dashboard",
      description: "See the numbers and tools that matter to your business in one place.",
      price: null,
      availableFor: ["business", "portfolio", "ecommerce", "app"],
      enabled: true,
      order: 12,
    },
  ],
  settings: {
    whatsapp: "919873721207",
    brandName: "Scale Flow",
    email: "business@joinscaleflow.in",
    location:
      "3rd Floor, 44, Regal Building, 69, Connaught Cir, Hanuman Road Area, Connaught Place, New Delhi, Delhi 110001",
    heroHeadline: "We Build Digital Experiences Worth Exploring.",
    heroSub:
      "An immersive showcase of websites, digital experiences and ambitious ideas brought to life by Scale Flow.",
    showreelUrl: "",
    seoTitle: "Scale Flow | Web Design & Development Company India — Startups & Businesses",
    seoDescription:
      "Scale Flow crafts high-performance websites, 3D interactive experiences, and e-commerce stores for Indian startups and businesses. Transparent pricing in INR and instant WhatsApp estimates.",
  },
  media: [],
  posts: [
    {
      id: "blog-1",
      slug: "website-development-cost-in-india-2026-transparent-guide",
      title:
        "Website Development Cost in India (2026): A Transparent INR Guide for Startups & Businesses",
      excerpt:
        "Confused between ₹10,000 templates and ₹1,50,000+ custom builds? Here is a clear, honest breakdown of website development pricing in India and what you actually get at each tier.",
      content: `## Why Website Pricing in India Feels Confusing

Most agencies in India hide pricing behind a "Book a Discovery Call" button. Founders end up getting quotes ranging from ₹8,000 to ₹5,00,000 for what sounds like the same website. The difference comes down to architecture, performance, custom UI engineering, and long-term ownership.

## Transparent INR Pricing Tiers

- Basic Launch Website (₹15,000): Ideal for early-stage founders, consultants, and local businesses needing a fast, mobile-first presence with WhatsApp lead capture and clean SEO foundations.
- Business Pro Website (₹15,000 – ₹35,000): Multi-page architecture with service breakdowns, case studies, inquiry forms, and structured Schema.org data for Google ranking.
- E-Commerce Storefront (₹30,000+): Custom product catalogue, cart, Razorpay/UPI checkout, and an admin panel to manage inventory without developer dependency.
- 3D Interactive & Custom Web Apps (₹40,000 – ₹1,50,000+): Real-time WebGL/Spline 3D storytelling, GSAP scroll choreography, and bespoke dashboards engineered for high-ticket brands.

## Hidden Costs to Watch Out For

- Annual WordPress plugin renewals and bloated page-builder themes that slow down Core Web Vitals.
- Poor mobile responsiveness that hurts Google rankings and wastes paid ad spend.
- Agencies that lock your domain or source code behind proprietary retainers.

## How Scale Flow Keeps Pricing Clear

At Scale Flow in Connaught Place, New Delhi, every project starts with our interactive Build Your Website estimator. You pick your package, toggle only the features you need, and see an instant INR breakdown before writing a single line of code.`,
      category: "Pricing & Strategy",
      tags: ["Website Cost India", "INR Pricing", "Startups", "Web Development"],
      author: "Scale Flow Studio",
      coverImage: "/blog/blog-1-cost-india.jpg",
      readTime: "5 min read",
      seoTitle: "Website Development Cost in India (2026) — Transparent INR Guide",
      seoDescription:
        "Complete 2026 breakdown of website design & development costs in India in INR: basic sites, business websites, e-commerce stores, and 3D interactive experiences.",
      featured: true,
      published: true,
      publishedAt: "2026-12-18",
      order: 1,
      updatedAt: "2026-12-22T10:00:00.000Z",
    },
    {
      id: "blog-2",
      slug: "why-custom-react-websites-outperform-templates-for-startups",
      title: "Why Custom React Websites Outperform Generic Templates for High-Growth Startups",
      excerpt:
        "Templates get you online in a weekend, but they quietly cap your speed, brand authority, and conversion rate. Here is why funded startups switch to custom React engineering.",
      content: `## The Hidden Ceiling of Cookie-Cutter Templates

When a startup pitches enterprise clients or investors, your website is evaluated in under three seconds. Generic WordPress or drag-and-drop templates carry bloated CSS, unused JavaScript, and layouts your visitors have already seen on a dozen competitor sites.

## What Custom React + Vite Architecture Delivers

- Sub-second page transitions and clean Core Web Vitals (LCP, INP, CLS) that Google rewards in organic search.
- Intentional typography, micro-interactions, and GSAP scroll pacing tailored around your actual product story.
- Full code ownership in GitHub with zero plugin vulnerability headaches or surprise theme breakages.

## When Should You Upgrade from a Template?

If you are running Meta or Google Ads, launching a flagship D2C brand, or closing B2B tickets above ₹50,000, every 1% lift in conversion rate pays back a custom build within weeks.

## Built to Scale With Your Product

At Scale Flow, we engineer modern React applications that combine editorial design craft with clean, maintainable TypeScript codebases.`,
      category: "Engineering",
      tags: ["React", "Startups", "Performance", "Core Web Vitals"],
      author: "Scale Flow Studio",
      coverImage: "/blog/blog-2-custom-react.jpg",
      readTime: "4 min read",
      seoTitle: "Custom React Websites vs Templates for Indian Startups",
      seoDescription:
        "Learn why custom React and TypeScript websites outperform generic templates in speed, SEO, brand trust, and conversion rates for Indian startups.",
      featured: false,
      published: true,
      publishedAt: "2026-12-19",
      order: 2,
      updatedAt: "2026-12-22T10:00:00.000Z",
    },
    {
      id: "blog-3",
      slug: "3d-interactive-websites-webgl-spline-conversion-guide",
      title: "How 3D Interactive Websites Turn Visitors into High-Intent Leads",
      excerpt:
        "3D on the web is no longer just eye candy. When engineered with restraint, interactive product showcases dramatically increase time-on-site and brand recall.",
      content: `## Moving Beyond Static Hero Banners

Luxury, automotive, hardware, and flagship D2C brands cannot communicate tactile quality through a flat stock photo. Interactive 3D scenes let visitors rotate, explore, and feel a product directly inside the browser.

## Engineering 3D Without Killing Page Speed

- Lazy-load WebGL and Spline canvases below or alongside lightweight initial shells so First Contentful Paint stays fast.
- Pair 3D focal points with crisp editorial typography and clear contrast rather than cluttering every section.
- Provide graceful mobile fallbacks so mid-range Android devices stay smooth at 60fps.

## Where 3D Delivers the Highest ROI

- Flagship product launches (watches, electronics, skincare, real estate).
- Architecture and interior studios showcasing spatial depth.
- Creative tech startups differentiating in crowded B2B categories.

## Explore Our Live 3D Work

Browse the Scale Flow portfolio to see how we blend GSAP motion and interactive 3D into conversion-focused experiences.`,
      category: "3D & Motion",
      tags: ["3D Websites", "WebGL", "GSAP", "Interactive Design"],
      author: "Scale Flow Studio",
      coverImage: "/blog/blog-3-3d-interactive.jpg",
      readTime: "4 min read",
      seoTitle: "3D Interactive Websites: Speed & Conversion Guide | Scale Flow",
      seoDescription:
        "Discover how WebGL, Spline, and GSAP 3D interactive websites increase engagement and high-intent leads without sacrificing mobile speed.",
      featured: false,
      published: true,
      publishedAt: "2026-12-20",
      order: 3,
      updatedAt: "2026-12-22T10:00:00.000Z",
    },
    {
      id: "blog-4",
      slug: "ecommerce-website-checklist-india-upi-speed-conversion",
      title: "The Indian E-Commerce Website Checklist: Speed, UPI Checkout & Conversion Design",
      excerpt:
        "Indian shoppers browse on 4G/5G mobile phones and expect instant UPI checkout. Make sure your online store nails these essentials before spending on ads.",
      content: `## Mobile-First Is Not Optional in India

Over 80% of D2C e-commerce traffic in India comes from smartphones. If your product page takes four seconds to load or hides the Buy button below heavy banners, your ROAS drops immediately.

## 5 Non-Negotiables for Indian Online Stores

- Sticky, thumb-friendly Add to Cart and Buy Now actions on mobile product pages.
- Frictionless UPI, Razorpay, and Cash-on-Delivery (COD) confirmation flows.
- Compressed WebP product photography with instant zoom and variant switching.
- WhatsApp order updates and one-tap support for hesitant first-time buyers.
- Clean structured Product Schema and fast sitemap indexing so Google Shopping and organic search pick up new SKUs quickly.

## Own Your Storefront Experience

Custom-built e-commerce storefronts give you total control over checkout speed, brand storytelling, and customer retention without heavy monthly app fees.`,
      category: "E-Commerce",
      tags: ["E-Commerce India", "UPI Checkout", "D2C", "Conversion"],
      author: "Scale Flow Studio",
      coverImage: "/blog/blog-4-ecommerce-india.jpg",
      readTime: "5 min read",
      seoTitle: "Indian E-Commerce Website Checklist: UPI, Speed & Conversion",
      seoDescription:
        "Essential checklist for Indian D2C e-commerce websites: mobile speed, UPI/Razorpay checkout, WebP imagery, WhatsApp support, and SEO schema.",
      featured: false,
      published: true,
      publishedAt: "2026-12-21",
      order: 4,
      updatedAt: "2026-12-22T10:00:00.000Z",
    },
    {
      id: "blog-5",
      slug: "best-web-design-agency-delhi-connaught-place-how-to-choose",
      title: "Choosing the Right Web Design Partner in Delhi NCR: What Actually Matters",
      excerpt:
        "Delhi NCR has hundreds of web agencies, but very few ship live, verifiable work with transparent pricing. Here is how to evaluate a studio before signing.",
      content: `## Look at Live Shipped URLs, Not Just Dribbble Shots

Pretty mockups are easy to fake; fast, responsive live websites are not. Always ask an agency to share live clickable URLs and test them on your own phone over mobile data.

## Questions to Ask Any Delhi Web Agency

- Will I own the domain, hosting, and complete source code after launch?
- Are Core Web Vitals, technical SEO, Google Analytics 4, and Search Console included from day one?
- Can my team update content, projects, or blog articles without paying for every small edit?
- Is the pricing transparent in INR with clear milestones and timelines?

## Why Founders Work With Scale Flow

Based in Connaught Place, New Delhi, Scale Flow combines studio-grade visual craft with full-stack engineering, transparent INR quotes, and direct WhatsApp collaboration.`,
      category: "Local & Agency",
      tags: ["Delhi NCR", "Web Design Agency", "Connaught Place", "SEO"],
      author: "Scale Flow Studio",
      coverImage: "/blog/blog-5-delhi-agency.jpg",
      readTime: "4 min read",
      seoTitle: "How to Choose the Best Web Design Agency in Delhi NCR",
      seoDescription:
        "Practical guide to choosing a web design and development agency in Delhi NCR & Connaught Place: live portfolios, code ownership, SEO, and INR pricing.",
      featured: false,
      published: true,
      publishedAt: "2026-12-22",
      order: 5,
      updatedAt: "2026-12-22T10:00:00.000Z",
    },
  ],
  testimonials: initialTestimonials,
  site: siteDefaults,
};
