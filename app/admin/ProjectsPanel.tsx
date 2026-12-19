"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { getSupabase, type ProjectRow } from "../lib/supabase";
import { Button } from "./ui";
import ProjectEditor from "./ProjectEditor";
import { refreshSite } from "./refresh";

export default function ProjectsPanel() {
  const supabase = getSupabase()!;
  const [rows, setRows] = useState<ProjectRow[] | null>(null);
  const [editing, setEditing] = useState<ProjectRow | "new" | null>(null);
  const [error, setError] = useState("");

  const fetchRows = useCallback(
    () =>
      supabase
        .from("projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
    [supabase],
  );

  const apply = useCallback(
    ({ data, error }: { data: unknown; error: { message: string } | null }) => {
      if (error) return setError(error.message);
      setError("");
      setRows(data as ProjectRow[]);
    },
    [],
  );

  const load = useCallback(async () => apply(await fetchRows()), [apply, fetchRows]);

  useEffect(() => {
    fetchRows().then(apply);
  }, [fetchRows, apply]);

  const togglePublished = async (row: ProjectRow) => {
    const { error } = await supabase
      .from("projects")
      .update({ published: !row.published })
      .eq("id", row.id);
    if (error) return setError(error.message);
    await load();
    refreshSite();
  };

  const remove = async (row: ProjectRow) => {
    if (!confirm(`Delete "${row.title}"? Its screenshots are deleted too.`)) return;
    const { error } = await supabase.from("projects").delete().eq("id", row.id);
    if (error) return setError(error.message);
    // Best effort: remove the files from storage as well
    const paths = row.images.map((u) => u.split("/project-images/")[1]).filter(Boolean);
    if (paths.length) await supabase.storage.from("project-images").remove(paths);
    await load();
    refreshSite();
  };

  if (editing) {
    return (
      <ProjectEditor
        initial={editing === "new" ? null : editing}
        nextOrder={(rows?.length ?? 0) * 10}
        onClose={async (saved) => {
          setEditing(null);
          if (saved) {
            await load();
            refreshSite();
          }
        }}
      />
    );
  }

  return (
    <section aria-label="Projects">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-ink/60">
          Projects added here show first on the site. Give one the same slug as a built-in project to
          replace it.
        </p>
        <Button onClick={() => setEditing("new")}>
          <Plus size={15} /> New project
        </Button>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-[13px] text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {rows === null ? (
        <p className="mt-8 text-[14px] text-ink/60">Loading…</p>
      ) : rows.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-ink/15 p-10 text-center">
          <p className="text-[14px] text-ink/70">No projects added yet.</p>
          <p className="mt-1 text-[13px] text-ink/55">
            The site shows its built-in projects until you add one.
          </p>
          <Button className="mt-5" onClick={() => setEditing("new")}>
            <Plus size={15} /> Add your first project
          </Button>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-ink/10 rounded-xl border border-ink/10 bg-surface">
          {rows.map((row) => (
            <li key={row.id} className="flex items-center gap-4 px-4 py-3">
              <div className="h-12 w-20 shrink-0 overflow-hidden rounded-md border border-ink/10 bg-ink/5">
                {row.images[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={row.images[0]} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium text-ink">{row.title}</p>
                <p className="truncate text-[12px] text-ink/55">
                  /{row.slug} · {row.images.length} screenshot{row.images.length === 1 ? "" : "s"} · order{" "}
                  {row.sort_order}
                  {!row.published && " · hidden"}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  variant="ghost"
                  aria-label={row.published ? `Hide ${row.title}` : `Publish ${row.title}`}
                  title={row.published ? "Hide from site" : "Show on site"}
                  onClick={() => togglePublished(row)}
                >
                  {row.published ? <Eye size={15} /> : <EyeOff size={15} />}
                </Button>
                <Button variant="ghost" aria-label={`Edit ${row.title}`} onClick={() => setEditing(row)}>
                  <Pencil size={15} />
                </Button>
                <Button variant="ghost" aria-label={`Delete ${row.title}`} onClick={() => remove(row)}>
                  <Trash2 size={15} />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
