import { computeHackathonDateLabel } from "../dateLabel";
import { decodeHtmlEntities, fetchViaScraperApi } from "../scraperapi";
import { makeFeedId, type HackathonFeedItem } from "../types";

const MLH_EVENTS_URL =
  process.env.MLH_EVENTS_URL ?? "https://www.mlh.com/seasons/2026/events";

const EVENT_RE =
  /\{"id":"([0-9a-f-]+)","slug":"([^"]+)","name":"([^"]+)","status":"([^"]+)","startsAt":"([^"]+)","endsAt":"([^"]+)","dateRange":"([^"]+)","url":"([^"]+)","location":"([^"]*)","formatType":"(digital|physical|hybrid)"/g;

export async function fetchMlhFeed(): Promise<HackathonFeedItem[]> {
  const html = await fetchViaScraperApi(MLH_EVENTS_URL);
  const decoded = decodeHtmlEntities(html);
  const now = Date.now();
  const seen = new Set<string>();
  const items: HackathonFeedItem[] = [];

  let match: RegExpExecArray | null;
  while ((match = EVENT_RE.exec(decoded)) !== null) {
    const [
      ,
      id,
      slug,
      name,
      ,
      startsAt,
      endsAt,
      dateRange,
      path,
      location,
      formatType,
    ] = match;

    if (formatType !== "digital" || seen.has(id)) continue;
    seen.add(id);

    const end = Date.parse(endsAt);
    if (Number.isFinite(end) && end < now) continue;

    const extra = extractExtras(decoded, slug);
    items.push(toFeedItem({
      id,
      slug,
      name,
      startsAt,
      endsAt,
      dateRange,
      path,
      location,
      ...extra,
    }));
  }

  return items;
}

function extractExtras(html: string, slug: string): {
  websiteUrl?: string;
  logoUrl?: string;
  backgroundUrl?: string;
} {
  const idx = html.indexOf(`"slug":"${slug}"`);
  if (idx < 0) return {};
  const slice = html.slice(idx, idx + 3000);
  return {
    websiteUrl: slice.match(/"websiteUrl":"([^"]*)"/)?.[1],
    logoUrl: slice.match(/"logoUrl":"([^"]*)"/)?.[1],
    backgroundUrl: slice.match(/"backgroundUrl":"([^"]*)"/)?.[1],
  };
}

function toFeedItem(e: {
  id: string;
  slug: string;
  name: string;
  startsAt: string;
  endsAt: string;
  dateRange: string;
  path: string;
  location: string;
  websiteUrl?: string;
  logoUrl?: string;
  backgroundUrl?: string;
}): HackathonFeedItem {
  const website =
    e.websiteUrl && e.websiteUrl.startsWith("http")
      ? e.websiteUrl
      : `https://www.mlh.io${e.path.startsWith("/") ? e.path : `/${e.path}`}`;

  return {
    id: makeFeedId("mlh", e.id),
    source: "mlh",
    sourceId: e.id,
    name: e.name,
    slug: e.slug,
    shortDescription: e.location || "Online — MLH",
    isClosed: false,
    format: "online",
    externalUrl: website,
    startsAt: e.startsAt,
    endsAt: e.endsAt,
    coverImageFile: e.backgroundUrl ? { url: e.backgroundUrl } : null,
    cardImageFile: e.backgroundUrl ? { url: e.backgroundUrl } : null,
    logoImageFile: e.logoUrl ? { url: e.logoUrl } : null,
    organization: {
      name: "Major League Hacking",
      slug: "mlh",
      coverImageFile: null,
    },
    participantsCount: 0,
    projectsCount: 0,
    prize: 0,
    prizeCurrency: { name: "" },
    tags: [{ title: "MLH" }, { title: "Digital" }],
    currentStep: null,
    dateLabel:
      computeHackathonDateLabel({
        startsAt: e.startsAt,
        endsAt: e.endsAt,
      }) ?? e.dateRange,
  };
}
