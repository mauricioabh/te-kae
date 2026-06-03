import { fetchActiveHackathons } from "@/lib/taikai/graphql";
import { challengeToFeedItem } from "../types";

export async function fetchTaikaiFeed() {
  const challenges = await fetchActiveHackathons();
  return challenges.map((c) => challengeToFeedItem(c, "online"));
}
