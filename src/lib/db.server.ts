import mysql, { type Pool, type RowDataPacket } from "mysql2/promise";
import { seed } from "@/data/seed";
import type { BlogPost, DB } from "@/data/types";

export type CmsData = Omit<DB, "posts">;
export type CmsSectionKey = keyof CmsData;

const CMS_KEYS: CmsSectionKey[] = [
  "categories",
  "projects",
  "videos",
  "packages",
  "features",
  "settings",
  "media",
  "testimonials",
];

let pool: Pool | null = null;
let poolUrl: string | null = null;
let blogInitialized = false;
let blogInitPromise: Promise<void> | null = null;
let cmsInitialized = false;
let cmsInitPromise: Promise<void> | null = null;

function getDatabaseUrl(): string | null {
  const raw = process.env["DATABASE_URL"];
  if (typeof raw === "string" && raw.trim().length > 0) {
    return raw.trim();
  }
  return null;
}

export function isMySqlConfigured(): boolean {
  return getDatabaseUrl() !== null;
}

function getPool(): Pool | null {
  const url = getDatabaseUrl();
  if (!url) return null;
  if (!pool || poolUrl !== url) {
    pool = mysql.createPool({
      uri: url,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      charset: "utf8mb4",
    });
    poolUrl = url;
    blogInitialized = false;
    blogInitPromise = null;
    cmsInitialized = false;
    cmsInitPromise = null;
  }
  return pool;
}

async function ensureCmsTables(db: Pool): Promise<void> {
  if (cmsInitialized) return;
  if (cmsInitPromise) return cmsInitPromise;

  cmsInitPromise = (async () => {
    await db.query(`
      CREATE TABLE IF NOT EXISTS cms_sections (
        section_key VARCHAR(64) PRIMARY KEY,
        payload LONGTEXT NOT NULL,
        updated_at VARCHAR(40) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    const now = new Date().toISOString();
    for (const key of CMS_KEYS) {
      await db.query(
        `INSERT IGNORE INTO cms_sections (section_key, payload, updated_at) VALUES (?, ?, ?)`,
        [key, JSON.stringify(seed[key]), now],
      );
    }

    const MIGRATION_KEY = "migration_recategorize_2026_12_30";
    const [migRows] = await db.query<RowDataPacket[]>(
      "SELECT section_key FROM cms_sections WHERE section_key = ? LIMIT 1",
      [MIGRATION_KEY],
    );
    if (migRows.length === 0) {
      const [projRows] = await db.query<CmsRow[]>(
        "SELECT payload FROM cms_sections WHERE section_key = 'projects' LIMIT 1",
      );
      if (projRows[0]?.payload) {
        try {
          const currentProjects = JSON.parse(projRows[0].payload) as DB["projects"];
          const seedMap = new Map(seed.projects.map((sp) => [sp.id, sp]));
          const updatedProjects = currentProjects.map((p) => {
            const sp = seedMap.get(p.id);
            if (!sp) return p;
            return {
              ...p,
              categoryId: sp.categoryId,
              extraCategoryIds: sp.extraCategoryIds ?? [],
              order: sp.order,
            };
          });
          await db.query(
            "UPDATE cms_sections SET payload = ?, updated_at = ? WHERE section_key = 'projects'",
            [JSON.stringify(updatedProjects), now],
          );
        } catch {
          // Keep existing projects payload if unparseable
        }
      }
      await db.query(
        "INSERT IGNORE INTO cms_sections (section_key, payload, updated_at) VALUES (?, ?, ?)",
        [MIGRATION_KEY, JSON.stringify({ applied: true, at: now }), now],
      );
    }

    const MIGRATION_KEY_2 = "migration_portfolio_cleanup_2026_12_30_v2";
    const [mig2Rows] = await db.query<RowDataPacket[]>(
      "SELECT section_key FROM cms_sections WHERE section_key = ? LIMIT 1",
      [MIGRATION_KEY_2],
    );
    if (mig2Rows.length === 0) {
      const [projRows] = await db.query<CmsRow[]>(
        "SELECT payload FROM cms_sections WHERE section_key = 'projects' LIMIT 1",
      );
      if (projRows[0]?.payload) {
        try {
          const currentProjects = JSON.parse(projRows[0].payload) as DB["projects"];
          const seedMap = new Map(seed.projects.map((sp) => [sp.id, sp]));
          const updatedProjects = currentProjects
            .filter((p) => p.id !== "pf-scaleflow")
            .map((p) => {
              const sp = seedMap.get(p.id);
              if (!sp) return p;
              return {
                ...p,
                categoryId: sp.categoryId,
                extraCategoryIds: sp.extraCategoryIds ?? [],
                tags: sp.tags,
                order: sp.order,
              };
            });
          await db.query(
            "UPDATE cms_sections SET payload = ?, updated_at = ? WHERE section_key = 'projects'",
            [JSON.stringify(updatedProjects), now],
          );
        } catch {
          // Keep existing projects payload if unparseable
        }
      }
      await db.query(
        "INSERT IGNORE INTO cms_sections (section_key, payload, updated_at) VALUES (?, ?, ?)",
        [MIGRATION_KEY_2, JSON.stringify({ applied: true, at: now }), now],
      );
    }

    const MIGRATION_KEY_3 = "migration_interior_cover_2026_12_30_v3";
    const [mig3Rows] = await db.query<RowDataPacket[]>(
      "SELECT section_key FROM cms_sections WHERE section_key = ? LIMIT 1",
      [MIGRATION_KEY_3],
    );
    if (mig3Rows.length === 0) {
      const [projRows] = await db.query<CmsRow[]>(
        "SELECT payload FROM cms_sections WHERE section_key = 'projects' LIMIT 1",
      );
      if (projRows[0]?.payload) {
        try {
          const currentProjects = JSON.parse(projRows[0].payload) as DB["projects"];
          const updatedProjects = currentProjects.map((p) => {
            if (p.id !== "pf-interior") return p;
            return {
              ...p,
              coverImage: "/projects/sf-interior-d.jpg",
              screenshots: ["/projects/sf-interior-d.jpg"],
            };
          });
          await db.query(
            "UPDATE cms_sections SET payload = ?, updated_at = ? WHERE section_key = 'projects'",
            [JSON.stringify(updatedProjects), now],
          );
        } catch {
          // Keep existing projects payload if unparseable
        }
      }
      await db.query(
        "INSERT IGNORE INTO cms_sections (section_key, payload, updated_at) VALUES (?, ?, ?)",
        [MIGRATION_KEY_3, JSON.stringify({ applied: true, at: now }), now],
      );
    }

    const MIGRATION_KEY_4 = "migration_seed_testimonials_2026_12_30_v4";
    const [mig4Rows] = await db.query<RowDataPacket[]>(
      "SELECT section_key FROM cms_sections WHERE section_key = ? LIMIT 1",
      [MIGRATION_KEY_4],
    );
    if (mig4Rows.length === 0) {
      const [testRows] = await db.query<CmsRow[]>(
        "SELECT payload FROM cms_sections WHERE section_key = 'testimonials' LIMIT 1",
      );
      let existing: DB["testimonials"] = [];
      try {
        existing = testRows[0]?.payload
          ? (JSON.parse(testRows[0].payload) as DB["testimonials"])
          : [];
      } catch {
        existing = [];
      }
      if (!Array.isArray(existing) || existing.length === 0) {
        await db.query(
          `INSERT INTO cms_sections (section_key, payload, updated_at)
           VALUES ('testimonials', ?, ?)
           ON DUPLICATE KEY UPDATE payload = VALUES(payload), updated_at = VALUES(updated_at)`,
          [JSON.stringify(seed.testimonials), now],
        );
      }
      await db.query(
        "INSERT IGNORE INTO cms_sections (section_key, payload, updated_at) VALUES (?, ?, ?)",
        [MIGRATION_KEY_4, JSON.stringify({ applied: true, at: now }), now],
      );
    }

    const MIGRATION_KEY_5 = "migration_humanize_testimonials_and_case_studies_2026_12_30_v5";
    const [mig5Rows] = await db.query<RowDataPacket[]>(
      "SELECT section_key FROM cms_sections WHERE section_key = ? LIMIT 1",
      [MIGRATION_KEY_5],
    );
    if (mig5Rows.length === 0) {
      const [projRows] = await db.query<CmsRow[]>(
        "SELECT payload FROM cms_sections WHERE section_key = 'projects' LIMIT 1",
      );
      if (projRows[0]?.payload) {
        try {
          const currentProjects = JSON.parse(projRows[0].payload) as DB["projects"];
          const seedMap = new Map(seed.projects.map((sp) => [sp.id, sp]));
          const backfilledProjects = currentProjects.map((p) => {
            const sp = seedMap.get(p.id);
            if (!sp) return p;
            return {
              ...p,
              context: p.context || sp.context,
              goals: p.goals || sp.goals,
              approach: p.approach || sp.approach,
              capabilities: p.capabilities?.length ? p.capabilities : sp.capabilities,
              deliverables: p.deliverables?.length ? p.deliverables : sp.deliverables,
            };
          });
          await db.query(
            "UPDATE cms_sections SET payload = ?, updated_at = ? WHERE section_key = 'projects'",
            [JSON.stringify(backfilledProjects), now],
          );
        } catch {
          // Keep existing projects payload if unparseable
        }
      }

      const [testRows] = await db.query<CmsRow[]>(
        "SELECT payload FROM cms_sections WHERE section_key = 'testimonials' LIMIT 1",
      );
      if (testRows[0]?.payload) {
        try {
          const currentTests = JSON.parse(testRows[0].payload) as DB["testimonials"];
          const seedTestMap = new Map(seed.testimonials.map((t) => [t.id, t]));
          const updatedTests = currentTests.map((t) => {
            const st = seedTestMap.get(t.id);
            return st
              ? {
                  ...t,
                  clientName: st.clientName,
                  role: st.role,
                  company: st.company,
                  quote: st.quote,
                  updatedAt: now,
                }
              : t;
          });
          await db.query(
            "UPDATE cms_sections SET payload = ?, updated_at = ? WHERE section_key = 'testimonials'",
            [JSON.stringify(updatedTests), now],
          );
        } catch {
          // Keep existing testimonials payload if unparseable
        }
      }

      await db.query(
        "INSERT IGNORE INTO cms_sections (section_key, payload, updated_at) VALUES (?, ?, ?)",
        [MIGRATION_KEY_5, JSON.stringify({ applied: true, at: now }), now],
      );
    }

    const MIGRATION_KEY_6 = "migration_verified_founder_names_2026_12_30_v6";
    const [mig6Rows] = await db.query<RowDataPacket[]>(
      "SELECT section_key FROM cms_sections WHERE section_key = ? LIMIT 1",
      [MIGRATION_KEY_6],
    );
    if (mig6Rows.length === 0) {
      const [testRows] = await db.query<CmsRow[]>(
        "SELECT payload FROM cms_sections WHERE section_key = 'testimonials' LIMIT 1",
      );
      if (testRows[0]?.payload) {
        try {
          const currentTests = JSON.parse(testRows[0].payload) as DB["testimonials"];
          const seedTestMap = new Map(seed.testimonials.map((t) => [t.id, t]));
          const updatedTests = currentTests.map((t) => {
            const st = seedTestMap.get(t.id);
            return st
              ? {
                  ...t,
                  clientName: st.clientName,
                  role: st.role,
                  company: st.company,
                  updatedAt: now,
                }
              : t;
          });
          await db.query(
            "UPDATE cms_sections SET payload = ?, updated_at = ? WHERE section_key = 'testimonials'",
            [JSON.stringify(updatedTests), now],
          );
        } catch {
          // Keep existing testimonials payload if unparseable
        }
      }
      await db.query(
        "INSERT IGNORE INTO cms_sections (section_key, payload, updated_at) VALUES (?, ?, ?)",
        [MIGRATION_KEY_6, JSON.stringify({ applied: true, at: now }), now],
      );
    }

    cmsInitialized = true;
  })().catch((err) => {
    cmsInitPromise = null;
    throw err;
  });

  return cmsInitPromise;
}

interface CmsRow extends RowDataPacket {
  section_key: string;
  payload: string;
  updated_at: string;
}

function fallbackCmsData(includeMedia: boolean): CmsData {
  return {
    categories: seed.categories,
    projects: seed.projects,
    videos: seed.videos,
    packages: seed.packages,
    features: seed.features,
    settings: seed.settings,
    media: includeMedia ? seed.media : [],
    testimonials: seed.testimonials,
  };
}

export async function getCmsData(
  includeMedia = false,
): Promise<{ data: CmsData; source: "mysql" | "seed" }> {
  const db = getPool();
  if (!db) {
    return { data: fallbackCmsData(includeMedia), source: "seed" };
  }

  await ensureCmsTables(db);
  const keysToFetch = includeMedia ? CMS_KEYS : CMS_KEYS.filter((k) => k !== "media");
  const placeholders = keysToFetch.map(() => "?").join(",");
  const [rows] = await db.query<CmsRow[]>(
    `SELECT section_key, payload FROM cms_sections WHERE section_key IN (${placeholders})`,
    keysToFetch,
  );

  const out: CmsData = fallbackCmsData(includeMedia);
  for (const row of rows) {
    const key = row.section_key as CmsSectionKey;
    if (!CMS_KEYS.includes(key)) continue;
    try {
      const parsed = JSON.parse(row.payload);
      if (
        key === "projects" &&
        Array.isArray(parsed) &&
        parsed.length > 0 &&
        parsed.every(
          (p: { published?: boolean; featured?: boolean }) => !p?.published && !p?.featured,
        )
      ) {
        const seedMap = new Map(seed.projects.map((sp) => [sp.id, sp]));
        const healed = parsed.map((p: Record<string, unknown>) => {
          const sp = seedMap.get(String(p["id"] ?? ""));
          return sp
            ? { ...p, published: sp.published, featured: sp.featured }
            : { ...p, published: true };
        });
        out.projects = healed as DB["projects"];
        await db.query(
          "UPDATE cms_sections SET payload = ?, updated_at = ? WHERE section_key = 'projects'",
          [JSON.stringify(healed), new Date().toISOString()],
        );
      } else {
        (out as Record<CmsSectionKey, unknown>)[key] = parsed;
      }
    } catch {
      // keep seed fallback for corrupted JSON row
    }
  }
  return { data: out, source: "mysql" };
}

export async function saveCmsSections(
  sections: Partial<CmsData>,
): Promise<{ ok: true; source: "mysql" }> {
  const db = getPool();
  if (!db) {
    throw new Error("Hostinger MySQL DATABASE_URL is not configured on this server.");
  }

  await ensureCmsTables(db);
  const now = new Date().toISOString();

  for (const key of CMS_KEYS) {
    if (sections[key] === undefined) continue;
    await db.query(
      `INSERT INTO cms_sections (section_key, payload, updated_at)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
         payload = VALUES(payload),
         updated_at = VALUES(updated_at)`,
      [key, JSON.stringify(sections[key]), now],
    );
  }

  return { ok: true, source: "mysql" };
}

async function ensureBlogTable(db: Pool): Promise<void> {
  if (blogInitialized) return;
  if (blogInitPromise) return blogInitPromise;

  blogInitPromise = (async () => {
    await db.query(`
      CREATE TABLE IF NOT EXISTS blog_posts (
        id VARCHAR(64) PRIMARY KEY,
        slug VARCHAR(200) NOT NULL UNIQUE,
        title VARCHAR(255) NOT NULL,
        excerpt TEXT NOT NULL,
        content LONGTEXT NOT NULL,
        category VARCHAR(120) NOT NULL DEFAULT 'General',
        tags JSON NOT NULL,
        author VARCHAR(160) NOT NULL DEFAULT 'Scale Flow Studio',
        cover_image LONGTEXT NULL,
        read_time VARCHAR(40) NOT NULL DEFAULT '4 min read',
        seo_title VARCHAR(255) NULL,
        seo_description TEXT NULL,
        featured TINYINT(1) NOT NULL DEFAULT 0,
        published TINYINT(1) NOT NULL DEFAULT 1,
        published_at VARCHAR(32) NOT NULL,
        sort_order INT NOT NULL DEFAULT 0,
        updated_at VARCHAR(40) NOT NULL,
        INDEX idx_blog_published_order (published, sort_order)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    try {
      await db.query("ALTER TABLE blog_posts MODIFY COLUMN cover_image LONGTEXT NULL");
    } catch {
      // Ignore if already LONGTEXT or insufficient DDL privileges
    }

    const [rows] = await db.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM blog_posts");
    const count = Number(rows[0]?.["cnt"] ?? 0);
    if (count === 0 && seed.posts.length > 0) {
      for (const p of seed.posts) {
        await db.query(
          `INSERT IGNORE INTO blog_posts
           (id, slug, title, excerpt, content, category, tags, author, cover_image, read_time, seo_title, seo_description, featured, published, published_at, sort_order, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            p.id,
            p.slug,
            p.title,
            p.excerpt,
            p.content,
            p.category,
            JSON.stringify(p.tags ?? []),
            p.author,
            p.coverImage ?? null,
            p.readTime,
            p.seoTitle ?? null,
            p.seoDescription ?? null,
            p.featured ? 1 : 0,
            p.published ? 1 : 0,
            p.publishedAt,
            p.order,
            p.updatedAt,
          ],
        );
      }
    } else if (seed.posts.length > 0) {
      for (const p of seed.posts) {
        if (!p.coverImage) continue;
        await db.query(
          "UPDATE blog_posts SET cover_image = ? WHERE id = ? AND (cover_image IS NULL OR cover_image = '')",
          [p.coverImage, p.id],
        );
      }
    }
    blogInitialized = true;
  })().catch((err) => {
    blogInitPromise = null;
    throw err;
  });

  return blogInitPromise;
}

interface BlogRow extends RowDataPacket {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string | string[];
  author: string;
  cover_image: string | null;
  read_time: string;
  seo_title: string | null;
  seo_description: string | null;
  featured: number;
  published: number;
  published_at: string;
  sort_order: number;
  updated_at: string;
}

function rowToPost(r: BlogRow): BlogPost {
  let parsedTags: string[] = [];
  if (Array.isArray(r.tags)) {
    parsedTags = r.tags.map(String);
  } else if (typeof r.tags === "string") {
    try {
      const v = JSON.parse(r.tags);
      if (Array.isArray(v)) parsedTags = v.map(String);
    } catch {
      parsedTags = [];
    }
  }
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    content: r.content,
    category: r.category,
    tags: parsedTags,
    author: r.author,
    coverImage: r.cover_image ?? undefined,
    readTime: r.read_time,
    seoTitle: r.seo_title ?? undefined,
    seoDescription: r.seo_description ?? undefined,
    featured: Boolean(r.featured),
    published: Boolean(r.published),
    publishedAt: r.published_at,
    order: Number(r.sort_order),
    updatedAt: r.updated_at,
  };
}

export async function listBlogPosts(
  includeUnpublished: boolean,
): Promise<{ posts: BlogPost[]; source: "mysql" | "seed" }> {
  const db = getPool();
  if (!db) {
    const posts = (seed.posts ?? [])
      .filter((p) => includeUnpublished || p.published)
      .sort((a, b) => a.order - b.order);
    return { posts, source: "seed" };
  }

  await ensureBlogTable(db);
  const where = includeUnpublished ? "" : "WHERE published = 1";
  const [rows] = await db.query<BlogRow[]>(
    `SELECT * FROM blog_posts ${where} ORDER BY sort_order ASC, published_at DESC`,
  );
  return { posts: rows.map(rowToPost), source: "mysql" };
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const db = getPool();
  if (!db) {
    return (seed.posts ?? []).find((p) => p.slug === slug && p.published) ?? null;
  }

  await ensureBlogTable(db);
  const [rows] = await db.query<BlogRow[]>(
    "SELECT * FROM blog_posts WHERE slug = ? AND published = 1 LIMIT 1",
    [slug],
  );
  return rows[0] ? rowToPost(rows[0]) : null;
}

export async function upsertBlogPost(post: BlogPost): Promise<BlogPost> {
  const db = getPool();
  if (!db) {
    throw new Error("Hostinger MySQL DATABASE_URL is not configured on this server.");
  }

  await ensureBlogTable(db);
  const now = new Date().toISOString();
  const next: BlogPost = { ...post, updatedAt: now };

  await db.query(
    `INSERT INTO blog_posts
     (id, slug, title, excerpt, content, category, tags, author, cover_image, read_time, seo_title, seo_description, featured, published, published_at, sort_order, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       slug = VALUES(slug),
       title = VALUES(title),
       excerpt = VALUES(excerpt),
       content = VALUES(content),
       category = VALUES(category),
       tags = VALUES(tags),
       author = VALUES(author),
       cover_image = VALUES(cover_image),
       read_time = VALUES(read_time),
       seo_title = VALUES(seo_title),
       seo_description = VALUES(seo_description),
       featured = VALUES(featured),
       published = VALUES(published),
       published_at = VALUES(published_at),
       sort_order = VALUES(sort_order),
       updated_at = VALUES(updated_at)`,
    [
      next.id,
      next.slug,
      next.title,
      next.excerpt,
      next.content,
      next.category,
      JSON.stringify(next.tags ?? []),
      next.author,
      next.coverImage ?? null,
      next.readTime,
      next.seoTitle ?? null,
      next.seoDescription ?? null,
      next.featured ? 1 : 0,
      next.published ? 1 : 0,
      next.publishedAt,
      next.order,
      next.updatedAt,
    ],
  );

  return next;
}

export async function deleteBlogPost(id: string): Promise<void> {
  const db = getPool();
  if (!db) {
    throw new Error("Hostinger MySQL DATABASE_URL is not configured on this server.");
  }
  await ensureBlogTable(db);
  await db.query("DELETE FROM blog_posts WHERE id = ?", [id]);
}

export async function reorderBlogPosts(id: string, dir: -1 | 1): Promise<BlogPost[]> {
  const db = getPool();
  if (!db) {
    throw new Error("Hostinger MySQL DATABASE_URL is not configured on this server.");
  }
  const { posts } = await listBlogPosts(true);
  const idx = posts.findIndex((p) => p.id === id);
  const target = idx + dir;
  if (idx < 0 || target < 0 || target >= posts.length) return posts;

  const swapped = [...posts];
  const tmp = swapped[idx]!;
  swapped[idx] = swapped[target]!;
  swapped[target] = tmp;

  const reordered = swapped.map((p, i) => ({ ...p, order: i + 1 }));
  for (const p of reordered) {
    await db.query("UPDATE blog_posts SET sort_order = ? WHERE id = ?", [p.order, p.id]);
  }
  return reordered;
}
