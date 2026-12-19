import { revalidateTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL, supabaseConfigured } from "../../lib/supabase";
import { PROJECTS_TAG } from "../../lib/projects-db";

// Called by /admin after a project changes, so the public page shows it at once.
// Only a signed-in admin may trigger it: the token is checked against is_admin().
export async function POST(request: Request) {
  if (!supabaseConfigured) {
    return Response.json({ error: "Supabase is not configured" }, { status: 503 });
  }
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return Response.json({ error: "Not signed in" }, { status: 401 });

  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error || isAdmin !== true) {
    return Response.json({ error: "Not allowed" }, { status: 403 });
  }

  revalidateTag(PROJECTS_TAG, { expire: 0 });
  return Response.json({ revalidated: true });
}
