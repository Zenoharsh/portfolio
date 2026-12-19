import { getSupabase } from "../lib/supabase";

/** Ask the server to rebuild the public page's project list. Errors are non-fatal. */
export async function refreshSite() {
  const supabase = getSupabase();
  const token = (await supabase?.auth.getSession())?.data.session?.access_token;
  if (!token) return false;
  try {
    const res = await fetch("/api/revalidate", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.ok;
  } catch {
    return false;
  }
}
