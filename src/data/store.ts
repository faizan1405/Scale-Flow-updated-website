import { useSyncExternalStore } from "react";
import { seed } from "./seed";
import type { DB } from "./types";
import { acceptTheirs, mergeConflicts, mergeDB, type Conflict } from "./merge";
import { saveAdminCmsFn, type CmsPayload } from "@/lib/cms";

const KEY = "scaleflow-content";
const BACKUP_INDEX = "scaleflow-backups";
const LEGACY_KEYS = ["scaleflow-demo-v1", "scaleflow-demo-v2", "scaleflow-demo-v3"] as const;

interface Envelope {
  format: 1;
  base: DB;
  data: DB;
  conflicts: Conflict[];
  recovered: string[];
  migratedAt: string;
}

export interface BackupEntry {
  key: string;
  at: string;
  size: number;
  sources: string[];
}

export interface ContentMeta {
  conflicts: Conflict[];
  recovered: string[];
  backups: BackupEntry[];
  storageWarning: string | null;
}

export type DbSource = "mysql" | "seed";
export type SyncState = "idle" | "saving" | "saved" | "error";

let state: DB = seed;
let meta: ContentMeta = { conflicts: [], recovered: [], backups: [], storageWarning: null };
let envelope: Envelope | null = null;
let loaded = false;
let dbSource: DbSource = "seed";
let syncState: SyncState = "idle";
let syncError: string | null = null;

const listeners = new Set<() => void>();
const syncListeners = new Set<() => void>();
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function notifyAll() {
  listeners.forEach((l) => l());
}
function notifySync() {
  syncListeners.forEach((l) => l());
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function readBackups(): BackupEntry[] {
  try {
    return JSON.parse(read(BACKUP_INDEX) ?? "[]") as BackupEntry[];
  } catch {
    return [];
  }
}

function backup(reason: string): boolean {
  const raw: Record<string, string> = {};
  for (const k of [...LEGACY_KEYS, KEY]) {
    const v = read(k);
    if (v !== null) raw[k] = v;
  }
  const sources = Object.keys(raw);
  if (!sources.length) return true;
  const payload = JSON.stringify({ reason, at: new Date().toISOString(), raw });
  const list = readBackups();
  const last = list[list.length - 1];
  if (last && read(last.key)?.includes(JSON.stringify(raw))) return true;
  const at = new Date().toISOString();
  const key = `scaleflow-backup:${at}`;
  try {
    window.localStorage.setItem(key, payload);
    window.localStorage.setItem(
      BACKUP_INDEX,
      JSON.stringify([...list, { key, at, size: payload.length, sources }]),
    );
    return true;
  } catch {
    return false;
  }
}

function persist(): boolean {
  if (!envelope || typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(envelope));
    return true;
  } catch {
    return false;
  }
}

function syncMeta() {
  meta = {
    ...meta,
    conflicts: envelope?.conflicts ?? [],
    recovered: envelope?.recovered ?? [],
    backups: readBackups(),
  };
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  if (dbSource === "mysql") {
    return;
  }
  try {
    const raw = read(KEY);
    if (raw) {
      const env = JSON.parse(raw) as Envelope;
      envelope = env;
      if (!same(env.base, seed)) {
        const ok = backup("before merging updated default content");
        const { db, conflicts } = mergeDB(env.base, env.data, seed, "Site update");
        envelope = {
          ...env,
          base: seed,
          data: db,
          conflicts: mergeConflicts(env.conflicts, conflicts),
          migratedAt: new Date().toISOString(),
        };
        if (ok) persist();
      }
    } else {
      envelope = {
        format: 1,
        base: seed,
        data: seed,
        conflicts: [],
        recovered: [],
        migratedAt: new Date().toISOString(),
      };
    }
    state = {
      ...envelope.data,
      testimonials: envelope.data.testimonials ?? [],
      site: withSiteDefaults(envelope.data.site),
    };
  } catch {
    envelope = null;
    state = seed;
  }
  syncMeta();
}

/** Older saved copies have no website content yet — fill any missing part from defaults. */
function withSiteDefaults(site: DB["site"] | undefined): DB["site"] {
  if (!site) return seed.site;
  return {
    ...seed.site,
    ...site,
    hero: { ...seed.site.hero, ...site.hero },
    contact: { ...seed.site.contact, ...site.contact },
    sections: { ...seed.site.sections, ...site.sections },
    pricingPage: { ...seed.site.pricingPage, ...site.pricingPage },
    workPage: { ...seed.site.workPage, ...site.workPage },
    contactPage: { ...seed.site.contactPage, ...site.contactPage },
    about: { ...seed.site.about, ...site.about },
    footer: { ...seed.site.footer, ...site.footer },
  };
}

/** Hydrate client/SSR store directly from Hostinger MySQL response. */
/* ---------- Admin live preview (inside the admin's preview iframe only) ---------- */
let previewLocked = false;
/** True once this tab is showing an unsaved admin draft. Nothing here is ever saved. */
export const isPreviewing = () => previewLocked;
/**
 * Show a draft from the admin editor. Memory only: never written to browser storage or MySQL,
 * and later server data is ignored so the draft stays on screen while the owner types.
 */
export function setPreviewState(patch: Partial<DB>) {
  previewLocked = true;
  loaded = true;
  state = {
    ...state,
    ...patch,
    site: withSiteDefaults(patch.site ?? state.site),
  };
  notifyAll();
}

export function hydrateFromServer(payload: CmsPayload, source: DbSource) {
  if (previewLocked) return;
  dbSource = source;
  if (source === "mysql") {
    loaded = true;
    state = {
      ...payload,
      testimonials: payload.testimonials ?? [],
      site: withSiteDefaults(payload.site),
      posts: state.posts ?? seed.posts,
    };
    envelope = {
      format: 1,
      base: seed,
      data: state,
      conflicts: [],
      recovered: [],
      migratedAt: new Date().toISOString(),
    };
    notifyAll();
    notifySync();
  }
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
const getSnapshot = () => {
  load();
  return state;
};
const getServerSnapshot = () => state;
const emptyMeta: ContentMeta = { conflicts: [], recovered: [], backups: [], storageWarning: null };
const getMeta = () => {
  load();
  return meta;
};

const SYNC_KEYS: (keyof CmsPayload)[] = [
  "categories",
  "projects",
  "videos",
  "packages",
  "features",
  "settings",
  "media",
  "testimonials",
  "site",
];

let pendingSave: Promise<boolean> | null = null;

/**
 * Updates in-memory state immediately and persists to Hostinger MySQL when connected.
 * Falls back to localStorage only when MySQL is not configured.
 */
export function update(fn: (d: DB) => DB): boolean {
  if (previewLocked) return false; // preview tabs never save
  const prev = getSnapshot();
  const next = fn(prev);
  state = next;
  envelope = {
    ...(envelope ?? {
      format: 1,
      base: seed,
      conflicts: [],
      recovered: [],
      migratedAt: new Date().toISOString(),
    }),
    data: state,
  };
  const ok = persist();
  notifyAll();

  if (typeof window !== "undefined" && dbSource === "mysql") {
    const changed: Partial<CmsPayload> = {};
    for (const key of SYNC_KEYS) {
      if (!same(prev[key], next[key])) {
        (changed as Record<keyof CmsPayload, unknown>)[key] = next[key];
      }
    }
    if (Object.keys(changed).length > 0) {
      syncState = "saving";
      syncError = null;
      notifySync();
      const prevSave = pendingSave ?? Promise.resolve(true);
      pendingSave = prevSave
        .catch(() => false)
        .then(() => saveAdminCmsFn({ data: changed }))
        .then(() => {
          syncState = "saved";
          syncError = null;
          notifySync();
          return true;
        })
        .catch((err) => {
          syncState = "error";
          syncError = err instanceof Error ? err.message : "Could not save to Hostinger MySQL";
          notifySync();
          return false;
        });
    }
  }

  return ok || dbSource === "mysql";
}

export function resolveConflict(key: string, choice: "mine" | "theirs") {
  load();
  if (!envelope) return;
  const c = envelope.conflicts.find((x) => x.key === key);
  if (!c) return;
  const data = choice === "theirs" ? acceptTheirs(envelope.data, c) : envelope.data;
  envelope = { ...envelope, data, conflicts: envelope.conflicts.filter((x) => x.key !== key) };
  state = data;
  persist();
  syncMeta();
  notifyAll();
}

export function readBackup(key: string): string | null {
  return read(key);
}

export function resetDemo() {
  load();
  backup("before reset to defaults");
  envelope = {
    format: 1,
    base: seed,
    data: seed,
    conflicts: [],
    recovered: envelope?.recovered ?? [],
    migratedAt: new Date().toISOString(),
  };
  state = seed;
  persist();
  syncMeta();
  notifyAll();
}

export function useDB(): DB {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useContentMeta(): ContentMeta {
  return useSyncExternalStore(subscribe, getMeta, () => emptyMeta);
}

let cachedStatus: { source: DbSource; syncState: SyncState; syncError: string | null } = {
  source: dbSource,
  syncState,
  syncError,
};
function getSyncSnapshot() {
  if (
    cachedStatus.source !== dbSource ||
    cachedStatus.syncState !== syncState ||
    cachedStatus.syncError !== syncError
  ) {
    cachedStatus = { source: dbSource, syncState, syncError };
  }
  return cachedStatus;
}

export function useDbSyncStatus() {
  return useSyncExternalStore(
    (l) => {
      syncListeners.add(l);
      return () => {
        syncListeners.delete(l);
      };
    },
    getSyncSnapshot,
    getSyncSnapshot,
  );
}

export const uid = () => Math.random().toString(36).slice(2, 10);
export const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;

export function moveItem<T extends { id: string; order: number }>(
  list: T[],
  id: string,
  dir: -1 | 1,
): T[] {
  const sorted = [...list].sort(byOrder);
  const i = sorted.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= sorted.length) return list;
  const tmp = sorted[i]!;
  sorted[i] = sorted[j]!;
  sorted[j] = tmp;
  return sorted.map((x, k) => ({ ...x, order: k + 1 }));
}
