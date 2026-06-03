import type { ChallengeListItem } from "@/lib/taikai/types";
import { HackathonCard } from "./HackathonCard";

interface HackathonGridProps {
  hackathons: ChallengeListItem[];
}

export function HackathonGrid({ hackathons }: HackathonGridProps) {
  if (!hackathons.length) {
    return (
      <p className="py-12 text-center text-foreground-muted">No hay hackathons activos ahora.</p>
    );
  }

  return (
    <div className="animate-stagger grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 xl:grid-cols-5 2xl:grid-cols-6">
      {hackathons.map((h) => (
        <HackathonCard key={h.id} hackathon={h} />
      ))}
    </div>
  );
}
