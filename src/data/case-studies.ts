export interface CaseStudyCopy {
  context: string;
  goals: string;
  approach: string;
  capabilities?: string[];
  deliverables?: string[];
}

export const CASE_STUDY_DETAILS: Record<string, CaseStudyCopy> = {
  "pf-bmw": {
    context:
      "Vantage Motors wanted a flagship digital showcase for the BMW M4 Competition xDrive that felt closer to a private studio launch than a dealership brochure.",
    goals:
      "Keep visitors engaged through performance storytelling and guide serious buyers directly toward scheduling a private showroom viewing.",
    approach:
      "Paired a dark obsidian visual stage with scroll-linked 3D depth reveals, telemetry callouts, and high-contrast booking actions that stay smooth across screens.",
    capabilities: [
      "Scroll-driven 3D staging",
      "Editorial automotive copy",
      "High-contrast lighting system",
      "Private-viewing CTA flow",
    ],
    deliverables: [
      "Custom Interactive Landing Experience",
      "Responsive Mobile & Desktop Views",
      "Performance-Tuned Scroll Choreography",
      "Private Viewing Booking Funnel",
    ],
  },
  "pf-velora": {
    context:
      "VELORA needed a signature product-launch experience for its flagship Radiance Serum before scaling across broader D2C beauty channels.",
    goals:
      "Communicate botanical formulation science, transparent pricing, and luxury positioning within a single focused scroll journey.",
    approach:
      "Built a tactile warm-gold on deep charcoal stage with interactive 3D bottle framing, ingredient spotlights, and clean typographic hierarchy.",
    capabilities: [
      "3D product storytelling",
      "Ingredient breakdown sections",
      "Editorial typography pairing",
      "Conversion-ready product CTA",
    ],
    deliverables: [
      "3D Product Launch Page",
      "Ingredient & Benefits Architecture",
      "Custom Color & Type System",
      "Mobile-Responsive Experience",
    ],
  },
  "pf-ai-realty": {
    context:
      "A & I Realty serves residential, villa, and open-plot buyers in Hyderabad who expect transparency and strong architectural presentation online.",
    goals:
      "Showcase ongoing developments, construction capabilities, and open plots clearly while converting enquiries via direct phone and web funnels.",
    approach:
      "Combined warm brass highlights, architectural 3D scene pacing, structured property categorization, and frictionless enquiry touchpoints.",
    capabilities: [
      "3D architectural showcase",
      "Property & plot categorization",
      "Construction portfolio layout",
      "Direct lead capture flow",
    ],
    deliverables: [
      "Real Estate Brand Website",
      "Projects & Open Plots Directory",
      "Interactive Visual Showcase",
      "Enquiry & Contact Integration",
    ],
  },
  "pf-noctra": {
    context:
      "Noctra was entering a crowded Indian sleep-tech market dominated by loud discount banners and cloned Shopify templates.",
    goals:
      "Build trust around mattress engineering, pillows, protectors, and foldable beds through a serene, tactile shopping experience.",
    approach:
      "Used airy linen surfaces, layered construction diagrams, calm interactive product cards, and quick variant selection from discovery to cart.",
    capabilities: [
      "Custom e-commerce UX",
      "Layered product storytelling",
      "Collection & variant browsing",
      "Calm editorial design system",
    ],
    deliverables: [
      "D2C Sleepwear & Mattress Storefront",
      "Product Category & Detail Views",
      "Interactive Product Comparison",
      "Mobile-First Checkout Flow",
    ],
  },
  "pf-ayurveda": {
    context:
      "Ananta Ayurveda needed a digital presence rooted in traditional Indian botanicals such as amla, tulsi, neem, and turmeric without feeling dated.",
    goals:
      "Present haircare and skincare rituals clearly while educating first-time shoppers on natural formulation ingredients.",
    approach:
      "Paired earthy botanical greens and sandstone neutrals with smooth depth transitions and structured ingredient-first storytelling.",
    capabilities: [
      "Ingredient-led product storytelling",
      "Botanical 3D presentation",
      "Skincare & haircare taxonomy",
      "Responsive D2C UI",
    ],
    deliverables: [
      "Ayurvedic Brand Experience",
      "Ingredient Explorer Sections",
      "Product Showcase Layouts",
      "Cross-Device Performance Optimization",
    ],
  },
  "pf-afforda": {
    context:
      "Afforda Technologies supplies specialized field instrumentation across forestry, surveying, geology, and geospatial mapping.",
    goals:
      "Help technical buyers compare precision hardware specifications rapidly and raise formal quotation requests without friction.",
    approach:
      "Engineered a high-clarity industrial slate layout with scannable specification tables, category filters, and an instant RFQ workflow.",
    capabilities: [
      "Technical specification catalogue",
      "B2B quote request workflow",
      "Structured industry filtering",
      "Clean industrial design system",
    ],
    deliverables: [
      "B2B Product Catalogue Website",
      "Structured Spec Sheet Views",
      "Quote Request Capture Flow",
      "Responsive Desktop & Tablet Layout",
    ],
  },
  "pf-vandenberg": {
    context:
      "Vandenberg & Co. crafts heirloom slate pool tables, tournament cues, and bespoke billiards lounge accessories for private residences and clubs.",
    goals:
      "Translate craftsmanship, felt finishes, and hardwood joinery into an unhurried luxury browsing experience.",
    approach:
      "Anchored the visual language in championship baize greens, brass hairline accents, and gallery-proportioned product staging.",
    capabilities: [
      "Luxury product showcase",
      "Bespoke finish & spec display",
      "Editorial merchandising grid",
      "Enquiry & showroom scheduling",
    ],
    deliverables: [
      "Luxury Brand Storefront",
      "Table & Cue Collection Showcase",
      "Bespoke Inquiry Workflow",
      "High-DPI Media Presentation",
    ],
  },
  "pf-ironforge": {
    context:
      "Ironforge manufactures commercial-grade strength equipment—barbells, calibrated plates, power racks, and multi-station training rigs.",
    goals:
      "Position the hardware for serious gym owners and facility planners who evaluate build tolerances before booking equipment quotes.",
    approach:
      "Designed a heavy-metal matte palette with crimson accents, 3D equipment framing, and clear commercial fit-out specifications.",
    capabilities: [
      "Commercial fitness B2B showcase",
      "3D equipment presentation",
      "Spec-first product hierarchy",
      "Facility quote funnel",
    ],
    deliverables: [
      "Industrial Fitness Brand Website",
      "Equipment Category Architecture",
      "3D Hardware Showcase",
      "Commercial Quote Request System",
    ],
  },
  "pf-tourism": {
    context:
      "Silver Circle Travel curates unhurried international group tours specifically built around comfort, pacing, and companionship for senior travellers.",
    goals:
      "Reassure both senior guests and their families through transparent itineraries, clear readability, and direct personal enquiry options.",
    approach:
      "Replaced high-pressure booking widgets with generous serif typography, calm ocean-slate contrast, accessible font sizing, and one-tap WhatsApp support.",
    capabilities: [
      "Senior-friendly readable UX",
      "International tour itineraries",
      "Trust & safety highlights",
      "Direct WhatsApp trip enquiry",
    ],
    deliverables: [
      "Bespoke Travel Brand Website",
      "Destination & Tour Itinerary Showcase",
      "WhatsApp Consultation Integration",
      "Accessible Mobile & Desktop Views",
    ],
  },
  "pf-tripzip": {
    context:
      "TripZip serves domestic and international holidaymakers booking honeymoon getaways, group departures, and custom adventure itineraries.",
    goals:
      "Organize diverse destination packages clearly and convert browsers into fast itinerary quote requests.",
    approach:
      "Balanced vibrant destination photography with scannable trip durations, package highlights, and persistent quote triggers.",
    capabilities: [
      "Destination & trip categorization",
      "Package highlight cards",
      "Fast quote request flow",
      "Mobile-first travel browsing",
    ],
    deliverables: [
      "Holiday Booking & Showcase Website",
      "Honeymoon, Group & Adventure Sections",
      "Lead Capture Quote Forms",
      "Responsive Mobile Optimization",
    ],
  },
  "pf-cosmetic": {
    context:
      "SS Herbal offers everyday Ayurvedic skincare and haircare rooted in clean herbal ingredients for Indian households.",
    goals:
      "Present full product ranges clearly so shoppers understand ingredients, usage routines, and combo value without visual overload.",
    approach:
      "Crafted a fresh herbal-cream palette with clean product grids, ritual highlights, and approachable wellness copy.",
    capabilities: [
      "Herbal D2C storefront layout",
      "Ingredient & benefit callouts",
      "Category merchandising",
      "Lightweight mobile shopping",
    ],
    deliverables: [
      "Online Cosmetics Storefront",
      "Skincare & Haircare Product Catalogue",
      "Brand Story & Ritual Sections",
      "Responsive Ordering Experience",
    ],
  },
  "pf-realestate": {
    context:
      "Studio Dyota delivers architectural design, bespoke interiors, and turnkey construction consultancy for residential and commercial spaces.",
    goals:
      "Reflect spatial discipline and material taste online while making consultation enquiries effortless for property owners.",
    approach:
      "Used architectural grid alignment, warm parchment tones, and generous image breathing room that lets project photography lead.",
    capabilities: [
      "Architectural portfolio grid",
      "Service & consultancy breakdown",
      "Minimal editorial layout",
      "Project consultation CTA",
    ],
    deliverables: [
      "Architecture Studio Website",
      "Residential & Commercial Showcase",
      "Services & Process Pages",
      "Direct Studio Contact Funnel",
    ],
  },
  "pf-clothing": {
    context:
      "Thrift Hauz is an independent Bangalore streetwear label dropping limited-run silhouettes directly to youth culture buyers.",
    goals:
      "Highlight drop scarcity, garment styling, and direct WhatsApp ordering cleanly on mobile screens where drop traffic spikes.",
    approach:
      "Combined raw obsidian surfaces and editorial lookbook framing with one-tap WhatsApp order shortcuts for fast drop conversions.",
    capabilities: [
      "Lookbook-driven streetwear UI",
      "Drop merchandising badges",
      "One-tap WhatsApp ordering",
      "Mobile-first fashion browsing",
    ],
    deliverables: [
      "Streetwear Brand Lookbook & Shop",
      "Drop Catalogue Showcase",
      "WhatsApp Checkout Integration",
      "Mobile Speed Optimization",
    ],
  },
  "pf-interior": {
    context:
      "Atelier is a quiet-luxury architecture and interior design practice crafting serene residential and boutique hospitality spaces.",
    goals:
      "Convey material warmth, bespoke joinery standards, and design pedigree from the very first fold to earn private consultations.",
    approach:
      "Built a warm espresso and limestone palette with chaptered spatial storytelling, calm motion cadence, and direct consultation scheduling.",
    capabilities: [
      "Luxury interior storytelling",
      "Chaptered portfolio showcase",
      "Material & aesthetic system",
      "Private consultation booking",
    ],
    deliverables: [
      "Editorial Interior Studio Website",
      "Curated Project Gallery",
      "Design Process & Services Overview",
      "Consultation Booking Experience",
    ],
  },
  "pf-perfume": {
    context:
      "Mehek Fragrances crafts limited-edition artisanal extraits blending oud, amber, Damascus rose, and aged leather notes.",
    goals:
      "Evoke sensory atmosphere on screen and translate fragrance concentration details cleanly for fine-perfumery collectors.",
    approach:
      "Styled a smoky plum and rose-gold palette with scent-note storytelling, collection pacing, and tactile bottle presentation.",
    capabilities: [
      "Sensory fragrance storytelling",
      "Collection & note exploration",
      "Mood-driven luxury UI",
      "Responsive brand showcase",
    ],
    deliverables: [
      "Luxury Perfumery Showcase",
      "Oud & Extrait Collection Views",
      "Fragrance Note Storytelling",
      "Mobile & Desktop Layouts",
    ],
  },
  "pf-ca": {
    context:
      "Swayam Goyal & Associates advises MSMEs and corporates across industrial subsidies, GST compliance, income tax, audit, and bank finance.",
    goals:
      "Replace dense legal walls of text with structured practice verticals so founders immediately identify the exact advisory service they need.",
    approach:
      "Paired trustworthy forest-emerald and warm gold accents with sharp practice categorization and direct consultation CTAs.",
    capabilities: [
      "Structured CA practice architecture",
      "Subsidy, tax & audit verticals",
      "Credibility-first typography",
      "Consultation enquiry funnel",
    ],
    deliverables: [
      "Chartered Accountancy Website",
      "Service & Advisory Verticals",
      "Client Trust & Credentials Section",
      "Direct Contact & Consultation Flow",
    ],
  },
  "pf-photography": {
    context:
      "Clickographers documents grand Indian weddings and intimate celebrations across Noida and Delhi NCR through photography and cinema.",
    goals:
      "Let candid ceremony emotions and wedding films take center stage without heavy UI chrome competing against the imagery.",
    approach:
      "Designed a warm editorial canvas with crimson accents, event-category storytelling (pre-wedding, sangeet, wedding), and direct date-availability enquiries.",
    capabilities: [
      "Visual-first wedding gallery",
      "Film & photography showcase",
      "Event milestone storytelling",
      "Date availability enquiry flow",
    ],
    deliverables: [
      "Wedding Photography & Film Portfolio",
      "Curated Wedding Stories Grid",
      "Clean Media Viewing Experience",
      "Booking Enquiry Integration",
    ],
  },
  "pf-meatshop": {
    context:
      "Porville delivers farm-fresh chicken, mutton, quail, duck, and eggs directly to households with strict hygiene and cold-chain promises.",
    goals:
      "Make cut selection, weight pricing, and express checkout effortless on mobile phones for everyday repeat household buyers.",
    approach:
      "Designed high-contrast menu cards, clear category navigation by protein and cut, hygiene trust callouts, and rapid cart access.",
    capabilities: [
      "Mobile-first fresh food UI",
      "Cut & category navigation",
      "Hygiene & freshness trust badges",
      "Fast cart & express delivery UX",
    ],
    deliverables: [
      "Online Butcher & Fresh Meat Store",
      "Category & Cut Browsing Experience",
      "Express Order Checkout Flow",
      "Mobile Speed & Clarity Optimization",
    ],
  },
  "pf-ezymiles": {
    context:
      "eZyMiles provides end-to-end travel services spanning customized holiday packages, flights, hotel bookings, and visa assistance.",
    goals:
      "Unify multiple booking verticals on one welcoming platform while making custom itinerary requests simple for busy travellers.",
    approach:
      "Structured destination inspirations cleanly alongside service pillars (flights, stays, visas) and guided enquiry touchpoints.",
    capabilities: [
      "Multi-service travel architecture",
      "Destination package showcase",
      "Visa & flight service clarity",
      "Instant trip quote flow",
    ],
    deliverables: [
      "Custom Travel & Holidays Platform",
      "Tour Package Explorer",
      "Flight, Hotel & Visa Service Pages",
      "Responsive Lead Generation System",
    ],
  },
  "pf-wristind": {
    context:
      "Wristind is a specialist wristwear showcase focused on clean proportions, dial craftsmanship, and strap versatility.",
    goals:
      "Give every timepiece gallery-grade screen presence so collectors and everyday buyers inspect details with confidence.",
    approach:
      "Used crisp midnight contrast with warm bronze accents, uncluttered watch framing, and responsive mobile-first layouts.",
    capabilities: [
      "Product-first timepiece showcase",
      "Collection merchandising",
      "High-contrast editorial palette",
      "Responsive shopping presentation",
    ],
    deliverables: [
      "Timepiece Brand Showcase",
      "Watch Collection Views",
      "Custom Visual Direction",
      "Cross-Device Responsive Build",
    ],
  },
  "pf-lehenga": {
    context:
      "Kalavruti brings vibrant handcrafted Navratri and festive lehengas featuring mirror work and heritage embroidery to modern buyers.",
    goals:
      "Capture the movement, swirl, and shimmer of artisanal Indian ethnicwear online in a way static photos cannot.",
    approach:
      "Engineered a scroll-to-spin garment showcase framed in rich maroon and burnished gold tones built specifically for festive collections.",
    capabilities: [
      "Scroll-to-spin garment interaction",
      "Ethnicwear storytelling UI",
      "Embroidery & detail close-ups",
      "Festive collection merchandising",
    ],
    deliverables: [
      "Interactive Lehenga Showcase",
      "Scroll-Linked Garment Experience",
      "Festive Collection Catalogue",
      "Video & Mobile Experience",
    ],
  },
  "pf-solar": {
    context:
      "Suryavan Solar installs rooftop solar systems for residential homeowners and commercial facilities looking to slash electricity bills.",
    goals:
      "Demystify solar sizing, payback timelines, and government subsidy clarity through an interactive savings calculator and consultation flow.",
    approach:
      "Paired confident navy and amber-gold accents with an intuitive rooftop savings estimator and clear residential vs. commercial paths.",
    capabilities: [
      "Interactive solar savings calculator",
      "Residential & commercial funnels",
      "Subsidy & ROI breakdown",
      "Free site-visit request flow",
    ],
    deliverables: [
      "Clean-Energy Brand Website",
      "Rooftop Solar Savings Estimator",
      "Commercial & Home Solutions Pages",
      "Lead Capture Consultation Funnel",
    ],
  },
  "pf-mainika": {
    context:
      "Mainika is a Pondicherry-born resortwear label celebrated for handcrafted crochet beachwear, co-ord sets, dresses, and breezy tops.",
    goals:
      "Translate coastal Indian craft and resort silhouettes into an airy, shoppable e-commerce experience that converts international and domestic buyers.",
    approach:
      "Balanced coastal cream and sunlit sand surfaces with breezy lookbook photography, intuitive size/category discovery, and smooth cart flows.",
    capabilities: [
      "Resortwear e-commerce UX",
      "Lookbook & collection merchandising",
      "Coastal editorial color system",
      "Mobile-friendly shopping bag",
    ],
    deliverables: [
      "Fashion E-commerce Storefront",
      "Co-ords, Crochet & Dress Categories",
      "Editorial Brand Story Pages",
      "Responsive Checkout Experience",
    ],
  },
  "pf-teenntees": {
    context:
      "Teen & Tees creates expressive graphic tees and youth streetwear tailored for Gen-Z wardrobes across India and Europe.",
    goals:
      "Deliver bold visual energy that stands out cleanly while keeping sizing, colourways, and checkout effortless.",
    approach:
      "Contrasted punchy magenta accents against clean canvas surfaces, putting graphic prints and fit previews front and center.",
    capabilities: [
      "Bold youth streetwear UI",
      "Graphic print & fit showcasing",
      "Fast e-commerce merchandising",
      "Mobile-first shopping flow",
    ],
    deliverables: [
      "Apparel E-commerce Storefront",
      "Streetwear Product Catalogue",
      "Responsive Product Pages",
      "Cart & Order Workflow",
    ],
  },
  "pf-marble": {
    context:
      "JSB Stonex curates architectural natural marble and exotic stone slabs for luxury villas, hotels, and bespoke interiors.",
    goals:
      "Go far beyond flat stone swatch thumbnails to evoke the scale, veining, and tactile depth of six distinct natural stone worlds.",
    approach:
      "Engineered a scroll-driven 3D stone journey complete with a floating slab gallery and an interactive material atelier for architects and designers.",
    capabilities: [
      "Scroll-driven 3D stone worlds",
      "Interactive material atelier",
      "Floating architectural gallery",
      "Architect & builder enquiry flow",
    ],
    deliverables: [
      "3D Natural Stone Experience",
      "6-World Stone Exploration",
      "Interactive Material Atelier",
      "Architect Specification Enquiries",
    ],
  },
  "pf-forme": {
    context:
      "FORME Fine Jewelry presents heirloom diamond rings, necklaces, bracelets, earrings, and bridal sets through a contemporary luxury lens.",
    goals:
      "Pair gallery-level 3D jewelry presentation with a seamless boutique shopping bag for high-consideration fine-jewelry buyers.",
    approach:
      "Crafted a champagne-ivory gallery environment with 3D spatial walkthrough pacing, multi-category diamond browsing, and integrated cart controls.",
    capabilities: [
      "3D fine-jewelry gallery",
      "Luxury boutique shopping bag",
      "Multi-category jewelry discovery",
      "Smooth scroll-choreographed UI",
    ],
    deliverables: [
      "Interactive 3D Jewelry Boutique",
      "Bridal & Everyday Collections",
      "Shopping Bag & Product Views",
      "Responsive High-Craft Interface",
    ],
  },
  "pf-seamless-socials": {
    context:
      "Seamless Socials connects urban communities through curated cafes, meetups, open mics, book clubs, and partner cashback rewards.",
    goals:
      "Communicate events, venue discovery, and member cashback rewards cleanly on a single destination that feels social rather than corporate.",
    approach:
      "Built an energetic warm-peach and espresso editorial layout organizing cafe discovery, community event listings, and rewards flows smoothly.",
    capabilities: [
      "Cafe & event discovery",
      "Community directory",
      "Cashback rewards flow",
      "Editorial brand design",
    ],
    deliverables: [
      "Community & Event Platform",
      "Venue & Meetup Directory",
      "Cashback Rewards Experience",
      "Responsive Mobile Web App",
    ],
  },
  "pf-mehek-live": {
    context:
      "Following strong offline demand, Mehek Fragrances launched its dedicated online storefront for direct retail shoppers and corporate B2B gifting buyers.",
    goals:
      "Serve both single-bottle e-commerce customers and bulk festive/corporate fragrance enquiries cleanly on mobile and desktop.",
    approach:
      "Created a warm ivory-and-gold storefront with collection filtering, gift-box highlights, and a streamlined B2B enquiry channel.",
    capabilities: [
      "E-commerce storefront",
      "Collection browsing",
      "B2B enquiry flow",
      "Mobile-first shopping",
    ],
    deliverables: [
      "Online Fragrance Storefront",
      "Category & Product Catalogue",
      "Promotional Merchandising",
      "Responsive Checkout Experience",
    ],
  },
  "pf-coffee": {
    context:
      "Terra Roast Co. roasts single-origin specialty coffees sourced from micro-lot estates in Ethiopia, Colombia, and Guatemala.",
    goals:
      "Educate home brewers on tasting notes, grind calibration, and origin provenance while driving micro-lot drops and cart conversions.",
    approach:
      "Combined rich espresso-black dark surfaces with flavor profile meters, interactive grind/origin selectors, brew guides, and a slide-out bag drawer.",
    capabilities: [
      "E-commerce storefront",
      "Interactive origin & grind selector",
      "Scroll-pinned storytelling",
      "Shopping bag drawer",
    ],
    deliverables: [
      "Single-Origin Storefront",
      "Flavor & Brew Guide Explorer",
      "Product Detail Pages",
      "Responsive Shopping Bag",
    ],
  },
  "pf-velora-ecom": {
    context:
      "VELORA — Skin & Beauty expanded from its hero serum launch into a complete five-category daily skincare and personal-care storefront.",
    goals:
      "Keep checkout effortless while organizing Face, Sun, Body, Hair, and Lip care alongside guided morning routines and quick search.",
    approach:
      "Designed a serene botanical-sage editorial store with routine accordions, scarcity indicators, live search modal, bag drawer, and WhatsApp help.",
    capabilities: [
      "E-commerce storefront",
      "Category & product merchandising",
      "Shopping bag drawer",
      "Routine guide & FAQ",
    ],
    deliverables: [
      "D2C Skincare Storefront",
      "5-Category Product Catalogue",
      "Search Modal & Bag Drawer",
      "WhatsApp Support Integration",
    ],
  },
  "pf-being-you": {
    context:
      "Being You – Always is an Indian plant-based beauty brand offering skincare, haircare, de-tan kits, and colour cosmetics nationwide.",
    goals:
      "Upgrade store loading speed on mobile data while spotlighting curated combo offers, wishlist saving, and registered customer accounts.",
    approach:
      "Rebuilt the storefront with crisp botanical-green accents, fast category tabs, prominent combo merchandising, wishlist support, and clean cart flows.",
    capabilities: [
      "E-commerce storefront",
      "Product catalogue & categories",
      "Combo offers",
      "Wishlist & shopping bag",
      "Customer accounts",
    ],
    deliverables: [
      "Brand Storefront",
      "Category & Product Pages",
      "Combo Offers",
      "Responsive Shopping Experience",
    ],
  },
  "pf-kakaku": {
    context:
      "Kakaku Boutique Hotel in Adilabad distinguishes itself with five individually styled rooms and thoughtfully designed communal spaces.",
    goals:
      "Give travellers an atmospheric preview of every distinct room and shared space while turning interest directly into WhatsApp room bookings.",
    approach:
      "Crafted a moody obsidian hospitality showcase with scroll-led interior storytelling, gallery rooms, and direct WhatsApp concierge links.",
    capabilities: [
      "Scroll-driven storytelling",
      "Room & gallery showcase",
      "WhatsApp booking",
      "Editorial brand design",
    ],
    deliverables: [
      "Boutique Hotel Website",
      "Room & Amenity Pages",
      "Photo Gallery",
      "Responsive Web Experience",
    ],
  },
  "pf-sterilines": {
    context:
      "Sterilines formulates industrial cleaning and hygiene chemicals across six dedicated ranges for hotels, hospitals, laundries, and factories.",
    goals:
      "Organize dozens of technical chemical formulations, private-label OEM services, and bulk export enquiries into an intuitive B2B experience.",
    approach:
      "Built a crisp clinical catalogue spanning PRO+, XTRA+, ECO+, GREENCARE+, INDUSTRIAL+, and MEDIC+ with interactive formula cards and a B2B enquiry builder.",
    capabilities: [
      "B2B product catalogue",
      "Interactive enquiry builder",
      "Range & formula showcase",
      "Corporate brand design",
    ],
    deliverables: [
      "Corporate B2B Website",
      "6-Range Product Catalogue",
      "Interactive Enquiry Selector",
      "Responsive Web Experience",
    ],
  },
  "pf-platinum-gym": {
    context:
      "Platinum Gym — Shahadra operates an 18,000 sq. ft., 3-floor luxury fitness sanctuary in East Delhi spanning strength, combat, and recovery.",
    goals:
      "Communicate facility scale, coach pedigree, and tiered Silver/Platinum/Black Card memberships clearly to drive tour and membership bookings.",
    approach:
      "Styled a moody charcoal-and-crimson athletic platform featuring discipline breakdowns, weekly live class schedules, and instant tour scheduling.",
    capabilities: [
      "Membership tier showcase",
      "Live class schedule",
      "Tour & membership booking",
      "Editorial brand design",
    ],
    deliverables: [
      "Fitness Club Website",
      "Membership & Facility Explorer",
      "Class Schedule & Faculty",
      "Responsive Web Experience",
    ],
  },
  "pf-zariya": {
    context:
      "Zariya — Fine Jewels wanted an online boutique that presents bridal, polki, temple, and everyday diamond collections with the poise of a private jewellery salon.",
    goals:
      "Guide shoppers smoothly across distinct jewellery traditions, highlight craftsmanship provenance, and enable effortless product discovery on mobile and desktop.",
    approach:
      "Designed a warm ivory-and-gold storefront with curated collection pathways, tactile imagery, and a responsive shopping flow tailored for high-consideration jewellery.",
  },
  "pf-marmoza": {
    context:
      "MARMOZA operates as an architectural natural stone and marble sourcing house serving architects, interior studios, and luxury residential developments.",
    goals:
      "Showcase six stone collections alongside sourcing advisory, material studies, and Experience Centre visits without overwhelming specifiers.",
    approach:
      "Built a restrained gallery layout on crisp off-white surfaces with architectural line-drawing to stone-photo toggles, origin essays, and a direct project enquiry path.",
  },
  "pf-solvane": {
    context:
      "Solvane Footwear needed a modern Indian D2C sneaker storefront built around UK sizing, Cash on Delivery trust, and fast WhatsApp sizing assistance.",
    goals:
      "Spotlight flagship silhouettes (Volt, Aero, Ace 72, Apex Mid, Block) immediately on arrival while guiding shoppers smoothly across Running, Street, Court, and Trail lanes.",
    approach:
      "Paired punchy cobalt-blue color blocking and oversized lowercase display typography with an interactive 5-model hero switcher, numbered spec callouts, and a slide-over cart drawer.",
  },
};
