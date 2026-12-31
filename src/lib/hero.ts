import type { Project, SiteHeroSlide } from "@/data/types";

/** Automatic hero: one real project per industry chip. */
export const HERO_INDUSTRIES: { label: string; slugs: string[] }[] = [
  { label: "Real Estate", slugs: ["real-estate-interiors"] },
  { label: "E-commerce", slugs: ["e-commerce"] },
  { label: "3D Interactive", slugs: ["3d-interactive"] },
  { label: "Business", slugs: ["business", "catalogue"] },
  { label: "Travel", slugs: ["travel"] },
  { label: "Fashion", slugs: ["fashion"] },
];

export const HERO_MAX = 6;
export const HERO_LABEL_MAX = 16;

type Cat = { id: string; slug: string; name: string };

/** Automatic picks (used when the owner has not chosen hero websites). */
export function autoHeroSlides(projects: Project[], categories: Cat[]): SiteHeroSlide[] {
  const withShots = projects.filter((p) => p.published && p.coverImage);
  const catOf = (p: Project) => categories.find((c) => c.id === p.categoryId);
  const used = new Set<string>();
  const out: SiteHeroSlide[] = [];
  for (const ind of HERO_INDUSTRIES) {
    const pool = withShots.filter(
      (p) => !used.has(p.id) && ind.slugs.includes(catOf(p)?.slug ?? ""),
    );
    const p = pool.find((x) => x.featured) ?? pool[0];
    if (p) {
      used.add(p.id);
      out.push({ projectId: p.id, label: ind.label });
    }
  }
  return out.length ? out : withShots.slice(0, 4).map((p) => ({ projectId: p.id, label: "" }));
}

/**
 * A fresh random pick: one random live project per industry chip (so every button still
 * matches its website), topped up with other random projects to {@link HERO_MAX}.
 */
export function randomHeroSlides(
  projects: Project[],
  categories: Cat[],
  rand: () => number = Math.random,
): SiteHeroSlide[] {
  const withShots = projects.filter((p) => p.published && p.coverImage);
  const catOf = (p: Project) => categories.find((c) => c.id === p.categoryId);
  const pickOne = <T>(list: T[]) => list[Math.floor(rand() * list.length)];
  const used = new Set<string>();
  const out: SiteHeroSlide[] = [];
  for (const ind of HERO_INDUSTRIES) {
    const p = pickOne(
      withShots.filter((x) => !used.has(x.id) && ind.slugs.includes(catOf(x)?.slug ?? "")),
    );
    if (p) {
      used.add(p.id);
      out.push({ projectId: p.id, label: ind.label });
    }
  }
  while (out.length < HERO_MAX) {
    const p = pickOne(withShots.filter((x) => !used.has(x.id)));
    if (!p) break;
    used.add(p.id);
    out.push({ projectId: p.id, label: "" });
  }
  return out;
}

/**
 * Slides for the homepage hero. Order of priority:
 * 1. websites chosen in Admin → Homepage → Hero websites,
 * 2. the older Settings pick (heroProjectIds),
 * 3. automatic, one per industry.
 */
export function pickHeroSlides(
  projects: Project[],
  categories: Cat[],
  slides: SiteHeroSlide[] | undefined,
  legacyIds: string[] | undefined,
): { label: string; project: Project }[] {
  const withShots = projects.filter((p) => p.published && p.coverImage);
  const catOf = (p: Project) => categories.find((c) => c.id === p.categoryId);
  const resolve = (list: SiteHeroSlide[]) =>
    list
      .map((s) => {
        const project = withShots.find((p) => p.id === s.projectId);
        if (!project) return null;
        const label = (s.label || catOf(project)?.name || project.title).slice(
          0,
          HERO_LABEL_MAX + 4,
        );
        return { label, project };
      })
      .filter((x): x is { label: string; project: Project } => !!x)
      .slice(0, HERO_MAX);

  const chosen = resolve(slides ?? []);
  if (chosen.length) return chosen;
  const legacy = resolve((legacyIds ?? []).map((id) => ({ projectId: id, label: "" })));
  if (legacy.length) return legacy;
  return resolve(autoHeroSlides(projects, categories));
}
