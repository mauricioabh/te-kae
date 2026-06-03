"use client";

import { useMemo, useState } from "react";
import type { ChallengeListItem, HackathonSource } from "@/lib/taikai/types";
import { HACKATHON_SOURCES, SOURCE_LABELS } from "@/lib/hackathons/labels";
import { USER_COPY } from "@/lib/userMessages";
import { cn } from "@/lib/utils";
import { HackathonGrid } from "./HackathonGrid";

function allSourcesSelected(selected: Set<HackathonSource>): boolean {
  return HACKATHON_SOURCES.every((s) => selected.has(s));
}

function filterBySources(
  hackathons: ChallengeListItem[],
  selected: Set<HackathonSource>,
): ChallengeListItem[] {
  if (selected.size === 0) return [];
  if (allSourcesSelected(selected)) return hackathons;
  return hackathons.filter((h) => h.source != null && selected.has(h.source));
}

interface HackathonListProps {
  hackathons: ChallengeListItem[];
}

export function HackathonList({ hackathons }: HackathonListProps) {
  const [selected, setSelected] = useState(
    () => new Set<HackathonSource>(HACKATHON_SOURCES),
  );

  const filtered = useMemo(
    () => filterBySources(hackathons, selected),
    [hackathons, selected],
  );

  const toggleSource = (source: HackathonSource) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(source)) next.delete(source);
      else next.add(source);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div
        className="animate-fade-in-up rounded-xl border border-border/80 bg-surface/90 p-3 shadow-sm backdrop-blur-sm"
        role="group"
        aria-label={USER_COPY.sourceFilterLabel}
      >
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-foreground-muted">
          {USER_COPY.sourceFilterLabel}
        </p>
        <div className="flex flex-wrap gap-2">
          {HACKATHON_SOURCES.map((source) => {
            const isOn = selected.has(source);
            return (
              <button
                key={source}
                type="button"
                aria-pressed={isOn}
                onClick={() => toggleSource(source)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition duration-200",
                  isOn
                    ? "border-accent bg-accent text-white shadow-sm"
                    : "border-border bg-background text-foreground-muted hover:border-accent-muted hover:text-accent",
                )}
              >
                {SOURCE_LABELS[source]}
              </button>
            );
          })}
        </div>
      </div>

      {selected.size === 0 ? (
        <p className="py-12 text-center text-sm text-foreground-muted">
          {USER_COPY.sourceFilterEmpty}
        </p>
      ) : (
        <HackathonGrid hackathons={filtered} />
      )}
    </div>
  );
}
