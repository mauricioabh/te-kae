import { computeHackathonDateLabel } from "../dateLabel";
import { decodeHtmlEntities, fetchViaScraperApi } from "../scraperapi";
import { makeFeedId, type HackathonFeedItem, type HackathonFormat } from "../types";

const LABLAB_LIST_URL =
  process.env.LABLAB_HACKATHONS_URL ?? "https://lablab.ai/ai-hackathons";

const LABLAB_BASE = "https://lablab.ai";

/** lablab API values with remote participation (excludes ONSITE-only). */
const LABLAB_REMOTE_EVENT_TYPES = new Set(["ONLINE", "HYBRID"]);

type LablabEventRow = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  active?: boolean;
  eventType?: string;
  startAt?: string | null;
  endAt?: string | null;
  imageLink?: string | null;
  thumbnailLink?: string | null;
  toBeAnnounced?: boolean;
  _count?: { participants?: number };
};

export async function fetchLablabFeed(): Promise<HackathonFeedItem[]> {
  const html = await fetchViaScraperApi(LABLAB_LIST_URL, { render: false });
  const decoded = decodeHtmlEntities(html);
  const rows = extractLablabEvents(decoded);
  const now = Date.now();

  return rows
    .filter((row) => isLablabOnlineActive(row, now))
    .map((row) => toFeedItem(row));
}

function extractLablabEvents(html: string): LablabEventRow[] {
  const start = html.indexOf('[{\\"id\\":');
  if (start < 0) return [];

  let depth = 0;
  let end = start;
  for (let i = start; i < html.length; i++) {
    const ch = html[i];
    if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }

  try {
    const json = html
      .slice(start, end)
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, "\\");
    const parsed = JSON.parse(json) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isLablabEventRow);
  } catch {
    return [];
  }
}

function isLablabEventRow(value: unknown): value is LablabEventRow {
  if (!value || typeof value !== "object") return false;
  const row = value as LablabEventRow;
  return (
    typeof row.id === "string" &&
    typeof row.name === "string" &&
    typeof row.slug === "string" &&
    row.slug.length >= 3
  );
}

function isLablabOnlineActive(row: LablabEventRow, now: number): boolean {
  if (!row.eventType || !LABLAB_REMOTE_EVENT_TYPES.has(row.eventType)) return false;
  if (row.active !== true) return false;

  if (row.endAt) {
    const end = Date.parse(row.endAt);
    if (Number.isFinite(end) && end < now) return false;
  }

  return true;
}

function toFeedItem(row: LablabEventRow): HackathonFeedItem {
  const thumb = row.thumbnailLink ?? row.imageLink ?? null;
  const image = thumb ? { url: thumb } : null;
  const participants = row._count?.participants ?? 0;
  const prize = parsePrizeUsd(row.description ?? "");

  return {
    id: makeFeedId("lablab", row.slug),
    source: "lablab",
    sourceId: row.slug,
    name: row.name,
    slug: row.slug,
    shortDescription: firstLine(
      row.description ??
        (row.eventType === "HYBRID"
          ? "Hybrid AI hackathon with online participation on lablab.ai"
          : "Online AI hackathon on lablab.ai"),
    ),
    isClosed: false,
    format: lablabEventTypeToFormat(row.eventType),
    externalUrl: `${LABLAB_BASE}/ai-hackathons/${row.slug}`,
    startsAt: row.startAt ?? null,
    endsAt: row.endAt ?? null,
    coverImageFile: image,
    cardImageFile: image,
    logoImageFile: null,
    organization: {
      name: "lablab.ai",
      slug: "lablab",
      coverImageFile: null,
    },
    participantsCount: participants,
    projectsCount: 0,
    prize,
    prizeCurrency: { name: prize > 0 ? "USD" : "" },
    tags: [{ title: "AI" }],
    currentStep: null,
    dateLabel: computeHackathonDateLabel({
      startsAt: row.startAt ?? null,
      endsAt: row.endAt ?? null,
      toBeAnnounced: row.toBeAnnounced === true,
      hintText: row.description ?? row.name,
    }),
  };
}

function lablabEventTypeToFormat(eventType: string | undefined): HackathonFormat {
  if (eventType === "HYBRID") return "hybrid";
  return "online";
}

function firstLine(text: string): string {
  const line = text.split("\n").find((l) => l.trim().length > 0)?.trim();
  return line ? line.slice(0, 280) : "Online AI hackathon on lablab.ai";
}

function parsePrizeUsd(description: string): number {
  const m = description.match(/\$\s*([0-9][0-9,]*)/);
  if (!m) return 0;
  return Number.parseInt(m[1].replace(/,/g, ""), 10) || 0;
}
