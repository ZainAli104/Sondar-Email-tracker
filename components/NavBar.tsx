/*
 * Server wrapper around the client <Nav>. Resolves the verified session user
 * here so Nav itself stays a pure client component with no data fetching.
 */

import Nav from "@/components/Nav";
import { getAuthedUser } from "@/lib/supabase/server";

export default async function NavBar() {
  const user = await getAuthedUser();
  return <Nav userEmail={user?.email ?? null} />;
}
