import { describe, expect, it } from "vitest";
import { seed } from "@/data/seed";
import { autoHeroSlides, HERO_MAX, pickHeroSlides } from "./hero";

const projects = seed.projects.filter((p) => p.published && p.coverImage);

describe("hero slideshow picks", () => {
  it("uses the owner's chosen websites, in their order, with their button names", () => {
    const [a, b] = projects;
    const out = pickHeroSlides(
      seed.projects,
      seed.categories,
      [
        { projectId: b!.id, label: "Hotels" },
        { projectId: a!.id, label: "" },
      ],
      undefined,
    );
    expect(out.map((x) => x.project.id)).toEqual([b!.id, a!.id]);
    expect(out[0]!.label).toBe("Hotels");
    expect(out[1]!.label.length).toBeGreaterThan(0); // falls back to category name
  });

  it("skips unknown or hidden projects and never shows more than the maximum", () => {
    const many = projects.slice(0, 9).map((p) => ({ projectId: p.id, label: "" }));
    const out = pickHeroSlides(
      seed.projects,
      seed.categories,
      [{ projectId: "nope", label: "x" }, ...many],
      undefined,
    );
    expect(out).toHaveLength(HERO_MAX);
    expect(out.some((x) => x.project.id === "nope")).toBe(false);
  });

  it("falls back to automatic picks when nothing is chosen", () => {
    const out = pickHeroSlides(seed.projects, seed.categories, [], undefined);
    expect(out.map((x) => x.project.id)).toEqual(
      autoHeroSlides(seed.projects, seed.categories)
        .map((s) => s.projectId)
        .slice(0, HERO_MAX),
    );
  });
});
