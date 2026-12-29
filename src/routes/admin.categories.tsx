import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { byOrder, moveItem, uid, update, useDB } from "@/data/store";
import { inCategory } from "@/data/portfolio-utils";
import type { Category } from "@/data/types";
import {
  aBtn,
  ACard,
  aInput,
  ConfirmDialog,
  OrderButtons,
  PageHead,
  slugify,
  StatusPill,
  Toggle,
} from "@/components/admin/kit";

export const Route = createFileRoute("/admin/categories")({ component: Categories });

function Categories() {
  const db = useDB();
  const [name, setName] = useState("");
  const [toDelete, setToDelete] = useState<{ cat: Category; count: number } | null>(null);
  const cats = [...db.categories].sort(byOrder);

  const set = (id: string, patch: Partial<Category>) =>
    update((d) => ({
      ...d,
      categories: d.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));

  const add = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error("Enter a category name first");
      return;
    }
    const slug = slugify(trimmed);
    if (db.categories.some((c) => c.slug === slug)) {
      toast.error("A category with that name already exists");
      return;
    }
    update((d) => ({
      ...d,
      categories: [
        ...d.categories,
        {
          id: uid(),
          name: trimmed,
          slug,
          enabled: true,
          order: d.categories.length + 1,
        },
      ],
    }));
    setName("");
    toast.success(`Added “${trimmed}”`);
  };

  return (
    <>
      <PageHead
        title="Categories"
        desc="Organize your portfolio and videos into filter tabs. Hide any category without deleting it."
      />

      <ACard className="mb-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <input
            className={aInput + " flex-1 sm:max-w-sm"}
            placeholder="New category name (e.g. Healthcare, SaaS)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label="New category name"
          />
          <button type="submit" className={aBtn}>
            <Plus className="h-4 w-4" /> Add category
          </button>
        </form>
      </ACard>

      <ul className="space-y-2.5">
        {cats.map((c, i) => {
          const count = db.projects.filter((p) => inCategory(p, c.id)).length;
          return (
            <li
              key={c.id}
              className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3 sm:min-w-[220px]">
                <OrderButtons
                  first={i === 0}
                  last={i === cats.length - 1}
                  onMove={(dir) =>
                    update((d) => ({ ...d, categories: moveItem(d.categories, c.id, dir) }))
                  }
                />

                <input
                  className={aInput + " min-w-0 flex-1 font-medium sm:max-w-xs"}
                  value={c.name}
                  onChange={(e) =>
                    set(c.id, {
                      name: e.target.value,
                      slug:
                        c.slug === "live" || c.id === "c-descriptive"
                          ? c.slug
                          : slugify(e.target.value) || c.slug,
                    })
                  }
                  aria-label="Category name"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
                <StatusPill tone="draft">
                  {count} {count === 1 ? "project" : "projects"}
                </StatusPill>

                <Toggle
                  label={`Show ${c.name} on website`}
                  checked={c.enabled}
                  onChange={(v) => {
                    set(c.id, { enabled: v });
                    toast.success(v ? `“${c.name}” shown in filters` : `“${c.name}” hidden`);
                  }}
                  showText={{ on: "Shown", off: "Hidden" }}
                />

                <button
                  type="button"
                  disabled={count > 0}
                  title={
                    count > 0 ? "Move its projects to another category first" : "Delete category"
                  }
                  onClick={() => setToDelete({ cat: c, count })}
                  className="cursor-pointer rounded-lg p-2 text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label={`Delete ${c.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete “${toDelete?.cat.name}”?`}
        message="This removes the empty category from your website filters."
        confirmLabel="Delete category"
        onConfirm={() => {
          if (!toDelete) return;
          update((d) => ({
            ...d,
            categories: d.categories.filter((x) => x.id !== toDelete.cat.id),
          }));
          toast.success(`Deleted “${toDelete.cat.name}”`);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
