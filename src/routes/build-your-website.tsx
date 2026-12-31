import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * The old estimate calculator was retired. Old links (ads, bookmarks, search results)
 * now go straight to the pricing section on the homepage.
 */
export const Route = createFileRoute("/build-your-website")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "pricing", statusCode: 301 });
  },
});
