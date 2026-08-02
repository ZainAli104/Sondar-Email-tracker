"use server";

/*
 * Poll endpoint for the live activity feed.
 *
 * The feed is the one dashboard surface that has to move on its own, so the
 * client re-asks for the list on an interval. Everything still runs through
 * lib/queries.ts, which means the same RLS-scoped, session-bound read path as
 * the rest of the dashboard — the client never talks to Supabase directly.
 */

import { listFeed } from "@/lib/queries";
import type { FeedSeed } from "@/lib/data";

export async function fetchFeed(): Promise<FeedSeed[]> {
  return listFeed();
}
