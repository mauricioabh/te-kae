import { HackathonList } from "@/components/HackathonList";
import { IngestHackathonsButton } from "@/components/IngestHackathonsButton";
import { SourcesFooter } from "@/components/SourcesFooter";
import { getLatestIngestionMeta } from "@/lib/hackathons/ingest";
import { loadHackathonsFromDb } from "@/lib/hackathons/store";
import { toUserMessage, USER_COPY } from "@/lib/userMessages";

export const dynamic = "force-dynamic";

function formatIngestLabel(date: Date | null): string | null {
  if (!date) return null;
  return new Intl.DateTimeFormat("es", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function HomePage() {
  let items: Awaited<ReturnType<typeof loadHackathonsFromDb>>["items"] = [];
  let lastIngestAt: Date | null = null;
  let sourcesMeta: Awaited<ReturnType<typeof getLatestIngestionMeta>> = null;
  let error: string | null = null;

  try {
    const loaded = await loadHackathonsFromDb();
    items = loaded.items;
    lastIngestAt = loaded.lastIngestAt;
    sourcesMeta = await getLatestIngestionMeta();
  } catch (err) {
    console.error("[te-kae] load hackathons", err);
    error = toUserMessage(err);
  }

  const lastIngestLabel = formatIngestLabel(lastIngestAt);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-surface/80 shadow-sm backdrop-blur-md animate-fade-in-up">
        <div className="flex items-center justify-between gap-3 px-3 py-3.5 md:px-5">
          <div className="min-w-0">
            <h1 className="font-display bg-gradient-to-r from-accent to-emerald-500 bg-clip-text text-2xl font-extrabold text-transparent">
              te-kae
            </h1>
            <p className="text-xs font-medium text-foreground-muted">
              {error
                ? USER_COPY.loadError
                : lastIngestLabel
                  ? USER_COPY.hackathonCountWithIngest(items.length, lastIngestLabel)
                  : USER_COPY.noIngestYet}
            </p>
            {!error && (
              <p className="text-[10px] text-foreground-muted/80">{USER_COPY.onlineOnlyHint}</p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <IngestHackathonsButton />
          </div>
        </div>
      </header>

      <main className="px-2 py-4 md:px-4 md:py-5">
        {error ? (
          <div className="animate-fade-in-up rounded-xl border border-red-200/80 bg-error-soft p-4 text-sm text-red-800 shadow-sm">
            {error}
          </div>
        ) : items.length === 0 ? (
          <div className="animate-fade-in-up rounded-xl border border-dashed border-border-strong bg-surface/70 p-10 text-center text-sm text-foreground-muted shadow-sm backdrop-blur-sm">
            {USER_COPY.emptyBeforeIngest}
          </div>
        ) : (
          <>
            <HackathonList hackathons={items} />
            {sourcesMeta && (
              <SourcesFooter
                meta={{
                  fetchedAt: lastIngestAt?.toISOString() ?? "",
                  sources: sourcesMeta.sources,
                }}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
