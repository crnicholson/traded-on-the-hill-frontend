import { daysToFile } from "./filings";
import { isTicker } from "./format";
import type { Trade } from "./types";

// Headlines from the seven days ending on the newest filing date.
export function weekHighlights(trades: Trade[]) {
  const latest = trades.reduce((date, trade) => trade.transaction.filingDate > date ? trade.transaction.filingDate : date, "");
  if (!latest) return null;
  const from = new Date(Date.parse(`${latest}T00:00:00Z`) - 6 * 86400000).toISOString().slice(0, 10);
  const week = trades.filter((trade) => trade.transaction.filingDate >= from);

  let biggest = week[0];
  let slowest: Trade | null = null;
  const buys = new Map<string, Set<string>>(); // ticker -> members buying it
  for (const trade of week) {
    if ((trade.transaction.amountMin ?? 0) > (biggest.transaction.amountMin ?? 0)) biggest = trade;
    // Multi-year gaps are usually bulk restatements, so they don't make the headline.
    const days = daysToFile(trade);
    if (days !== null && days <= 365 && (!slowest || days > daysToFile(slowest)!)) slowest = trade;
    const { ticker } = trade.asset;
    if (trade.transaction.category === "buy" && isTicker(ticker)) {
      if (!buys.has(ticker)) buys.set(ticker, new Set());
      buys.get(ticker)!.add(trade.person.name);
    }
  }
  // Ranked by how many members bought it, so one busy account can't decide it.
  const top = [...buys].sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0]))[0];
  return { from, to: latest, biggest, slowest, mostBought: top ? { ticker: top[0], members: top[1].size } : null };
}
