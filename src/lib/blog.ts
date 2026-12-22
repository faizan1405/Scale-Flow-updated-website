import { createServerFn } from "@tanstack/react-start";
import type { BlogPost } from "@/data/types";

async function requireAdminSession() {
  const [{ getCookie }, auth] = await Promise.all([
    import("@tanstack/react-start/server"),
    import("./admin-auth.server"),
  ]);
  const config = auth.getAdminAuthConfig();
  const token = getCookie(auth.ADMIN_SESSION_COOKIE);
  const status = auth.verifySessionToken(token, config);
  if (!status.authenticated) {
    throw new Error("Admin authentication required.");
  }
  return status;
}

export const getPublishedPostsFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ posts: BlogPost[]; source: "mysql" | "seed" }> => {
    const { listBlogPosts } = await import("./db.server");
    return listBlogPosts(false);
  },
);

export const getPostBySlugFn = createServerFn({ method: "GET" })
  .validator((slug: string) => {
    if (typeof slug !== "string" || !slug.trim()) {
      throw new Error("Slug is required.");
    }
    return slug.trim();
  })
  .handler(async ({ data }): Promise<{ post: BlogPost | null; related: BlogPost[] }> => {
    const { getBlogPostBySlug, listBlogPosts } = await import("./db.server");
    const [post, all] = await Promise.all([getBlogPostBySlug(data), listBlogPosts(false)]);
    const related = all.posts.filter((p) => p.slug !== data).slice(0, 2);
    return { post, related };
  });

export const getAdminPostsFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ posts: BlogPost[]; source: "mysql" | "seed" }> => {
    await requireAdminSession();
    const { listBlogPosts } = await import("./db.server");
    return listBlogPosts(true);
  },
);

export const saveAdminPostFn = createServerFn({ method: "POST" })
  .validator((post: BlogPost) => {
    if (!post || !post.id || !post.title?.trim() || !post.slug?.trim()) {
      throw new Error("Valid blog post payload is required.");
    }
    return post;
  })
  .handler(async ({ data }): Promise<BlogPost> => {
    await requireAdminSession();
    const { upsertBlogPost } = await import("./db.server");
    return upsertBlogPost(data);
  });

export const deleteAdminPostFn = createServerFn({ method: "POST" })
  .validator((id: string) => {
    if (typeof id !== "string" || !id.trim()) {
      throw new Error("Post ID is required.");
    }
    return id.trim();
  })
  .handler(async ({ data }): Promise<{ ok: true }> => {
    await requireAdminSession();
    const { deleteBlogPost } = await import("./db.server");
    await deleteBlogPost(data);
    return { ok: true };
  });

export const reorderAdminPostsFn = createServerFn({ method: "POST" })
  .validator((input: { id: string; dir: -1 | 1 }) => {
    if (!input || typeof input.id !== "string" || (input.dir !== -1 && input.dir !== 1)) {
      throw new Error("Invalid reorder payload.");
    }
    return input;
  })
  .handler(async ({ data }): Promise<BlogPost[]> => {
    await requireAdminSession();
    const { reorderBlogPosts } = await import("./db.server");
    return reorderBlogPosts(data.id, data.dir);
  });
