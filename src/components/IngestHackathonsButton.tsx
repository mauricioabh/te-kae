"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toUserMessage, USER_COPY } from "@/lib/userMessages";

export function IngestHackathonsButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleIngest() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/hackathons/ingest", { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(toUserMessage(json.error ?? "ingest"));
      }
      router.refresh();
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleIngest}
        disabled={loading}
        className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-semibold text-foreground shadow-sm transition duration-200 hover:border-accent-muted hover:bg-accent-soft hover:text-accent disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]"
      >
        {loading ? USER_COPY.ingestLoading : USER_COPY.ingestButton}
      </button>
      {error && <p className="max-w-xs text-right text-xs text-red-600">{error}</p>}
    </div>
  );
}
