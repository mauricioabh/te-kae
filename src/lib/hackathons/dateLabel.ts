import type { ChallengeStep } from "@/lib/taikai/types";

const DAY_MS = 86_400_000;

export const DATE_TBA_LABEL = "Por anunciar";

const TBA_TEXT_RE =
  /\b(tba|to be announced|to be annou?nced|por anunciar|fecha por confirmar|fechas? por anunciar)\b/i;

function isValidIso(iso: string | null | undefined): boolean {
  if (!iso) return false;
  const t = Date.parse(iso);
  return Number.isFinite(t) && t > 0;
}

export function inferToBeAnnounced(...texts: Array<string | null | undefined>): boolean {
  return texts.some((t) => t && TBA_TEXT_RE.test(t));
}

export function formatShortDate(iso: string, locale = "en-US"): string {
  return new Date(iso).toLocaleDateString(locale, { month: "short", day: "numeric" });
}

export function formatShortRange(
  startsAt: string,
  endsAt: string,
  locale = "en-US",
): string {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();

  if (sameMonth) {
    const month = start.toLocaleDateString(locale, { month: "short" });
    return `${month} ${start.getDate()} – ${end.getDate()}`;
  }

  return `${formatShortDate(startsAt, locale)} – ${formatShortDate(endsAt, locale)}`;
}

export function computeHackathonDateLabel(options: {
  startsAt?: string | null;
  endsAt?: string | null;
  steps?: ChallengeStep[];
  toBeAnnounced?: boolean;
  hintText?: string | null;
  now?: number;
}): string | null {
  const now = options.now ?? Date.now();

  const validSteps = (options.steps ?? []).filter((s) => isValidIso(s.startDate));

  if (validSteps.length) {
    const sorted = [...validSteps].sort(
      (a, b) => Date.parse(a.startDate) - Date.parse(b.startDate),
    );
    const next = sorted.find((s) => {
      const t = Date.parse(s.startDate);
      return t > now;
    });
    if (next) {
      const days = Math.ceil((Date.parse(next.startDate) - now) / DAY_MS);
      if (days > 0 && days <= 365) {
        return days === 1 ? "1 DAY LEFT" : `${days} DAYS LEFT`;
      }
    }
    const start = sorted[0]?.startDate;
    const end = sorted[sorted.length - 1]?.startDate;
    if (start && end && start !== end) {
      return formatShortRange(start, end);
    }
    if (start) return formatShortDate(start);
  }

  const startsAt = isValidIso(options.startsAt) ? options.startsAt! : null;
  const endsAt = isValidIso(options.endsAt) ? options.endsAt! : null;

  if (startsAt) {
    const startMs = Date.parse(startsAt);
    if (Number.isFinite(startMs) && startMs > now) {
      const days = Math.ceil((startMs - now) / DAY_MS);
      if (days > 0 && days <= 60) {
        return days === 1 ? "1 DAY LEFT" : `${days} DAYS LEFT`;
      }
      return `Starts ${formatShortDate(startsAt)}`;
    }
  }

  if (startsAt && endsAt) {
    const endMs = Date.parse(endsAt);
    if (Number.isFinite(endMs) && endMs >= now) {
      return formatShortRange(startsAt, endsAt);
    }
  }

  if (startsAt) return formatShortDate(startsAt);

  if (options.toBeAnnounced) return DATE_TBA_LABEL;
  if (inferToBeAnnounced(options.hintText)) return DATE_TBA_LABEL;
  if (!startsAt && !endsAt && validSteps.length === 0) return DATE_TBA_LABEL;

  return null;
}

export function deriveTaikaiDates(steps: ChallengeStep[]): {
  startsAt: string | null;
  endsAt: string | null;
} {
  if (!steps.length) return { startsAt: null, endsAt: null };
  const valid = steps.filter((s) => isValidIso(s.startDate));
  if (!valid.length) return { startsAt: null, endsAt: null };
  const sorted = [...valid].sort(
    (a, b) => Date.parse(a.startDate) - Date.parse(b.startDate),
  );
  return {
    startsAt: sorted[0]?.startDate ?? null,
    endsAt: sorted[sorted.length - 1]?.startDate ?? null,
  };
}
