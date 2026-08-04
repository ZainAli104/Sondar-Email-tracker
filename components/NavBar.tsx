/*
 * Server wrapper around the client <Nav>. Resolves the verified session user
 * here so Nav itself stays a pure client component with no data fetching.
 */

import Nav from "@/components/Nav";
import { getAuthedUser } from "@/lib/supabase/server";
import { getGithubStats } from "@/lib/github";

export default async function NavBar() {
  const [user, { stars }] = await Promise.all([
    getAuthedUser(),
    getGithubStats(),
  ]);
  return <Nav userEmail={user?.email ?? null} stars={stars} />;
}
