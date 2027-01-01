import { readFile } from "node:fs/promises";
import path from "node:path";
import { isFutureTrade } from "./analytics";
import { IS_STATIC_MODE } from "./config";
import type { Trade } from "./types";

// Server-side lookup of one filing's trades, for its page and share image.
export async function getFiling(docId: string): Promise<Trade[]> {
  if (!/^\d+$/.test(docId)) return [];
  let trades: Trade[];
  if (IS_STATIC_MODE) {
    trades = JSON.parse(await readFile(path.join(process.cwd(), "public/trades.json"), "utf8")).trades;
  } else {
    const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
    const res = await fetch(`${base}/api/trades?docId=${docId}&compact=1`, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    trades = (await res.json()).trades;
  }
  // Filtered here too, so an API without docId support can't return everything.
  return trades.filter((trade) => trade.filing.docId === docId && !isFutureTrade(trade));
}
