const SCRAPER_API_BASE = "https://api.scraperapi.com";

export type ScraperApiOptions = {
  /** Headless render; slower and can 500 on heavy SPAs. Default true. */
  render?: boolean;
};

export async function fetchViaScraperApi(
  targetUrl: string,
  options: ScraperApiOptions = {},
): Promise<string> {
  const apiKey = process.env.SCRAPER_API_KEY;
  if (!apiKey) {
    throw new Error("SCRAPER_API_KEY is not configured");
  }

  const params = new URLSearchParams({
    api_key: apiKey,
    url: targetUrl,
    render: String(options.render ?? true),
  });

  const res = await fetch(`${SCRAPER_API_BASE}?${params.toString()}`, {
    headers: {
      Accept: "text/html,application/xhtml+xml",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`ScraperAPI HTTP ${res.status}`);
  }

  return res.text();
}

export function decodeHtmlEntities(html: string): string {
  return html
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}
