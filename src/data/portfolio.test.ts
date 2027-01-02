import { describe, expect, it } from "vitest";
import { portfolio } from "./portfolio";
import { seed } from "./seed";
import { inCategory, matchesQuery } from "./portfolio-utils";

describe("imported portfolio", () => {
  it("has exactly 37 unique projects", () => {
    expect(portfolio).toHaveLength(37);
    expect(new Set(portfolio.map((p) => p.slug)).size).toBe(37);
    expect(new Set(portfolio.map((p) => p.liveUrl)).size).toBe(37);
  });
  it("keeps the supplied live URLs", () => {
    const url = (s: string) => portfolio.find((p) => p.slug === s)?.liveUrl;
    expect(url("bmw-interactive-experience")).toBe("https://bmw.joinscaleflow.in/");
    expect(url("a-and-i-realty")).toBe("https://aireality.joinscaleflow.in/");
    expect(url("afforda-technologies")).toBe("https://afforda.joinscaleflow.in/");
    expect(url("jsb-stonex-marble")).toBe("https://marble.joinscaleflow.in/");
    expect(url("forme-fine-jewelry")).toBe("https://jewelry.joinscaleflow.in/");
    expect(url("seamless-socials")).toBe("https://seamlesssocials.in/");
    expect(url("zariya-fine-jewels")).toBe("https://zariya.joinscaleflow.in/");
    expect(url("marmoza")).toBe("https://marmoza.joinscaleflow.in/");
  });
  it("features the six chosen projects", () => {
    expect(portfolio.filter((p) => p.featured).map((p) => p.title)).toEqual([
      "BMW Interactive Experience",
      "VELORA Serum",
      "A & I Realty",
      "Noctra Mattress",
      "Ananta Ayurveda",
      "Afforda Technologies",
    ]);
  });
  it("never claims client work until confirmed", () => {
    const confirmed = new Set([
      "pf-ezymiles",
      "pf-wristind",
      "pf-kakaku",
      "pf-sterilines",
      "pf-platinum-gym",
    ]);
    expect(
      portfolio.every(
        (p) => p.kind === "unverified" || (confirmed.has(p.id) && p.kind === "client"),
      ),
    ).toBe(true);
  });
  it("every project points to a real category", () => {
    const ids = new Set(seed.categories.map((c) => c.id));
    expect(
      portfolio.every(
        (p) => ids.has(p.categoryId) && (p.extraCategoryIds ?? []).every((c) => ids.has(c)),
      ),
    ).toBe(true);
  });
  it("secondary categories count for filters", () => {
    const lehenga = portfolio.find((p) => p.slug === "kalavruti-lehenga")!;
    expect(inCategory(lehenga, "c-fashion")).toBe(true);
    expect(inCategory(lehenga, "c-ecommerce")).toBe(true);
    expect(inCategory(lehenga, "c-travel")).toBe(false);
  });
  it("search matches by name", () => {
    expect(portfolio.filter((p) => matchesQuery(p, "velora")).map((p) => p.slug)).toEqual([
      "velora-serum",
      "velora-skin-and-beauty",
    ]);
  });
  it("includes the Live category (c-descriptive) right after 3D Interactive", () => {
    const desc = seed.categories.find((c) => c.slug === "live");
    expect(desc).toBeDefined();
    expect(desc?.name).toBe("Live");
    expect(desc?.id).toBe("c-descriptive");
    expect(desc?.order).toBe(2);
    expect(desc?.enabled).toBe(true);
  });
  it("assigns selected projects (including .com, Black Pearl, Teenntees, Silver Circle, and eZyMiles) to Descriptive", () => {
    const descId = "c-descriptive";
    const targetSlugs = ["mainika", "silver-circle-travel", "ezymiles", "teen-and-tees"];

    for (const slug of targetSlugs) {
      const p = portfolio.find((item) => item.slug === slug);
      expect(p, `Project with slug ${slug} should exist`).toBeDefined();
      expect(inCategory(p!, descId), `Project ${slug} should be in Descriptive`).toBe(true);
    }

    // Silver Circle Travel has the updated domain
    const silverCircle = portfolio.find((p) => p.slug === "silver-circle-travel")!;
    expect(silverCircle.liveUrl).toBe("https://silvercircletravel.com/");
    expect(silverCircle.categoryId).toBe("c-travel");
    expect(silverCircle.extraCategoryIds).toContain("c-descriptive");

    // Teenntees keeps c-fashion + c-ecommerce while in Descriptive
    const teenntees = portfolio.find((p) => p.slug === "teen-and-tees")!;
    expect(teenntees.categoryId).toBe("c-fashion");
    expect(teenntees.extraCategoryIds).toContain("c-ecommerce");
    expect(teenntees.extraCategoryIds).toContain("c-descriptive");

    // eZyMiles keeps c-travel while in Descriptive
    const ezymiles = portfolio.find((p) => p.slug === "ezymiles")!;
    expect(ezymiles.categoryId).toBe("c-travel");
    expect(ezymiles.extraCategoryIds).toContain("c-descriptive");
  });
  it("allows a project to belong to an industry category and Descriptive simultaneously", () => {
    const bmw = portfolio.find((p) => p.slug === "bmw-interactive-experience")!;
    const markedBmw = {
      ...bmw,
      extraCategoryIds: [...(bmw.extraCategoryIds ?? []), "c-descriptive"],
    };
    expect(inCategory(markedBmw, "c-3d")).toBe(true);
    expect(inCategory(markedBmw, "c-descriptive")).toBe(true);
    expect(inCategory(markedBmw, "c-travel")).toBe(false);
  });

  it("includes JSB Stonex 3D scroll-based experience in 3D Interactive category", () => {
    const marble = portfolio.find((p) => p.slug === "jsb-stonex-marble");
    expect(marble).toBeDefined();
    expect(marble?.categoryId).toBe("c-3d");
    expect(marble?.extraCategoryIds).toContain("c-realestate");
    expect(marble?.liveUrl).toBe("https://marble.joinscaleflow.in/");
    expect(marble?.tags).toContain("3D");
    expect(marble?.tags).toContain("Scroll-based");
    expect(inCategory(marble!, "c-3d")).toBe(true);
    expect(inCategory(marble!, "c-realestate")).toBe(true);
  });

  it("includes FORME Fine Jewelry 3D gallery in 3D Interactive and E-commerce categories", () => {
    const forme = portfolio.find((p) => p.slug === "forme-fine-jewelry");
    expect(forme).toBeDefined();
    expect(forme?.categoryId).toBe("c-3d");
    expect(forme?.extraCategoryIds).toContain("c-ecommerce");
    expect(forme?.liveUrl).toBe("https://jewelry.joinscaleflow.in/");
    expect(forme?.coverImage).toBe("/projects/sf-forme-d.jpg");
    expect(forme?.screenshots).toContain("/projects/sf-forme-d.jpg");
    expect(forme?.mobileScreenshots).toContain("/projects/sf-forme-m.jpg");
    expect(inCategory(forme!, "c-3d")).toBe(true);
    expect(inCategory(forme!, "c-ecommerce")).toBe(true);
  });

  it("includes Seamless Socials as a Descriptive project", () => {
    const ss = portfolio.find((p) => p.slug === "seamless-socials");
    expect(ss).toBeDefined();
    expect(ss?.categoryId).toBe("c-descriptive");
    expect(ss?.extraCategoryIds).toContain("c-business");
    expect(ss?.liveUrl).toBe("https://seamlesssocials.in/");
    expect(ss?.coverImage).toBe("/projects/sf-seamless-socials-d.jpg");
    expect(ss?.screenshots).toContain("/projects/sf-seamless-socials-d.jpg");
    expect(ss?.mobileScreenshots).toContain("/projects/sf-seamless-socials-m.jpg");
    expect(inCategory(ss!, "c-descriptive")).toBe(true);
    expect(inCategory(ss!, "c-business")).toBe(true);
  });

  it("includes Noctra Mattress and Ironforge in 3D Interactive category while preserving their original categories", () => {
    const noctra = portfolio.find((p) => p.slug === "noctra-mattress");
    expect(noctra).toBeDefined();
    expect(noctra?.liveUrl).toBe("https://noctramattress.joinscaleflow.in/");
    expect(noctra?.categoryId).toBe("c-ecommerce");
    expect(noctra?.extraCategoryIds).toContain("c-3d");
    expect(noctra?.tags).toContain("3D");
    expect(inCategory(noctra!, "c-3d")).toBe(true);
    expect(inCategory(noctra!, "c-ecommerce")).toBe(true);

    const ironforge = portfolio.find((p) => p.slug === "ironforge");
    expect(ironforge).toBeDefined();
    expect(ironforge?.liveUrl).toBe("https://ironforge.joinscaleflow.in/");
    expect(ironforge?.categoryId).toBe("c-business");
    expect(ironforge?.extraCategoryIds).toContain("c-catalogue");
    expect(ironforge?.extraCategoryIds).toContain("c-3d");
    expect(ironforge?.tags).toContain("3D");
    expect(inCategory(ironforge!, "c-3d")).toBe(true);
    expect(inCategory(ironforge!, "c-business")).toBe(true);
    expect(inCategory(ironforge!, "c-catalogue")).toBe(true);
  });

  it("has populated Context, Goals, Design Approach, Capabilities, and Deliverables on every project", () => {
    for (const p of portfolio) {
      expect(p.context.trim().length, `${p.id} context`).toBeGreaterThan(20);
      expect(p.goals.trim().length, `${p.id} goals`).toBeGreaterThan(20);
      expect(p.approach.trim().length, `${p.id} approach`).toBeGreaterThan(20);
      expect(p.capabilities.length, `${p.id} capabilities`).toBeGreaterThanOrEqual(3);
      expect(p.deliverables.length, `${p.id} deliverables`).toBeGreaterThanOrEqual(3);
    }
  });

  it("contains all 24 website videos in seed.videos with valid files and thumbnails", () => {
    expect(seed.videos).toHaveLength(24);
    expect(new Set(seed.videos.map((v) => v.id)).size).toBe(24);

    for (const v of seed.videos) {
      expect(v.src).toBeDefined();
      expect(v.src?.startsWith("/videos/")).toBe(true);
      expect(v.thumbnail).toBeDefined();
      expect(v.thumbnail?.startsWith("/videos/thumbnails/")).toBe(true);
      expect(v.published).toBe(true);
    }
  });

  it("links portfolio projects to their matching video walkthroughs", () => {
    const projectsWithVideos = portfolio.filter((p) => !!p.videoUrl);
    expect(projectsWithVideos.length).toBeGreaterThanOrEqual(23);

    for (const p of projectsWithVideos) {
      expect(p.videoUrl?.startsWith("/videos/")).toBe(true);
      const videoEntry = seed.videos.find((v) => v.src === p.videoUrl);
      expect(videoEntry, `Expected seed video for ${p.videoUrl}`).toBeDefined();
    }
  });

  it("keeps the original Mehek Fragrances showcase and adds the live Mehek Fragrances Store", () => {
    const oldMehek = portfolio.find((p) => p.slug === "mehek-fragrances");
    expect(oldMehek?.liveUrl).toBe("https://perfume.joinscaleflow.in/");

    const liveMehek = portfolio.find((p) => p.slug === "mehek-fragrances-store");
    expect(liveMehek).toBeDefined();
    expect(liveMehek?.liveUrl).toBe("https://mehekfragrances.co.in/");
    expect(liveMehek?.coverImage).toBe("/projects/sf-mehek-live-d.jpg");
    expect(liveMehek?.mobileScreenshots).toContain("/projects/sf-mehek-live-m.jpg");
    expect(inCategory(liveMehek!, "c-ecommerce")).toBe(true);
    expect(inCategory(liveMehek!, "c-creative")).toBe(true);
  });

  it("includes Zariya Fine Jewels and MARMOZA with valid metadata and assets", () => {
    const zariya = portfolio.find((p) => p.slug === "zariya-fine-jewels");
    expect(zariya).toBeDefined();
    expect(zariya?.liveUrl).toBe("https://zariya.joinscaleflow.in/");
    expect(zariya?.coverImage).toBe("/projects/sf-zariya-d.jpg");
    expect(zariya?.screenshots).toContain("/projects/sf-zariya-d.jpg");
    expect(zariya?.mobileScreenshots).toContain("/projects/sf-zariya-m.jpg");
    expect(inCategory(zariya!, "c-ecommerce")).toBe(true);
    expect(inCategory(zariya!, "c-creative")).toBe(true);

    const marble = portfolio.find((p) => p.slug === "jsb-stonex-marble");
    expect(marble?.coverImage).toBe("/projects/sf-marble-d.jpg");
    expect(marble?.screenshots).toContain("/projects/sf-marble-d.jpg");
    expect(marble?.mobileScreenshots).toContain("/projects/sf-marble-m.jpg");

    const veloraEcom = portfolio.find((p) => p.slug === "velora-skin-and-beauty");
    expect(veloraEcom?.coverImage).toBe("/projects/sf-velora-ecom-d.jpg");
    expect(veloraEcom?.screenshots).toContain("/projects/sf-velora-ecom-d.jpg");
    expect(veloraEcom?.mobileScreenshots).toContain("/projects/sf-velora-ecom-m.jpg");

    const platinum = portfolio.find((p) => p.slug === "platinum-gym-shahadra");
    expect(platinum?.coverImage).toBe("/projects/sf-platinum-gym-d.jpg");
    expect(platinum?.screenshots).toContain("/projects/sf-platinum-gym-d.jpg");
    expect(platinum?.mobileScreenshots).toContain("/projects/sf-platinum-gym-m.jpg");

    expect(portfolio.every((p) => p.screenshots.length > 0)).toBe(true);

    const marmoza = portfolio.find((p) => p.slug === "marmoza");
    expect(marmoza).toBeDefined();
    expect(marmoza?.liveUrl).toBe("https://marmoza.joinscaleflow.in/");
    expect(marmoza?.coverImage).toBe("/projects/sf-marmoza-d.jpg");
    expect(marmoza?.screenshots).toContain("/projects/sf-marmoza-d.jpg");
    expect(marmoza?.mobileScreenshots).toContain("/projects/sf-marmoza-m.jpg");
    expect(inCategory(marmoza!, "c-realestate")).toBe(true);
    expect(inCategory(marmoza!, "c-catalogue")).toBe(true);
    expect(inCategory(marmoza!, "c-business")).toBe(true);

    const solvane = portfolio.find((p) => p.slug === "solvane-footwear");
    expect(solvane).toBeDefined();
    expect(solvane?.liveUrl).toBe("https://shoes.joinscaleflow.in/");
    expect(solvane?.coverImage).toBe("/projects/sf-shoes-d.jpg");
    expect(solvane?.screenshots).toContain("/projects/sf-shoes-d.jpg");
    expect(solvane?.mobileScreenshots).toContain("/projects/sf-shoes-m.jpg");
    expect(inCategory(solvane!, "c-ecommerce")).toBe(true);
    expect(inCategory(solvane!, "c-fashion")).toBe(true);
    expect(inCategory(solvane!, "c-catalogue")).toBe(true);
  });
});
