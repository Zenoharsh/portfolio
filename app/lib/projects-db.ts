import "server-only";
import type { Project } from "../data/content";
import { SUPABASE_KEY, SUPABASE_URL, supabaseConfigured, type ProjectRow } from "./supabase";

export const PROJECTS_TAG = "projects";

const PLACEHOLDER = "/premium_abstract_3_1788374801672.jpg";

export function rowToProject(row: ProjectRow): Project {
  return {
    id: row.slug,
    title: row.title,
    description: row.description,
    image: row.images[0] ?? PLACEHOLDER,
    gallery: row.images.length > 1 ? row.images : undefined,
    tags: row.tags,
    filterIds: row.filter_ids,
    href: row.href || row.live_url || row.github_url || "#",
    githubUrl: row.github_url || undefined,
    liveUrl: row.live_url || undefined,
  };
}

/** Published projects added from /admin. Empty when Supabase isn't set up or fails. */
export async function fetchDbProjects(): Promise<Project[]> {
  if (!supabaseConfigured) return [];
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/projects?select=*&published=eq.true&order=sort_order.asc,created_at.desc`,
      {
        headers: { apikey: SUPABASE_KEY, Accept: "application/json" },
        next: { tags: [PROJECTS_TAG], revalidate: 3600 },
      },
    );
    if (!res.ok) return [];
    const rows = (await res.json()) as ProjectRow[];
    return rows.map(rowToProject);
  } catch {
    return [];
  }
}

/** Admin projects first; one with the same slug as a built-in project replaces it. */
export function mergeProjects(builtIn: Project[], fromDb: Project[]): Project[] {
  const ids = new Set(fromDb.map((p) => p.id));
  return [...fromDb, ...builtIn.filter((p) => !ids.has(p.id))];
}
