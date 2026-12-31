import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useMemo, type ReactNode } from "react";

import { Nav, Logo } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { WhatsAppFab } from "@/components/site/WhatsApp";
import { Chatbot } from "@/components/site/Chatbot";
import { PreviewBridge, inAdminPreview } from "@/components/site/PreviewBridge";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AGENCY_SCHEMA, WEBSITE_SCHEMA } from "../lib/seo-schema";
import { getPublicCmsFn } from "../lib/cms";
import { hydrateFromServer } from "../data/store";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <Logo className="mb-8" />
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <Logo className="mb-6" />
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient?: unknown }>()({
  loader: async () => {
    try {
      return await getPublicCmsFn();
    } catch {
      return null;
    }
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      {
        name: "googlebot",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { name: "geo.region", content: "IN-DL" },
      { name: "geo.placename", content: "New Delhi, Connaught Place" },
      { name: "geo.position", content: "28.6315;77.2167" },
      { name: "ICBM", content: "28.6315, 77.2167" },
      { title: "Scale Flow | Web Design & Development Company India — Startups & Businesses" },
      {
        name: "description",
        content:
          "Scale Flow is a leading web design and development studio in India. We craft high-performance websites, 3D interactive experiences, and e-commerce stores for ambitious startups and businesses. Transparent pricing in INR.",
      },
      {
        name: "keywords",
        content:
          "web design company india, website development for startups, custom react website design, modern web design agency india, luxury website design india, website developers delhi, scaleflow",
      },
      { name: "author", content: "Scale Flow" },
      { name: "google-site-verification", content: "1xESmrV5u3xT4KBgyEEffXOCgglp7u_0AXbgdFCtbgg" },
      { name: "theme-color", content: "#0E0E0E" },
      { property: "og:site_name", content: "Scale Flow" },
      { property: "og:locale", content: "en_IN" },
      { property: "og:type", content: "website" },
      {
        property: "og:image",
        content: "https://www.joinscaleflow.in/brand/scaleflow-social-card.png",
      },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: "Scale Flow — Premium Web Design & Development Studio India",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@scaleflow" },
      {
        name: "twitter:image",
        content: "https://www.joinscaleflow.in/brand/scaleflow-social-card.png",
      },
    ],
    links: [
      ...(typeof document !== "undefined" && document.getElementById("sf-inline-css")
        ? []
        : [
            {
              rel: "stylesheet",
              href: appCss,
            },
          ]),
      { rel: "icon", href: "/favicon.ico?v=3", sizes: "any" },
      { rel: "icon", href: "/favicon-32x32.png?v=3", type: "image/png", sizes: "32x32" },
      { rel: "icon", href: "/favicon-16x16.png?v=3", type: "image/png", sizes: "16x16" },
      { rel: "icon", href: "/favicon.png?v=3", type: "image/png", sizes: "512x512" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=3", sizes: "180x180" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className="bg-background">
      <head>
        <HeadContent />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-Y76LVEKDKG" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'G-Y76LVEKDKG', { send_page_view: false });`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(AGENCY_SCHEMA) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_SCHEMA) }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const cmsPayload = Route.useLoaderData();
  const pathname = useRouterState({ select: (st) => st.location.pathname });
  const isAdmin = pathname.startsWith("/admin");

  useMemo(() => {
    if (cmsPayload?.source === "mysql" && cmsPayload.data) {
      hydrateFromServer(cmsPayload.data, "mysql");
    }
  }, [cmsPayload]);

  useEffect(() => {
    if (isAdmin || typeof window === "undefined" || inAdminPreview()) return;
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
    if (typeof gtag === "function") {
      gtag("event", "page_view", {
        page_path: pathname + window.location.search,
        page_title: document.title,
        page_location: window.location.href,
      });
    }
  }, [pathname, isAdmin]);

  return (
    <>
      {!isAdmin && (
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded focus:bg-ivory focus:px-4 focus:py-2 focus:text-midnight"
        >
          Skip to content
        </a>
      )}
      {!isAdmin && <Nav />}
      {!isAdmin && <PreviewBridge />}
      <Outlet />
      {!isAdmin && <Footer />}
      {!isAdmin && <WhatsAppFab />}
      {!isAdmin && <Chatbot />}
    </>
  );
}
