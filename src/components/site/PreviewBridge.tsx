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
  | { type: "sf-preview-data"; data: Partial<DB> }
  | { type: "sf-preview-scroll"; selector: string; label?: string };

let marked: HTMLElement | null = null;

/** Outlines the section being edited and shows a small "Editing: …" pill. */
function mark(el: HTMLElement | null, label?: string) {
  if (marked && marked !== el) {
    marked.style.outline = "";
    marked.style.outlineOffset = "";
  }
  marked = el;
  let pill = document.getElementById("sf-edit-pill");
  if (!el || !label) {
    pill?.remove();
    return;
  }
  el.style.outline = "3px dashed #C8963E";
  el.style.outlineOffset = "-6px";
  if (!pill) {
    pill = document.createElement("div");
    pill.id = "sf-edit-pill";
    pill.setAttribute("aria-hidden", "true");
    Object.assign(pill.style, {
      position: "fixed",
      left: "50%",
      bottom: "18px",
      transform: "translateX(-50%)",
      zIndex: "2147483000",
      background: "#1B1712",
      color: "#F5E6C8",
      font: `600 ${window.innerWidth > 700 ? 24 : 15}px/1.2 system-ui, sans-serif`,
      padding: window.innerWidth > 700 ? "16px 28px" : "10px 16px",
      borderRadius: "999px",
      boxShadow: "0 8px 30px rgba(0,0,0,.35)",
      pointerEvents: "none",
      whiteSpace: "nowrap",
    });
    document.body.appendChild(pill);
  }
  pill.textContent = `✏️ You are editing: ${label}`;
}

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
        const el = document.querySelector<HTMLElement>(e.data.selector);
        mark(el, e.data.label);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 110;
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
