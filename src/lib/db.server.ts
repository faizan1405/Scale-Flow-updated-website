import mysql, { type Pool, type RowDataPacket } from "mysql2/promise";
import { seed } from "@/data/seed";
import type { BlogPost } from "@/data/types";

let pool: Pool | null = null;
let poolUrl: string | null = null;
let initialized = false;
let initPromise: Promise<void> | null = null;

function getDatabaseUrl(): string | null {
  const raw = process.env.DATABASE_URL;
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
    initialized = false;
    initPromise = null;
  }
  return pool;
}

async function ensureBlogTable(db: Pool): Promise<void> {
  if (initialized) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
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
        cover_image VARCHAR(500) NULL,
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

    const [rows] = await db.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM blog_posts");
    const count = Number(rows[0]?.cnt ?? 0);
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
    }
    initialized = true;
  })().catch((err) => {
    initPromise = null;
    throw err;
  });

  return initPromise;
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
