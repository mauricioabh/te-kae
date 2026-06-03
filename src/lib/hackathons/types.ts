import type {
  Challenge,
  ChallengeListItem,
  HackathonFormat,
  HackathonSource,
} from "@/lib/taikai/types";
import { buildTaikaiUrl } from "@/lib/taikai/urls";
import {
  computeHackathonDateLabel,
  DATE_TBA_LABEL,
  deriveTaikaiDates,
  inferToBeAnnounced,
} from "./dateLabel";

export type { HackathonFormat, HackathonSource };

export interface HackathonFeedItem {
  id: string;
  source: HackathonSource;
  sourceId: string;
  name: string;
  slug: string;
  shortDescription: string;
  isClosed: boolean;
  format: HackathonFormat;
  externalUrl: string;
  startsAt: string | null;
  endsAt: string | null;
  coverImageFile?: { url: string } | null;
  cardImageFile?: { url: string } | null;
  logoImageFile?: { url: string } | null;
  organization: Challenge["organization"];
  participantsCount: number;
  projectsCount: number;
  prize: number;
  prizeCurrency: { name: string };
  tags: { title: string }[];
  currentStep?: { name: string } | null;
  dateLabel?: string | null;
}

export interface AggregatedFeedMeta {
  fetchedAt: string;
  sources: Partial<Record<HackathonSource, { ok: boolean; count: number; error?: string }>>;
}

export interface AggregatedHackathons {
  items: HackathonFeedItem[];
  meta: AggregatedFeedMeta;
}

export function parseFeedId(id: string): { source: HackathonSource; sourceId: string } | null {
  const sep = id.indexOf(":");
  if (sep <= 0) return null;
  const source = id.slice(0, sep) as HackathonSource;
  if (!["taikai", "hackclub", "mlh", "lablab"].includes(source)) return null;
  return { source, sourceId: id.slice(sep + 1) };
}

export function makeFeedId(source: HackathonSource, sourceId: string): string {
  return `${source}:${sourceId}`;
}

export function feedItemToListItem(item: HackathonFeedItem): ChallengeListItem {
  return {
    id: item.id,
    name: item.name,
    slug: item.slug,
    shortDescription: item.shortDescription,
    isClosed: item.isClosed,
    coverImageFile: item.coverImageFile,
    cardImageFile: item.cardImageFile,
    logoImageFile: item.logoImageFile,
    organization: item.organization,
    participantsCount: item.participantsCount,
    projectsCount: item.projectsCount,
    prize: item.prize,
    prizeCurrency: item.prizeCurrency,
    tags: item.tags,
    currentStep: item.currentStep,
    startsAt: item.startsAt,
    endsAt: item.endsAt,
    dateLabel:
      item.dateLabel ??
      computeHackathonDateLabel({
        startsAt: item.startsAt,
        endsAt: item.endsAt,
        hintText: item.shortDescription,
      }) ??
      (inferToBeAnnounced(item.shortDescription, item.currentStep?.name)
        ? DATE_TBA_LABEL
        : null),
    taikaiUrl: item.externalUrl,
    externalUrl: item.externalUrl,
    source: item.source,
    format: item.format,
  };
}

export function challengeToFeedItem(
  c: Challenge,
  format: HackathonFormat = "online",
): HackathonFeedItem {
  const steps = c.steps ?? [];
  const { startsAt, endsAt } = deriveTaikaiDates(steps);
  const dateLabel = computeHackathonDateLabel({
    startsAt,
    endsAt,
    steps,
    hintText: c.shortDescription,
  });

  return {
    id: makeFeedId("taikai", c.id),
    source: "taikai",
    sourceId: c.id,
    name: c.name,
    slug: c.slug,
    shortDescription: c.shortDescription,
    isClosed: c.isClosed,
    format,
    externalUrl: buildTaikaiUrl(c.organization.slug, c.slug),
    startsAt,
    endsAt,
    coverImageFile: c.coverImageFile,
    cardImageFile: c.cardImageFile,
    logoImageFile: c.logoImageFile,
    organization: c.organization,
    participantsCount: c.participantsCount,
    projectsCount: c.projectsCount,
    prize: c.prize,
    prizeCurrency: c.prizeCurrency,
    tags: c.tags,
    currentStep: c.currentStep,
    dateLabel,
  };
}

export function hackathonExternalUrl(
  item: Pick<
    ChallengeListItem,
    "externalUrl" | "taikaiUrl" | "source" | "organization" | "slug"
  >,
): string {
  if (item.externalUrl) return item.externalUrl;
  if (item.taikaiUrl) return item.taikaiUrl;
  if (item.source === "taikai") {
    return buildTaikaiUrl(item.organization.slug, item.slug);
  }
  return "#";
}
