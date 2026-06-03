import type { AggregatedFeedMeta } from "@/lib/hackathons/types";
import { SOURCE_LABELS } from "@/lib/hackathons/labels";

export function SourcesFooter({ meta }: { meta: AggregatedFeedMeta }) {
  const entries = Object.entries(meta.sources).filter(([, v]) => v);

  return (
    <footer className="mt-10 border-t border-border/60 px-2 py-5 text-center text-[11px] leading-relaxed text-foreground-muted">
      <p>
        Hackathons activos y online de{" "}
        {entries.map(([key], i) => (
          <span key={key}>
            {i > 0 && " · "}
            {SOURCE_LABELS[key as keyof typeof SOURCE_LABELS] ?? key}
            {meta.sources[key as keyof typeof meta.sources]?.ok
              ? ` (${meta.sources[key as keyof typeof meta.sources]?.count ?? 0})`
              : ""}
          </span>
        ))}
        .
      </p>
      <p className="mt-1">
        Datos de{" "}
        <a
          href="https://hackathons.hackclub.com"
          className="font-medium text-accent hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Hack Club Hackathons
        </a>{" "}
        (atribución requerida). MLH y lablab vía caché periódica.
      </p>
    </footer>
  );
}
