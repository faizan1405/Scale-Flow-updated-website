import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ExternalLink, EyeOff, Monitor, RotateCw, Smartphone } from "lucide-react";
import type { DB } from "@/data/types";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Live preview for the admin: a frame showing the real website with the
 * owner's unsaved draft. Pages tell the layout what to show via usePreview().
 * ------------------------------------------------------------------------- */

type Target = { path: string; selector?: string | undefined; label?: string | undefined };

type PreviewApi = {
  /** Unsaved changes to show on top of saved content (null = none). */
  setDraft: (draft: Partial<DB> | null) => void;
  /** Point the preview at a page and, optionally, a section on it. */
  show: (target: Target) => void;
};

const PreviewCtx = createContext<PreviewApi>({ setDraft: () => {}, show: () => {} });
export const usePreview = () => useContext(PreviewCtx);

export function PreviewProvider({
  children,
  render,
}: {
  children: ReactNode;
  render: (state: { draft: Partial<DB> | null; target: Target | null; seq: number }) => ReactNode;
}) {
  const [draft, setDraftState] = useState<Partial<DB> | null>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const [seq, setSeq] = useState(0);
  const setDraft = useCallback((d: Partial<DB> | null) => setDraftState(d), []);
  const show = useCallback((t: Target) => {
    setTarget(t);
    setSeq((n) => n + 1);
  }, []);
  const api = useMemo(() => ({ setDraft, show }), [setDraft, show]);
  return (
    <PreviewCtx.Provider value={api}>
      {children}
      {render({ draft, target, seq })}
    </PreviewCtx.Provider>
  );
}

const DEVICES = {
  phone: { w: 390, label: "Phone", icon: Smartphone },
  computer: { w: 1280, label: "Computer", icon: Monitor },
} as const;
type Device = keyof typeof DEVICES;

export function PreviewPane({
  path,
  data,
  selector,
  label,
  seq,
  className,
  onHide,
}: {
  path: string;
  data: Partial<DB>;
  selector?: string | undefined;
  label?: string | undefined;
  seq: number;
  className?: string;
  onHide?: () => void;
}) {
  const [device, setDevice] = useState<Device>("computer");
  const [reloadKey, setReloadKey] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 800, h: 600 });
  const latest = useRef(data);
  latest.current = data;

  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => {
      if (e) setSize({ w: e.contentRect.width, h: e.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const post = useCallback(() => {
    frame.current?.contentWindow?.postMessage(
      { type: "sf-preview-data", data: latest.current },
      window.location.origin,
    );
  }, []);

  // Send the draft whenever it changes (lightly debounced while typing)…
  useEffect(() => {
    const t = window.setTimeout(post, 120);
    return () => window.clearTimeout(t);
  }, [data, post]);

  // …and whenever the frame (re)loads a page.
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.source !== frame.current?.contentWindow) return;
      if (e.data?.type === "sf-preview-ready") {
        post();
        if (selector) window.setTimeout(() => scroll(selector), 600);
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post, selector, label]);

  const scroll = (sel: string) =>
    frame.current?.contentWindow?.postMessage(
      { type: "sf-preview-scroll", selector: sel, label },
      window.location.origin,
    );

  // Jump to the section being edited.
  useEffect(() => {
    if (selector) scroll(selector);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seq]);

  const vw = DEVICES[device].w;
  const pad = device === "phone" ? 48 : 24;
  const scale = Math.min(1, (size.w - pad) / vw);
  const frameH = device === "phone" ? Math.min(844, (size.h - 32) / scale) : (size.h - 24) / scale;
  const src = `${path}${path.includes("?") ? "&" : "?"}sfpreview=1`;

  return (
    <section
      aria-label="Live preview"
      className={cn("flex min-w-0 flex-col bg-[#EEE7DB]", className)}
    >
      <div className="flex items-center justify-between gap-3 px-5 py-3">
        <p className="text-sm font-medium text-[#5B5348]">
          Live preview <span className="text-[#9A8F80]">· updates as you type</span>
        </p>
        <div className="flex items-center gap-1.5">
          <div className="flex rounded-xl bg-white/70 p-1">
            {(Object.keys(DEVICES) as Device[]).map((d) => {
              const D = DEVICES[d];
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDevice(d)}
                  aria-pressed={device === d}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors",
                    device === d
                      ? "bg-white text-[#1B1712] shadow-sm"
                      : "text-[#7A7064] hover:text-[#1B1712]",
                  )}
                >
                  <D.icon className="h-4 w-4" /> {D.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            title="Reload preview"
            aria-label="Reload preview"
            className="rounded-lg p-2 text-[#7A7064] hover:bg-white/70 hover:text-[#1B1712]"
          >
            <RotateCw className="h-4 w-4" />
          </button>
          <a
            href={path}
            target="_blank"
            rel="noopener noreferrer"
            title="Open the live page"
            aria-label="Open the live page in a new tab"
            className="rounded-lg p-2 text-[#7A7064] hover:bg-white/70 hover:text-[#1B1712]"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
          {onHide && (
            <button
              type="button"
              onClick={onHide}
              title="Hide preview"
              aria-label="Hide preview"
              className="rounded-lg p-2 text-[#7A7064] hover:bg-white/70 hover:text-[#1B1712]"
            >
              <EyeOff className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      <div ref={box} className="relative min-h-0 flex-1 overflow-hidden px-3 pb-3">
        <div
          className={cn(
            "absolute left-1/2 top-0 origin-top overflow-hidden bg-white shadow-[0_30px_60px_-30px_rgba(40,30,15,0.45)]",
            device === "phone"
              ? "rounded-[2.4rem] border-[10px] border-[#1B1712]"
              : "rounded-2xl border-[6px] border-[#1B1712]",
          )}
          style={{
            width: vw + (device === "phone" ? 20 : 12),
            height: frameH,
            transform: `translateX(-50%) scale(${scale})`,
          }}
        >
          <iframe
            key={`${src}-${reloadKey}`}
            ref={frame}
            src={src}
            title="Website preview"
            className="h-full w-full border-0"
            onLoad={post}
          />
        </div>
      </div>
    </section>
  );
}
