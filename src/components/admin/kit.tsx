import { useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Search, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { update, uid } from "@/data/store";
import type { MediaItem } from "@/data/types";
import { cn } from "@/lib/utils";

export const aInput =
  "w-full rounded-xl border border-[#DCD3C4] bg-white px-3.5 py-2.5 text-[15px] text-[#1B1712] placeholder:text-[#B5AA99] transition-colors focus:border-[#A0702F] focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:bg-slate-100 disabled:text-slate-500";

export const aBtn =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1B1712] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black disabled:opacity-40 cursor-pointer whitespace-nowrap";

export const aBtnGhost =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#E2DACD] bg-white px-3.5 py-2 text-sm font-semibold text-[#3B342B] transition-colors hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 cursor-pointer whitespace-nowrap";

export const aBtnDanger =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-600 hover:text-white disabled:opacity-40 cursor-pointer whitespace-nowrap";

export function PageHead({
  title,
  desc,
  action,
}: {
  title: string;
  desc?: string;
  action?: ReactNode;
}) {
  return (
    <div className="sticky top-[57px] z-10 -mx-4 -mt-4 lg:top-0 mb-6 flex flex-col gap-3 border-b border-[#ECE6DC] bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:-mt-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:-mx-8 lg:-mt-8 lg:px-8">
      <div className="min-w-0">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#1B1712]">
          {title}
        </h1>
        {desc && <p className="mt-0.5 max-w-2xl text-sm leading-relaxed text-[#7A7064]">{desc}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2 shrink-0">{action}</div>}
    </div>
  );
}

export function ACard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-[#ECE6DC] bg-white p-5 sm:p-6", className)}>
      {children}
    </div>
  );
}

export function AField({
  label,
  children,
  className,
  hint,
}: {
  label: string;
  children: ReactNode;
  className?: string;
  hint?: string;
}) {
  return (
    <label className={cn("block min-w-0", className)}>
      <span className="mb-1.5 block text-sm font-semibold text-[#1B1712]">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  showText,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  showText?: { on: string; off: string };
}) {
  return (
    <span className="inline-flex shrink-0 items-center gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors",
          checked ? "bg-emerald-600" : "bg-slate-300",
        )}
      >
        <span
          className={cn(
            "absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
            checked ? "translate-x-5" : "translate-x-0",
          )}
        />
      </button>
      {showText && (
        <span
          className={cn(
            "text-xs font-semibold whitespace-nowrap",
            checked ? "text-emerald-700" : "text-slate-500",
          )}
        >
          {checked ? showText.on : showText.off}
        </span>
      )}
    </span>
  );
}

export function StatusPill({
  tone,
  children,
}: {
  tone: "live" | "draft" | "gold" | "warn";
  children: ReactNode;
}) {
  const styles = {
    live: "border-emerald-200 bg-emerald-50 text-emerald-700",
    draft: "border-slate-200 bg-slate-100 text-slate-600",
    gold: "border-amber-200 bg-amber-50 text-amber-800",
    warn: "border-rose-200 bg-rose-50 text-rose-700",
  }[tone];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        styles,
      )}
    >
      {children}
    </span>
  );
}

export function SearchBar({
  value,
  onChange,
  placeholder = "Search…",
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(aInput, "pl-9 pr-8")}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

export function SegmentedTabs<T extends string>({
  value,
  onChange,
  items,
}: {
  value: T;
  onChange: (v: T) => void;
  items: { id: T; label: string; count?: number | undefined }[];
}) {
  return (
    <div className="inline-flex max-w-full flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
      {items.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-all whitespace-nowrap",
              active ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900",
            )}
          >
            {item.label}
            {item.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] leading-none",
                  active ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-700",
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function OrderButtons({
  onMove,
  first,
  last,
}: {
  onMove: (d: -1 | 1) => void;
  first: boolean;
  last: boolean;
}) {
  return (
    <span className="inline-flex shrink-0 gap-1">
      <button
        type="button"
        disabled={first}
        onClick={() => onMove(-1)}
        className="cursor-pointer rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-slate-400 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-30"
        aria-label="Move up"
        title="Move up"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        disabled={last}
        onClick={() => onMove(1)}
        className="cursor-pointer rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-slate-400 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-30"
        aria-label="Move down"
        title="Move down"
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
    </span>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display text-xl font-semibold text-slate-900">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className={aBtnGhost}>
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

const MAX_VIDEO = 200 * 1024 * 1024;
const MAX_DIMENSION = 2200;

function readRawDataUrl(file: File, onProgress: (p: number) => void): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    r.onerror = () => rej(new Error("Could not read file."));
    r.onload = () => res(String(r.result));
    r.readAsDataURL(file);
  });
}

async function readImageDataUrl(file: File, onProgress: (p: number) => void): Promise<string> {
  const isRaster = ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(
    file.type.toLowerCase(),
  );
  // Keep smaller images untouched; optimize large uploads so MySQL & browser storage never hit limits.
  if (!isRaster || file.size <= 1024 * 1024 || typeof document === "undefined") {
    return readRawDataUrl(file, onProgress);
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    onProgress(35);
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const el = new Image();
      el.onload = () => res(el);
      el.onerror = () => rej(new Error("Could not decode image."));
      el.src = objectUrl;
    });
    const scale = Math.min(
      1,
      MAX_DIMENSION / Math.max(img.naturalWidth || 1, img.naturalHeight || 1),
    );
    const w = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    const h = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return await readRawDataUrl(file, onProgress);
    ctx.drawImage(img, 0, 0, w, h);
    onProgress(80);
    const outType = file.type === "image/png" ? "image/webp" : "image/jpeg";
    const compressed = canvas.toDataURL(outType, 0.88);
    if (compressed && compressed.startsWith("data:image/")) {
      return compressed;
    }
    return await readRawDataUrl(file, onProgress);
  } catch {
    return readRawDataUrl(file, onProgress);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function readUpload(file: File, onProgress: (p: number) => void): Promise<MediaItem> {
  const isVideo = file.type.startsWith("video/");
  const isImage = file.type.startsWith("image/");
  if (!isVideo && !isImage) {
    throw new Error("Only images and MP4/WebM videos are supported.");
  }
  if (isVideo && !["video/mp4", "video/webm"].includes(file.type)) {
    throw new Error("Please use MP4 or WebM video.");
  }
  if (isVideo && file.size > MAX_VIDEO) {
    throw new Error("Videos must be under 200 MB.");
  }
  const base = { id: uid(), name: file.name, size: file.size, createdAt: new Date().toISOString() };
  if (isVideo) {
    onProgress(100);
    return {
      ...base,
      type: "video",
      url: URL.createObjectURL(file),
      persisted: false,
    };
  }
  const dataUrl = await readImageDataUrl(file, onProgress);
  onProgress(100);
  return { ...base, type: "image", url: dataUrl, persisted: true };
}

export function addMedia(item: MediaItem) {
  const ok = update((d) => ({ ...d, media: [item, ...d.media] }));
  if (!ok) toast.error("Could not save media item.");
}

export function UploadButton({
  accept,
  multiple,
  onDone,
  label = "Upload",
  variant = "ghost",
}: {
  accept: string;
  multiple?: boolean;
  onDone: (items: MediaItem[]) => void;
  label?: string;
  variant?: "primary" | "ghost";
}) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const handle = async (files: FileList | null) => {
    if (!files?.length) return;
    const out: MediaItem[] = [];
    for (const f of Array.from(files)) {
      try {
        setProgress(0);
        const item = await readUpload(f, setProgress);
        addMedia(item);
        out.push(item);
      } catch (e) {
        toast.error(`${f.name}: ${(e as Error).message}`);
      }
    }
    setProgress(null);
    if (input.current) input.current.value = "";
    if (out.length) onDone(out);
  };
  return (
    <span className="inline-flex items-center gap-3">
      <button
        type="button"
        onClick={() => input.current?.click()}
        className={variant === "primary" ? aBtn : aBtnGhost}
      >
        <Upload className="h-4 w-4" /> {label}
      </button>
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => handle(e.target.files)}
      />
      {progress !== null && (
        <span className="flex items-center gap-2 text-xs text-slate-600">
          <span className="h-1.5 w-24 overflow-hidden rounded bg-slate-200">
            <span
              className="block h-full bg-amber-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </span>
          {progress}%
        </span>
      )}
    </span>
  );
}

export const fmtSize = (n: number) =>
  n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;

export const fmtInr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
