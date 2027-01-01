"use client";

import Link from "next/link";
import { useState } from "react";
import { daysToFile, personTag, tradeVerb } from "@/lib/filings";
import type { Trade } from "@/lib/types";

const PREVIEW = 4;
const MAX_ROWS = 100; // a few filings hold thousands of trades
const action = "cursor-pointer text-zinc-400 hover:text-white";

export default function FilingCard({ trades, onSelectPerson, full = false }: { trades: Trade[]; onSelectPerson?: (name: string) => void; full?: boolean }) {
  const [expanded, setExpanded] = useState(full);
  const [copied, setCopied] = useState(false);
  const first = trades[0];
  const { docId, pdfUrl } = first.filing;
  // The slowest trade in the filing, which is the one that may be late.
  const lags = trades.map(daysToFile).filter((days) => days !== null);
  const lag = lags.length ? Math.max(...lags) : null;

  async function share() {
    const url = `${window.location.origin}/filing/${docId}`;
    try {
      if (navigator.share) await navigator.share({ title: `${first.person.name}'s trade filing`, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch {
      // The visitor closed the share sheet or denied clipboard access.
    }
  }

  return (
    <article className="border border-zinc-800 bg-[#111] rounded-lg p-4 sm:p-5">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-base font-medium text-white">
          {onSelectPerson ? <button className="cursor-pointer hover:underline" onClick={() => onSelectPerson(first.person.name)}>{first.person.name}</button> : first.person.name}
          <span className="ml-2 text-xs font-mono text-zinc-500">{personTag(first)}</span>
        </h2>
        <span className="text-xs text-zinc-500">Filed {first.transaction.filingDate}</span>
      </header>

      <ul className="mt-3 divide-y divide-zinc-800/70">
        {trades.slice(0, expanded ? MAX_ROWS : PREVIEW).map((trade) => (
          <li key={trade.id} className="flex items-baseline gap-3 py-2 text-sm">
            <span className={`w-16 shrink-0 text-xs font-medium ${trade.transaction.category === "buy" ? "text-emerald-400" : trade.transaction.category === "sell" ? "text-red-400" : "text-zinc-400"}`}>{tradeVerb(trade)}</span>
            <span className="min-w-0 flex-1 truncate" title={trade.asset.name}>
              {trade.asset.ticker && <strong className="font-semibold mr-2">{trade.asset.ticker}</strong>}
              <span className="text-zinc-500 text-xs">{trade.asset.name}</span>
            </span>
            <span className="shrink-0 text-xs text-zinc-300 tabular-nums">{trade.transaction.amount}</span>
          </li>
        ))}
      </ul>
      {expanded && trades.length > MAX_ROWS && <p className="mt-2 text-xs text-zinc-500">Showing {MAX_ROWS} of {trades.length.toLocaleString()} trades. The source PDF has them all.</p>}
      {!full && trades.length > PREVIEW && (
        <button className={`mt-1 text-xs ${action}`} onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
          {expanded ? "Show fewer" : `Show all ${trades.length} trades`}
        </button>
      )}

      <footer className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="text-zinc-500">{lag !== null && `Filed up to ${lag} ${lag === 1 ? "day" : "days"} after trading`}</span>
        <span className="flex gap-4">
          {!full && <Link className={action} href={`/filing/${docId}`}>Open</Link>}
          <button className={action} onClick={share}>{copied ? "Link copied" : "Share"}</button>
          <a className={action} href={pdfUrl} target="_blank" rel="noopener noreferrer">Source PDF</a>
        </span>
      </footer>
    </article>
  );
}
