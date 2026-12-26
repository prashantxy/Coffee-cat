import "server-only";
import { HttpError } from "./http";
import { createAdminClient } from "./supabase/admin";
import { getUser } from "./supabase/server";

/** Throws unless the logged-in user has role = 'admin' in profiles. */
export async function requireAdmin() {
  const user = await getUser();
  if (!user) throw new HttpError(401, "Please log in.");
  const { data, error } = await createAdminClient().from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (error) throw error;
  if (data?.role !== "admin") throw new HttpError(403, "Not allowed.");
}
