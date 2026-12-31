import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * The old estimate calculator was retired. Old links (ads, bookmarks, search results)
 * now go straight to the pricing page.
 */
export const Route = createFileRoute("/build-your-website")({
  beforeLoad: () => {
    throw redirect({ to: "/pricing", statusCode: 301 });
  },
});
