import type { Trade } from "./types";

// Same repair the API applies, for the static snapshot: House reports use fixed
// bands, and some ranges were saved with only their lower bound.
const BANDS: Record<string, number> = {
  "$1,001": 15000, "$15,001": 50000, "$50,001": 100000, "$100,001": 250000, "$250,001": 500000,
  "$500,001": 1000000, "$1,000,001": 5000000, "$5,000,001": 25000000, "$25,000,001": 50000000,
};

export function completeAmount(trade: Trade): Trade {
  const low = trade.transaction?.amount?.replace(/\s*-\s*$/, "").trim();
  const max = BANDS[low];
  if (!max) return trade;
  return { ...trade, transaction: { ...trade.transaction, amount: `${low} - $${max.toLocaleString("en-US")}`, amountMin: Number(low.replace(/\D/g, "")), amountMax: max } };
}
