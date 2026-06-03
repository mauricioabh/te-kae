const TECHNICAL_PATTERNS: Array<{ test: RegExp; message: string }> = [
  {
    test: /graphql|fetch failed|502|503/i,
    message: "No pudimos cargar los hackathons. Inténtalo de nuevo.",
  },
  {
    test: /ingest/i,
    message: "No pudimos actualizar los hackathons. Inténtalo de nuevo.",
  },
];

const DEFAULT_ERROR = "Algo salió mal. Inténtalo de nuevo.";

export function toUserMessage(error: unknown): string {
  const raw =
    error instanceof Error ? error.message : typeof error === "string" ? error : "";

  if (!raw.trim()) return DEFAULT_ERROR;

  for (const { test, message } of TECHNICAL_PATTERNS) {
    if (test.test(raw)) return message;
  }

  if (
    raw.includes("_") ||
    raw.includes(".env") ||
    raw.includes("/api/") ||
    raw.length > 120
  ) {
    return DEFAULT_ERROR;
  }

  return raw;
}

export const USER_COPY = {
  loadError: "No pudimos cargar los hackathons. Inténtalo de nuevo.",
  hackathonCount: (n: number) =>
    `${n} hackathon${n !== 1 ? "s" : ""} activo${n !== 1 ? "s" : ""} (online)`,
  hackathonCountWithIngest: (n: number, when: string) =>
    `${n} hackathon${n !== 1 ? "s" : ""} activo${n !== 1 ? "s" : ""} · actualizado ${when}`,
  noIngestYet: "Sin datos todavía. Pulsa «Actualizar datos».",
  emptyBeforeIngest:
    "No hay hackathons guardados. Pulsa «Actualizar datos» para recargar el listado desde las fuentes.",
  ingestButton: "Actualizar datos",
  ingestLoading: "Actualizando…",
  onlineOnlyHint: "Hackathons activos con fase online · TAIKAI, Hack Club, MLH y lablab",
  sourceFilterLabel: "Plataformas",
  sourceFilterEmpty: "Selecciona al menos una plataforma para ver hackathons.",
} as const;
