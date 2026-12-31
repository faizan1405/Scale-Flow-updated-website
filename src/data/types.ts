// Content model for the Scale Flow showroom. Mirrors the future Hostinger/MySQL schema.

export type Palette = { bg: string; surface: string; fg: string; accent: string };

export type MockLayout = "editorial" | "shop" | "studio" | "app" | "catalogue" | "landing";

export type ProjectKind = "client" | "concept" | "demo" | "unverified";

export const KIND_LABEL: Record<ProjectKind, string> = {
  client: "Client work",
  concept: "Concept",
  demo: "Demo",
  unverified: "",
};

export interface Category {
  id: string;
  name: string;
  slug: string;
  enabled: boolean;
  order: number;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  client: string;
  categoryId: string;
  /** Secondary filters this project also appears under. */
  extraCategoryIds?: string[] | undefined;
  /** Client Work / Concept / Demo. "unverified" shows no public label until the owner confirms. */
  kind?: ProjectKind | undefined;
  summary: string;
  overview: string;
  context: string;
  goals: string;
  approach: string;
  capabilities: string[];
  deliverables: string[];
  tags: string[];
  palette: Palette;
  /** Ambient light colour behind this project in featured showcases (falls back to palette.accent). */
  ambient?: string | undefined;
  layout: MockLayout;
  coverImage?: string | undefined;
  screenshots: string[];
  mobileScreenshots: string[];
  videoUrl?: string | undefined;
  liveUrl?: string | undefined;
  featured: boolean;
  published: boolean;
  order: number;
  sample: boolean;
  updatedAt: string;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  projectId?: string | undefined;
  categoryId?: string | undefined;
  src?: string | undefined;
  thumbnail?: string | undefined;
  featured: boolean;
  published: boolean;
  order: number;
  sample: boolean;
  updatedAt: string;
}

export interface QuotePackage {
  id: string;
  name: string;
  tagline: string;
  /** null = custom quote */
  price: number | null;
  includedFeatureIds: string[];
  enabled: boolean;
  order: number;
}

export interface QuoteFeature {
  id: string;
  name: string;
  description: string;
  /** null = priced on request */
  price: number | null;
  /** empty = available for every package */
  availableFor: string[];
  enabled: boolean;
  order: number;
}

export interface Settings {
  whatsapp: string;
  brandName: string;
  email: string;
  location: string;
  heroHeadline: string;
  heroSub: string;
  heroProjectIds?: string[] | undefined;
  showreelUrl: string;
  seoTitle: string;
  seoDescription: string;
}

export interface MediaItem {
  id: string;
  name: string;
  type: "image" | "video";
  size: number;
  url: string;
  /** false = blob URL that only lives for this browser session */
  persisted: boolean;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  author: string;
  coverImage?: string | undefined;
  readTime: string;
  seoTitle?: string | undefined;
  seoDescription?: string | undefined;
  featured: boolean;
  published: boolean;
  publishedAt: string;
  order: number;
  updatedAt: string;
}

export interface Testimonial {
  id: string;
  clientName: string;
  role: string;
  company: string;
  quote: string;
  rating: number;
  projectId?: string | undefined;
  projectTitle?: string | undefined;
  websiteUrl?: string | undefined;
  categoryLabel?: string | undefined;
  avatarUrl?: string | undefined;
  featured: boolean;
  published: boolean;
  order: number;
  updatedAt: string;
}

/** Editable copy for the public website (homepage, pricing page, contact & social). */
export interface SiteStat {
  id: string;
  /** Number shown big, e.g. 250 */
  value: number;
  /** Shown after the number, e.g. "+" */
  suffix: string;
  /** Optional second number for ranges, e.g. 7–14 */
  valueTo?: number | undefined;
  label: string;
}
export interface SitePricingCard {
  id: string;
  /** Package whose price is shown. Empty = custom quote card. */
  packageId: string;
  label: string;
  points: string[];
  popular: boolean;
  visible: boolean;
  buttonLabel: string;
}
export interface SiteFaq {
  id: string;
  q: string;
  a: string;
}
export interface SiteCompareRow {
  id: string;
  k: string;
  us: string;
  them: string;
}
export interface SiteProcessStep {
  id: string;
  t: string;
  d: string;
  o: string;
  when: string;
}
export interface SiteHeading {
  title: string;
  sub: string;
}
export type SiteSectionKey =
  "work" | "industries" | "process" | "reviews" | "pricing" | "why" | "faq";
export interface SiteIndustry {
  id: string;
  name: string;
  line: string;
  /** Portfolio category slug the card opens. */
  categorySlug: string;
}
export interface SiteTextItem {
  id: string;
  t: string;
  d: string;
}
export interface SiteHeroSlide {
  projectId: string;
  /** Chip text under the slideshow. Empty = the project's category name. */
  label: string;
}
export interface SiteContent {
  /** Hero slideshow websites. Empty = automatic (one per industry). */
  heroSlides: SiteHeroSlide[];
  hero: {
    headline: string;
    sub: string;
    ctaLabel: string;
    trust: string[];
    yearsLabel: string;
  };
  stats: SiteStat[];
  rating: number;
  repeatClientsLabel: string;
  pricingCards: SitePricingCard[];
  homeFaqs: SiteFaq[];
  pricingFaqs: SiteFaq[];
  compare: SiteCompareRow[];
  process: SiteProcessStep[];
  contact: {
    phone: string;
    instagram: string;
    mapsUrl: string;
    hours: string;
  };
  /** Homepage section titles and sub-lines. */
  sections: Record<SiteSectionKey, SiteHeading>;
  industries: SiteIndustry[];
  /** Small chips under the numbers bar. */
  builtFor: string[];
  /** Words that scroll under the project strip. */
  stripWords: string[];
  pricingPage: {
    title: string;
    sub: string;
    included: SiteTextItem[];
    integrationPrice: number;
    gstPercent: number;
    ctaTitle: string;
    ctaSub: string;
  };
  workPage: SiteHeading;
  contactPage: SiteHeading;
  about: {
    title: string;
    story: string;
    stats: { id: string; value: string; label: string }[];
  };
  footer: {
    eyebrow: string;
    title: string;
    accent: string;
    about: string;
  };
  terms: { id: string; h: string; p: string }[];
}

export interface DB {
  categories: Category[];
  projects: Project[];
  videos: Video[];
  packages: QuotePackage[];
  features: QuoteFeature[];
  settings: Settings;
  media: MediaItem[];
  posts: BlogPost[];
  testimonials: Testimonial[];
  site: SiteContent;
}
