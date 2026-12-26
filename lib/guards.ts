import "server-only";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "./admin";
import { getUser } from "./supabase/server";

/** For pages: the logged-in user, or a trip to the login page and back. */
export async function requireUser(returnTo: string) {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return user;
}

/** For admin pages. Other customers see a 404, so the page does not reveal itself. */
export async function requireAdminPage(returnTo: string) {
  const user = await requireUser(returnTo);
  if (!(await isAdmin(user.id))) notFound();
}
