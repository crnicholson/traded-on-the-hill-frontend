import type { Card, SearchIndex } from "./insights";
import type { TradesResponse, StatusResponse, QueryParams } from "./types";
import { IS_STATIC_MODE } from "./config";
import { queryStaticTrades, getStaticStatus } from "./staticTrades";
import { constrainTradeDates } from "./analytics";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

// The site's own requests to the production API go through the rewrite in
// vercel.json, so Vercel's CDN can answer repeat requests.
const FETCH_BASE = BASE.startsWith("https://api.capitol.crnicholson.com") ? "" : BASE;

function buildQueryString(params: QueryParams): string {
  const query = new URLSearchParams();
  for (const [k, v] of Object.entries(constrainTradeDates(params))) {
    if (v !== undefined && v !== "") query.set(k, v);
  }
  return query.toString();
}

export async function fetchTrades(params: QueryParams, signal?: AbortSignal): Promise<TradesResponse> {
  if (IS_STATIC_MODE) return queryStaticTrades(params);
  // Compact responses are also requested gzipped: the proxy in front of the API
  // drops normal HTTP compression.
  const qs = buildQueryString(params.compact ? { ...params, gz: "1" } : params);
  const res = await fetch(`${FETCH_BASE}/api/trades${qs ? "?" + qs : ""}`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  if (res.body && res.headers.get("content-type")?.startsWith("application/gzip")) {
    return new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).json();
  }
  return res.json();
}

export async function fetchStatus(): Promise<StatusResponse> {
  if (IS_STATIC_MODE) return getStaticStatus();
  const [res, trades] = await Promise.all([fetch(`${FETCH_BASE}/api/status`), fetchTrades({ limit: "1" })]);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const status: StatusResponse = await res.json();
  return { ...status, totalTrades: trades.total };
}

export function buildQueryUrl(params: QueryParams): string {
  const qs = buildQueryString(params);
  return `${BASE}/api/trades${qs ? "?" + qs : ""}`;
}

// Null when there is no price data, including in static mode.
export async function fetchReturn(ticker: string, date: string): Promise<{ change: number; asOf: string } | null> {
  if (IS_STATIC_MODE) return null;
  try {
    const res = await fetch(`${FETCH_BASE}/api/returns?${new URLSearchParams({ ticker, date })}`);
    const data = res.ok ? await res.json() : null;
    return typeof data?.change === "number" ? data : null;
  } catch {
    return null;
  }
}

// Everyone and every ticker, for the header search. Fetched once per visit.
let searchIndex: Promise<SearchIndex> | null = null;

export function fetchSearchIndex(): Promise<SearchIndex> {
  searchIndex ??= fetch(`${FETCH_BASE}/api/search-index`).then((res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  });
  searchIndex.catch(() => { searchIndex = null; });
  return searchIndex;
}

const cards = new Map<string, Promise<Card | null>>();

// Summary for a /member/:id or /stock/:ticker link. Null if there is none.
export function fetchCard(href: string): Promise<Card | null> {
  const [, kind, id] = href.split("/");
  if (IS_STATIC_MODE || (kind !== "member" && kind !== "stock")) return Promise.resolve(null);
  let card = cards.get(href);
  if (!card) {
    card = fetch(`${FETCH_BASE}/api/card?${new URLSearchParams({ [kind === "member" ? "member" : "ticker"]: id })}`)
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => { cards.delete(href); return null; });
    cards.set(href, card);
  }
  return card;
}

// How many unreadable paper filings each year has, oldest year first.
export async function fetchPaperCounts(): Promise<[string, number][]> {
  if (IS_STATIC_MODE) return [];
  try {
    const res = await fetch(`${FETCH_BASE}/api/paper`);
    if (!res.ok) return [];
    const counts: Record<string, number> = {};
    for (const filing of (await res.json()) as { filingDate: string | null }[]) {
      const year = filing.filingDate?.slice(0, 4);
      if (year) counts[year] = (counts[year] ?? 0) + 1;
    }
    return Object.entries(counts).sort(([a], [b]) => a.localeCompare(b));
  } catch {
    return [];
  }
}

export function buildDownloadUrl(params: QueryParams): string {
  const qs = buildQueryString(params);
  return `${BASE}/api/trades/download${qs ? "?" + qs : ""}`;
}
