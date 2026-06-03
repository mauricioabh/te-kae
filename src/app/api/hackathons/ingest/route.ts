import { NextResponse } from "next/server";
import { runHackathonIngestion } from "@/lib/hackathons/ingest";
import { toUserMessage } from "@/lib/userMessages";

export const maxDuration = 120;

export async function POST() {
  try {
    const result = await runHackathonIngestion();
    return NextResponse.json({
      success: true,
      data: {
        itemCount: result.itemCount,
        ingestedAt: result.meta.fetchedAt,
        sources: result.meta.sources,
      },
    });
  } catch (err) {
    console.error("[te-kae] POST /api/hackathons/ingest", err);
    return NextResponse.json(
      { success: false, error: toUserMessage(err) },
      { status: 502 },
    );
  }
}
