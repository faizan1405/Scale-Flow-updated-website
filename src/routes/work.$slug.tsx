import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * Individual case study pages were retired in favour of opening live project
 * websites directly from the portfolio. Old shared links redirect cleanly to /work.
 */
export const Route = createFileRoute("/work/$slug")({
  beforeLoad: () => {
    throw redirect({ to: "/work", statusCode: 301 });
  },
});
