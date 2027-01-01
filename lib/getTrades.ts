import { readFile } from "node:fs/promises";
import path from "node:path";
import { completeAmount } from "./amounts";
import { isFutureTrade } from "./analytics";
import { IS_STATIC_MODE } from "./config";
import type { Trade } from "./types";

// Server-side lookup for the filing, member and stock pages, newest trade first.
export async function getTrades(key: "docId" | "bioguideId" | "ticker", value: string): Promise<Trade[]> {
  let trades: Trade[];
  if (IS_STATIC_MODE) {
    trades = JSON.parse(await readFile(path.join(process.cwd(), "public/trades.json"), "utf8")).trades.map(completeAmount);
  } else {
    const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
    const res = await fetch(`${base}/api/trades?${new URLSearchParams({ [key]: value, compact: "1" })}`, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    trades = (await res.json()).trades;
  }
  // Filtered here too, so an API without this filter can't return everything.
  const match = { docId: (t: Trade) => t.filing.docId, bioguideId: (t: Trade) => t.person?.bioguideId, ticker: (t: Trade) => t.asset?.ticker };
  return trades
    .filter((trade) => match[key](trade) === value && !isFutureTrade(trade))
    .sort((a, b) => b.transaction.tradeDate.localeCompare(a.transaction.tradeDate));
}

export const getFiling = async (docId: string) => /^[0-9a-f-]{6,40}$/i.test(docId) ? getTrades("docId", docId) : [];
