import { computeHackathonDateLabel } from "../dateLabel";
import { makeFeedId, type HackathonFeedItem } from "../types";

const HACKCLUB_UPCOMING_URL =
  process.env.HACKCLUB_EVENTS_URL ??
  "https://hackathons.hackclub.com/api/events/upcoming/";

interface HackClubEvent {
  id: string;
  name: string;
  website: string;
  start: string;
  end: string;
  logo?: string | null;
  banner?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  virtual?: boolean;
  hybrid?: boolean;
}

export async function fetchHackClubFeed(): Promise<HackathonFeedItem[]> {
  const res = await fetch(HACKCLUB_UPCOMING_URL, {
    next: { revalidate: 3600 },
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Hack Club API HTTP ${res.status}`);
  }

  const events = (await res.json()) as HackClubEvent[];
  const now = Date.now();

  return events
    .filter((e) => e.virtual === true && e.hybrid !== true)
    .filter((e) => {
      const end = Date.parse(e.end);
      return !Number.isFinite(end) || end >= now;
    })
    .map((e) => toFeedItem(e));
}

function toFeedItem(e: HackClubEvent): HackathonFeedItem {
  const slug = slugFromUrl(e.website) ?? e.id;
  const image = e.banner ?? e.logo ?? null;

  return {
    id: makeFeedId("hackclub", e.id),
    source: "hackclub",
    sourceId: e.id,
    name: e.name,
    slug,
    shortDescription: [e.city, e.state, e.country].filter(Boolean).join(", ") || "Virtual hackathon",
    isClosed: false,
    format: "online",
    externalUrl: e.website,
    startsAt: e.start,
    endsAt: e.end,
    coverImageFile: image ? { url: image } : null,
    cardImageFile: image ? { url: image } : null,
    logoImageFile: e.logo ? { url: e.logo } : null,
    organization: {
      name: "Hack Club",
      slug: "hack-club",
      coverImageFile: null,
      city: e.city ?? null,
      country: e.country ?? null,
    },
    participantsCount: 0,
    projectsCount: 0,
    prize: 0,
    prizeCurrency: { name: "" },
    tags: [{ title: "Virtual" }],
    currentStep: null,
    dateLabel: computeHackathonDateLabel({ startsAt: e.start, endsAt: e.end }),
  };
}

function slugFromUrl(url: string): string | null {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    return host.split(".")[0] || null;
  } catch {
    return null;
  }
}
