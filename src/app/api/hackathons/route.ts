import { NextResponse } from "next/server";
import { getLatestIngestionMeta } from "@/lib/hackathons/ingest";
import { loadHackathonsFromDb } from "@/lib/hackathons/store";
import { toUserMessage } from "@/lib/userMessages";

export async function GET() {
  try {
    const { items, lastIngestAt } = await loadHackathonsFromDb();
    const meta = await getLatestIngestionMeta();
    return NextResponse.json({
      success: true,
      data: items,
      meta: {
        lastIngestAt: lastIngestAt?.toISOString() ?? null,
        sources: meta?.sources ?? {},
        itemCount: items.length,
      },
    });
  } catch (err) {
    console.error("[te-kae] GET /api/hackathons", err);
    return NextResponse.json(
      { success: false, error: toUserMessage(err) },
      { status: 502 },
    );
  }
}
