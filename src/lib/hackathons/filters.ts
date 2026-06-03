import type { HackathonFeedItem, HackathonFormat } from "./types";

const ONLINE_FORMATS: HackathonFormat[] = ["online", "hybrid"];

export function isActiveItem(item: HackathonFeedItem, now = Date.now()): boolean {
  if (item.isClosed) return false;
  if (item.endsAt) {
    const end = Date.parse(item.endsAt);
    if (Number.isFinite(end) && end < now) return false;
  }
  return true;
}

export function isOnlineItem(item: HackathonFeedItem): boolean {
  return ONLINE_FORMATS.includes(item.format);
}

export function filterFeedItems(
  items: HackathonFeedItem[],
  options: { onlineOnly?: boolean; activeOnly?: boolean } = {},
): HackathonFeedItem[] {
  const { onlineOnly = true, activeOnly = true } = options;
  const now = Date.now();

  return items.filter((item) => {
    if (activeOnly && !isActiveItem(item, now)) return false;
    if (onlineOnly && !isOnlineItem(item)) return false;
    return true;
  });
}
