import type { HackathonSource } from "@/lib/taikai/types";

export const HACKATHON_SOURCES: readonly HackathonSource[] = [
  "taikai",
  "hackclub",
  "mlh",
  "lablab",
] as const;

export const SOURCE_LABELS: Record<HackathonSource, string> = {
  taikai: "TAIKAI",
  hackclub: "Hack Club",
  mlh: "MLH",
  lablab: "lablab.ai",
};
