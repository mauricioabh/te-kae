import { filterFeedItems } from "./filters";
import { fetchHackClubFeed } from "./providers/hackclub";
import { fetchLablabFeed } from "./providers/lablab";
import { fetchMlhFeed } from "./providers/mlh";
import { fetchTaikaiFeed } from "./providers/taikai";
import type { AggregatedHackathons, HackathonFeedItem, HackathonSource } from "./types";

const SOURCE_ORDER: HackathonSource[] = ["taikai", "hackclub", "mlh", "lablab"];

async function runProvider(
  source: HackathonSource,
  fn: () => Promise<HackathonFeedItem[]>,
): Promise<{ items: HackathonFeedItem[]; error?: string }> {
  try {
    const items = await fn();
    return { items };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[te-kae] provider ${source} failed:`, err);
    return { items: [], error: message };
  }
}

function dedupeItems(items: HackathonFeedItem[]): HackathonFeedItem[] {
  const byKey = new Map<string, HackathonFeedItem>();

  for (const item of items) {
    const urlKey = item.externalUrl.replace(/\/$/, "").toLowerCase();
    const nameKey = item.name.toLowerCase().trim();
    const key = urlKey.length > 10 ? urlKey : `${nameKey}:${item.startsAt ?? ""}`;

    if (!byKey.has(key)) {
      byKey.set(key, item);
    }
  }

  return [...byKey.values()];
}

function sortItems(items: HackathonFeedItem[]): HackathonFeedItem[] {
  return [...items].sort((a, b) => {
    const aStart = a.startsAt ? Date.parse(a.startsAt) : Number.POSITIVE_INFINITY;
    const bStart = b.startsAt ? Date.parse(b.startsAt) : Number.POSITIVE_INFINITY;
    if (aStart !== bStart) return aStart - bStart;
    return a.name.localeCompare(b.name);
  });
}

export async function aggregateHackathons(): Promise<AggregatedHackathons> {
  const scraperKey = process.env.SCRAPER_API_KEY;

  const results = await Promise.all([
    runProvider("taikai", fetchTaikaiFeed),
    runProvider("hackclub", fetchHackClubFeed),
    scraperKey
      ? runProvider("mlh", fetchMlhFeed)
      : Promise.resolve({
          items: [] as HackathonFeedItem[],
          error: "SCRAPER_API_KEY not configured",
        }),
    scraperKey
      ? runProvider("lablab", fetchLablabFeed)
      : Promise.resolve({
          items: [] as HackathonFeedItem[],
          error: "SCRAPER_API_KEY not configured",
        }),
  ]);

  const all: HackathonFeedItem[] = [];
  const sources: AggregatedHackathons["meta"]["sources"] = {};

  SOURCE_ORDER.forEach((source, i) => {
    const r = results[i];
    sources[source] = {
      ok: !r.error,
      count: r.items.length,
      error: r.error,
    };
    all.push(...r.items);
  });

  const filtered = filterFeedItems(dedupeItems(all), {
    onlineOnly: true,
    activeOnly: true,
  });

  return {
    items: sortItems(filtered),
    meta: {
      fetchedAt: new Date().toISOString(),
      sources,
    },
  };
}
