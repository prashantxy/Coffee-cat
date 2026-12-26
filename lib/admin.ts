import "server-only";
import { HttpError } from "./http";
import { createAdminClient } from "./supabase/admin";
import { getUser } from "./supabase/server";

/** Whether the user has role = 'admin' in profiles. */
export async function isAdmin(userId: string) {
  const { data, error } = await createAdminClient().from("profiles").select("role").eq("id", userId).maybeSingle();
  if (error) throw error;
  return data?.role === "admin";
}

/** For API routes: throws unless the logged-in user is an admin. */
export async function requireAdmin() {
  const user = await getUser();
  if (!user) throw new HttpError(401, "Please log in.");
  if (!(await isAdmin(user.id))) throw new HttpError(403, "Not allowed.");
}
