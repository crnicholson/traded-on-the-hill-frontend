import type { Trade } from "./types";

// Groups trades by the filing they came from, keeping the input order.
export function groupByFiling(trades: Trade[]): Trade[][] {
  const groups = new Map<string, Trade[]>();
  for (const trade of trades) {
    const group = groups.get(trade.filing.docId);
    if (group) group.push(trade);
    else groups.set(trade.filing.docId, [trade]);
  }
  return [...groups.values()];
}

export function daysToFile(trade: Trade): number | null {
  const days = (Date.parse(trade.transaction.filingDate) - Date.parse(trade.transaction.tradeDate)) / 86400000;
  return days >= 0 ? days : null;
}

export function tradeVerb(trade: Trade): string {
  const { category } = trade.transaction;
  return category === "buy" ? "Bought" : category === "sell" ? "Sold" : trade.transaction.description || "Reported";
}

export function personTag(trade: Trade): string {
  const { party, state } = trade.person;
  return [party?.[0], state].filter(Boolean).join("-");
}
