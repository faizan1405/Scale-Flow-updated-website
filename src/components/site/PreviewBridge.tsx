import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { setPreviewState } from "@/data/store";
import type { DB } from "@/data/types";

const FLAG = "sf-admin-preview";

/** True when this page is running inside the admin's live-preview frame. */
export function inAdminPreview(): boolean {
  if (typeof window === "undefined" || window.self === window.top) return false;
  try {
    if (new URLSearchParams(window.location.search).has("sfpreview")) {
      sessionStorage.setItem(FLAG, "1");
      return true;
    }
    return sessionStorage.getItem(FLAG) === "1";
  } catch {
    return false;
  }
}

type Msg =
  { type: "sf-preview-data"; data: Partial<DB> } | { type: "sf-preview-scroll"; selector: string };

/**
 * Receives the unsaved draft from the admin editor (same origin only) and shows it.
 * Tells the admin when it is ready, including after moving to another page in the frame.
 */
export function PreviewBridge() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!inAdminPreview()) return;
    const onMsg = (e: MessageEvent<Msg>) => {
      if (e.origin !== window.location.origin || !e.data || typeof e.data !== "object") return;
      if (e.data.type === "sf-preview-data") setPreviewState(e.data.data);
      if (e.data.type === "sf-preview-scroll") {
        const el = document.querySelector(e.data.selector);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 90;
          window.scrollTo({ top, behavior: "smooth" });
        }
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  useEffect(() => {
    if (!inAdminPreview()) return;
    window.parent.postMessage({ type: "sf-preview-ready", path: pathname }, window.location.origin);
  }, [pathname]);

  return null;
}
