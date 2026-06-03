import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { feedItemToListItem } from "./types";
import type { ChallengeListItem } from "@/lib/taikai/types";
import type { HackathonFeedItem } from "./types";
import { getLatestIngestionMeta } from "./ingest";

export async function loadHackathonsFromDb(): Promise<{
  items: ChallengeListItem[];
  lastIngestAt: Date | null;
  itemCount: number;
}> {
  const db = getDb();
  const rows = await db.select().from(schema.hackathons);
  const meta = await getLatestIngestionMeta();

  const items = rows
    .map((r) => feedItemToListItem(r.payload as HackathonFeedItem))
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    items,
    lastIngestAt: meta?.finishedAt ?? null,
    itemCount: meta?.itemCount ?? items.length,
  };
}

export async function loadHackathonByIdFromDb(
  compositeId: string,
): Promise<HackathonFeedItem | null> {
  const db = getDb();
  const [row] = await db
    .select()
    .from(schema.hackathons)
    .where(eq(schema.hackathons.id, compositeId))
    .limit(1);

  if (!row) return null;
  return row.payload as HackathonFeedItem;
}
