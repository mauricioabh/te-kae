import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { aggregateHackathons } from "./aggregate";
import type { AggregatedHackathons } from "./types";

export interface IngestResult {
  runId: string;
  itemCount: number;
  meta: AggregatedHackathons["meta"];
}

export async function runHackathonIngestion(): Promise<IngestResult> {
  const db = getDb();
  const startedAt = new Date();

  const [run] = await db
    .insert(schema.ingestionRuns)
    .values({ status: "running", startedAt })
    .returning({ id: schema.ingestionRuns.id });

  if (!run) {
    throw new Error("Failed to create ingestion run");
  }

  try {
    const aggregated = await aggregateHackathons();

    await db.delete(schema.hackathons);

    if (aggregated.items.length > 0) {
      await db.insert(schema.hackathons).values(
        aggregated.items.map((item) => ({
          id: item.id,
          ingestionRunId: run.id,
          source: item.source,
          sourceId: item.sourceId,
          name: item.name,
          payload: item,
        })),
      );
    }

    const finishedAt = new Date();
    await db
      .update(schema.ingestionRuns)
      .set({
        status: "success",
        finishedAt,
        itemCount: aggregated.items.length,
        sourcesMeta: aggregated.meta.sources,
      })
      .where(eq(schema.ingestionRuns.id, run.id));

    return {
      runId: run.id,
      itemCount: aggregated.items.length,
      meta: { ...aggregated.meta, fetchedAt: finishedAt.toISOString() },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await db
      .update(schema.ingestionRuns)
      .set({
        status: "failed",
        finishedAt: new Date(),
        errorMessage: message,
      })
      .where(eq(schema.ingestionRuns.id, run.id));
    throw err;
  }
}

export async function getLatestIngestionMeta(): Promise<{
  finishedAt: Date | null;
  itemCount: number;
  status: string | null;
  sources: AggregatedHackathons["meta"]["sources"];
} | null> {
  const db = getDb();
  const [latest] = await db
    .select()
    .from(schema.ingestionRuns)
    .where(eq(schema.ingestionRuns.status, "success"))
    .orderBy(desc(schema.ingestionRuns.finishedAt))
    .limit(1);

  if (!latest?.finishedAt) return null;

  return {
    finishedAt: latest.finishedAt,
    itemCount: latest.itemCount,
    status: latest.status,
    sources: latest.sourcesMeta ?? {},
  };
}
