import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Film, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { byOrder, moveItem, uid, update, useDB } from "@/data/store";
import type { MediaItem, Video } from "@/data/types";
import {
  aBtn,
  aBtnGhost,
  AField,
  aInput,
  ConfirmDialog,
  fmtSize,
  OrderButtons,
  PageHead,
  SearchBar,
  SegmentedTabs,
  StatusPill,
  Toggle,
  UploadButton,
} from "@/components/admin/kit";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/media")({ component: Media });

type MediaTab = "videos" | "files";
type VideoFilter = "all" | "live" | "hidden" | "featured";

function Media() {
  const db = useDB();
  const [tab, setTab] = useState<MediaTab>("videos");
  const [filter, setFilter] = useState<VideoFilter>("all");
  const [search, setSearch] = useState("");
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [preview, setPreview] = useState<MediaItem | null>(null);
  const [deleteVideo, setDeleteVideo] = useState<Video | null>(null);
  const [deleteMedia, setDeleteMedia] = useState<MediaItem | null>(null);

  const inUse = (url: string) =>
    db.projects.some(
      (p) =>
        p.coverImage === url ||
        p.screenshots.includes(url) ||
        p.mobileScreenshots.includes(url) ||
        p.videoUrl === url,
    ) ||
    db.videos.some((v) => v.src === url || v.thumbnail === url) ||
    db.settings.showreelUrl === url;

  const videos = useMemo(() => [...db.videos].sort(byOrder), [db.videos]);

  const filteredVideos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return videos.filter((v) => {
      if (filter === "live" && !v.published) return false;
      if (filter === "hidden" && v.published) return false;
      if (filter === "featured" && !v.featured) return false;
      if (!q) return true;
      return v.title.toLowerCase().includes(q) || v.description.toLowerCase().includes(q);
    });
  }, [videos, filter, search]);

  const patchVideo = (id: string, patch: Partial<Video>) =>
    update((d) => ({
      ...d,
      videos: d.videos.map((v) =>
        v.id === id ? { ...v, ...patch, sample: false, updatedAt: new Date().toISOString() } : v,
      ),
    }));

  const createBlankVideo = (): Video => ({
    id: uid(),
    title: "",
    description: "",
    featured: false,
    published: true,
    order: db.videos.length + 1,
    sample: false,
    updatedAt: new Date().toISOString(),
  });

  const canReorder = filter === "all" && search.trim() === "";

  return (
    <>
      <PageHead
        title="Videos & Files"
        desc="Manage your video gallery and uploaded images or clips."
        action={
          tab === "videos" ? (
            <button className={aBtn} onClick={() => setEditingVideo(createBlankVideo())}>
              <Plus className="h-4 w-4" /> Add video
            </button>
          ) : (
            <UploadButton
              accept="image/*,video/mp4,video/webm"
              multiple
              variant="primary"
              label="Upload files"
              onDone={(m) => toast.success(`${m.length} file(s) uploaded`)}
            />
          )
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedTabs
          value={tab}
          onChange={setTab}
          items={[
            { id: "videos", label: "Video gallery", count: db.videos.length },
            { id: "files", label: "Uploaded files", count: db.media.length },
          ]}
        />
        {tab === "videos" && (
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search videos…"
            className="w-full sm:w-64"
          />
        )}
      </div>

      {tab === "videos" ? (
        <>
          <div className="mb-4 flex flex-wrap gap-1.5">
            {(
              [
                ["all", "All", videos.length],
                ["live", "Live", videos.filter((v) => v.published).length],
                ["hidden", "Hidden", videos.filter((v) => !v.published).length],
                ["featured", "Featured", videos.filter((v) => v.featured).length],
              ] as const
            ).map(([id, label, count]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={cn(
                  "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  filter === id
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900",
                )}
              >
                {label} ({count})
              </button>
            ))}
          </div>

          {filteredVideos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <p className="text-base font-semibold text-slate-900">No matching videos</p>
              <p className="mt-1 text-sm text-slate-500">Add a new video or adjust your filter.</p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {filteredVideos.map((v, i) => {
                const projectName = db.projects.find((p) => p.id === v.projectId)?.title;
                const catName = db.categories.find((c) => c.id === v.categoryId)?.name;
                return (
                  <li
                    key={v.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-slate-300 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3.5 md:min-w-[260px]">
                      {canReorder && (
                        <OrderButtons
                          first={i === 0}
                          last={i === filteredVideos.length - 1}
                          onMove={(dir) =>
                            update((d) => ({ ...d, videos: moveItem(d.videos, v.id, dir) }))
                          }
                        />
                      )}

                      <div className="flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                        {v.thumbnail ? (
                          <img
                            src={v.thumbnail}
                            alt={v.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Film
                            className={cn("h-5 w-5", v.src ? "text-amber-700" : "text-slate-400")}
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                            {v.title || "Untitled video"}
                          </p>
                          {v.src ? (
                            <StatusPill tone="live">Video ready</StatusPill>
                          ) : (
                            <StatusPill tone="draft">No video file</StatusPill>
                          )}
                          {v.featured && <StatusPill tone="gold">Featured</StatusPill>}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {[projectName, catName].filter(Boolean).join(" · ") ||
                            "Not linked to a project"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 md:shrink-0">
                      <Toggle
                        label={`Publish ${v.title}`}
                        checked={v.published}
                        onChange={(x) => {
                          patchVideo(v.id, { published: x });
                          toast.success(x ? `“${v.title}” is now live` : `“${v.title}” hidden`);
                        }}
                        showText={{ on: "Live", off: "Hidden" }}
                      />

                      <button
                        type="button"
                        onClick={() => patchVideo(v.id, { featured: !v.featured })}
                        aria-pressed={v.featured}
                        title={v.featured ? "Featured" : "Mark as featured"}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium",
                          v.featured
                            ? "border-amber-300 bg-amber-50 text-amber-800"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900",
                        )}
                      >
                        <Star className={cn("h-3.5 w-3.5", v.featured && "fill-current")} />
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingVideo(v)}
                        className={aBtnGhost}
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteVideo(v)}
                        className="cursor-pointer rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                        aria-label={`Delete ${v.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      ) : db.media.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">No uploaded files yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Upload images (up to 1.5 MB) or MP4/WebM videos using the button above.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {db.media.map((m) => (
            <li
              key={m.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
            >
              <button
                type="button"
                onClick={() => setPreview(m)}
                className="block aspect-video w-full cursor-pointer bg-slate-100"
                aria-label={`Preview ${m.name}`}
              >
                {m.type === "image" ? (
                  <img src={m.url} alt={m.name} className="h-full w-full object-cover" />
                ) : (
                  <Film className="mx-auto h-7 w-7 text-amber-700" />
                )}
              </button>
              <div className="flex items-center justify-between gap-2 p-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900">{m.name}</p>
                  <p className="text-[11px] text-slate-500">{fmtSize(m.size)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (inUse(m.url)) {
                      toast.error(
                        "This file is used by a project or video. Remove it there first.",
                      );
                      return;
                    }
                    setDeleteMedia(m);
                  }}
                  className="cursor-pointer rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                  aria-label={`Delete ${m.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editingVideo && <VideoEditor initial={editingVideo} onClose={() => setEditingVideo(null)} />}

      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={preview.name}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-6"
          onClick={() => setPreview(null)}
        >
          <div className="max-h-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            {preview.type === "image" ? (
              <img src={preview.url} alt={preview.name} className="max-h-[80vh] rounded-xl" />
            ) : (
              <video src={preview.url} controls className="max-h-[80vh] rounded-xl" />
            )}
            <div className="mt-4 flex justify-end">
              <button type="button" onClick={() => setPreview(null)} className={aBtn}>
                Close preview
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteVideo)}
        title={`Delete “${deleteVideo?.title || "this video"}”?`}
        message="This removes the video from your website gallery."
        confirmLabel="Delete video"
        onConfirm={() => {
          if (!deleteVideo) return;
          update((d) => ({
            ...d,
            videos: d.videos.filter((x) => x.id !== deleteVideo.id),
          }));
          toast.success("Video deleted");
          setDeleteVideo(null);
        }}
        onCancel={() => setDeleteVideo(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteMedia)}
        title={`Delete “${deleteMedia?.name}”?`}
        message="This permanently removes the uploaded file from your media library."
        confirmLabel="Delete file"
        onConfirm={() => {
          if (!deleteMedia) return;
          update((d) => ({
            ...d,
            media: d.media.filter((x) => x.id !== deleteMedia.id),
          }));
          toast.success("File deleted");
          setDeleteMedia(null);
        }}
        onCancel={() => setDeleteMedia(null)}
      />
    </>
  );
}

function VideoEditor({ initial, onClose }: { initial: Video; onClose: () => void }) {
  const db = useDB();
  const [v, setV] = useState<Video>(initial);
  const isNew = !db.videos.some((x) => x.id === v.id);

  const save = () => {
    if (!v.title.trim()) {
      toast.error("Please enter a video title");
      return;
    }
    const next: Video = { ...v, sample: false, updatedAt: new Date().toISOString() };
    update((d) => ({
      ...d,
      videos: isNew ? [...d.videos, next] : d.videos.map((x) => (x.id === v.id ? next : x)),
    }));
    toast.success("Video saved");
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? "Add video" : "Edit video"}
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white text-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            {isNew ? "Add video" : v.title || "Edit video"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <AField label="Video title *">
            <input
              className={aInput}
              placeholder="e.g. Velvet Roasters Walkthrough"
              value={v.title}
              onChange={(e) => setV({ ...v, title: e.target.value })}
            />
          </AField>

          <AField label="Short description">
            <textarea
              rows={3}
              className={aInput}
              placeholder="What does this walkthrough show?"
              value={v.description}
              onChange={(e) => setV({ ...v, description: e.target.value })}
            />
          </AField>

          <div className="grid gap-4 sm:grid-cols-2">
            <AField label="Link to project">
              <select
                className={aInput}
                value={v.projectId ?? ""}
                onChange={(e) => setV({ ...v, projectId: e.target.value || undefined })}
              >
                <option value="">None</option>
                {db.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </AField>
            <AField label="Category">
              <select
                className={aInput}
                value={v.categoryId ?? ""}
                onChange={(e) => setV({ ...v, categoryId: e.target.value || undefined })}
              >
                <option value="">None</option>
                {db.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </AField>
          </div>

          <AField label="Video file (MP4 / WebM)">
            <div className="flex flex-wrap items-center gap-3">
              <UploadButton
                accept="video/mp4,video/webm"
                label={v.src ? "Replace video" : "Upload video"}
                onDone={(ms) => ms[0] && setV({ ...v, src: ms[0].url })}
              />
              {v.src && (
                <span className="text-xs font-semibold text-emerald-700">Video attached</span>
              )}
            </div>
          </AField>

          <AField label="Cover thumbnail (optional)">
            <div className="flex flex-wrap items-center gap-3">
              {v.thumbnail && (
                <img
                  src={v.thumbnail}
                  alt=""
                  className="h-16 w-24 rounded-lg border border-slate-200 object-cover"
                />
              )}
              <UploadButton
                accept="image/*"
                label={v.thumbnail ? "Replace thumbnail" : "Upload thumbnail"}
                onDone={(ms) => ms[0] && setV({ ...v, thumbnail: ms[0].url })}
              />
            </div>
          </AField>

          <div className="flex flex-wrap gap-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label className="flex items-center gap-3 text-sm text-slate-700">
              <Toggle
                label="Published"
                checked={v.published}
                onChange={(x) => setV({ ...v, published: x })}
              />
              Show on website
            </label>
            <label className="flex items-center gap-3 text-sm text-slate-700">
              <Toggle
                label="Featured"
                checked={v.featured}
                onChange={(x) => setV({ ...v, featured: x })}
              />
              Featured video
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button type="button" onClick={onClose} className={aBtnGhost}>
            Cancel
          </button>
          <button type="button" onClick={save} className={aBtn}>
            Save video
          </button>
        </div>
      </div>
    </div>
  );
}
