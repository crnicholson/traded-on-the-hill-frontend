"use client";

import { useEffect, useState } from "react";
import { fetchReturn } from "@/lib/api";
import type { Trade } from "@/lib/types";

// The stock's price change since the trade date. It is not the member's profit:
// reports give no share count, and they may have sold since.
export default function SinceTrade({ trade }: { trade: Trade }) {
  // Stocks only: an option's value doesn't move like the share price.
  const ticker = trade.asset.type === "ST" ? trade.asset.ticker : null;
  const date = trade.transaction.tradeDate;
  const [result, setResult] = useState<{ change: number; asOf: string } | null>(null);

  useEffect(() => {
    if (!ticker) return;
    let active = true;
    fetchReturn(ticker, date).then((value) => { if (active) setResult(value); });
    return () => { active = false; };
  }, [ticker, date]);

  if (!ticker || !result) return null;
  const percent = Math.round(result.change * 100);
  return (
    <span className={`text-xs tabular-nums ${percent > 0 ? "text-emerald-400" : percent < 0 ? "text-red-400" : "text-zinc-400"}`} title={`Stock price change from the trade date to ${result.asOf}. Not the member's profit.`}>
      {percent > 0 ? "▲ " : percent < 0 ? "▼ " : ""}{Math.abs(percent)}% since
    </span>
  );
}
