import type { Challenge, ChallengeStep, ChallengeTab, Tag } from "./types";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

function asString(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }
  return fallback;
}

function imageUrl(raw: unknown): { url: string } | null {
  const r = asRecord(raw);
  if (!r) return null;
  const url = asString(r.url ?? r.href);
  return url ? { url } : null;
}

function normalizeTags(raw: unknown): Tag[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === "string") return { title: item };
      const r = asRecord(item);
      if (!r) return null;
      const title = asString(r.title ?? r.name ?? r.label);
      return title ? { title } : null;
    })
    .filter((t): t is Tag => t !== null);
}

function normalizeSteps(raw: unknown): ChallengeStep[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      const r = asRecord(item);
      if (!r) return null;
      const name = asString(r.name ?? r.title);
      const startDate = asString(r.startDate ?? r.start_date ?? r.startsAt ?? r.date);
      if (!name) return null;
      return { name, startDate: startDate || new Date(0).toISOString() };
    })
    .filter((s): s is ChallengeStep => s !== null);
}

function normalizeTabs(raw: unknown): ChallengeTab[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      const r = asRecord(item);
      if (!r) return null;
      const title = asString(r.title ?? r.name ?? r.key);
      const content = asString(r.content ?? r.body ?? r.html ?? r.text);
      if (!title) return null;
      return { title, content };
    })
    .filter((t): t is ChallengeTab => t !== null);
}

function normalizeOrganization(raw: unknown): Challenge["organization"] {
  const r = asRecord(raw);
  if (!r) {
    return { name: "Unknown", slug: "unknown" };
  }
  return {
    name: asString(r.name ?? r.title, "Unknown"),
    slug: asString(r.slug ?? r.organizationSlug ?? r.organization_slug, "unknown"),
    coverImageFile: imageUrl(r.coverImageFile ?? r.cover_image ?? r.logo ?? r.avatar),
    city: asString(r.city) || null,
    country: asString(r.country) || null,
  };
}

export function isActiveChallenge(raw: Record<string, unknown>): boolean {
  const state = asString(raw.state ?? raw.status).toUpperCase();
  if (["ACTIVE", "OPEN", "RUNNING", "LIVE"].includes(state)) return true;
  if (["FINISHED", "CLOSED", "COMPLETED", "ENDED", "INACTIVE"].includes(state)) {
    return false;
  }
  if (typeof raw.isClosed === "boolean") return !raw.isClosed;
  if (typeof raw.is_closed === "boolean") return !raw.is_closed;
  if (typeof raw.closed === "boolean") return !raw.closed;
  return true;
}

export function normalizeChallenge(raw: unknown): Challenge | null {
  const r = asRecord(raw);
  if (!r) return null;

  const id = asString(r.id ?? r.challengeId ?? r.challenge_id);
  const name = asString(r.name ?? r.title);
  const slug = asString(r.slug ?? r.challengeSlug ?? r.challenge_slug);
  if (!id || !name) return null;

  const orgRaw = r.organization ?? r.organizer ?? r.host ?? {
    name: r.organizationName ?? r.organization_name,
    slug: r.organizationSlug ?? r.organization_slug,
  };

  const state = asString(r.state ?? r.status).toUpperCase();
  const isClosed =
    typeof r.isClosed === "boolean"
      ? r.isClosed
      : typeof r.is_closed === "boolean"
        ? r.is_closed
        : ["FINISHED", "CLOSED", "COMPLETED", "ENDED"].includes(state);

  return {
    id,
    name,
    slug: slug || id,
    shortDescription: asString(
      r.shortDescription ?? r.short_description ?? r.description ?? r.summary,
    ),
    isClosed,
    coverImageFile: imageUrl(r.coverImageFile ?? r.cover_image ?? r.coverImage ?? r.banner),
    cardImageFile: imageUrl(r.cardImageFile ?? r.card_image ?? r.cardImage),
    logoImageFile: imageUrl(r.logoImageFile ?? r.logo_image ?? r.logo),
    organization: normalizeOrganization(orgRaw),
    participantsCount: asNumber(
      r.participantsCount ?? r.participants_count ?? r.participantCount ?? r.participants,
    ),
    projectsCount: asNumber(
      r.projectsCount ?? r.projects_count ?? r.projectCount ?? r.projects,
    ),
    prize: asNumber(r.prize ?? r.prizePool ?? r.prize_pool ?? r.prizeAmount),
    prizeCurrency: {
      name: asString(
        asRecord(r.prizeCurrency)?.name ??
          r.prize_currency ??
          r.currency ??
          "EUR",
        "EUR",
      ),
    },
    tags: normalizeTags(r.tags ?? r.industries ?? r.categories ?? r.skills),
    currentStep: (() => {
      const step = asRecord(r.currentStep ?? r.current_step);
      if (!step) return null;
      const stepName = asString(step.name ?? step.title);
      return stepName ? { name: stepName } : null;
    })(),
    steps: normalizeSteps(r.steps ?? r.timeline),
    tabs: normalizeTabs(r.tabs ?? r.sections),
  };
}

export function normalizeChallengeList(payload: unknown): Challenge[] {
  let items: unknown[] = [];

  if (Array.isArray(payload)) {
    items = payload;
  } else {
    const r = asRecord(payload);
    if (!r) return [];

    const nested =
      r.challenges ??
      r.items ??
      r.data ??
      r.results ??
      r.list ??
      r.records;

    if (Array.isArray(nested)) {
      items = nested;
    } else if (asRecord(nested)?.challenges && Array.isArray(asRecord(nested)!.challenges)) {
      items = asRecord(nested)!.challenges as unknown[];
    }
  }

  return items
    .map(normalizeChallenge)
    .filter((c): c is Challenge => c !== null);
}
