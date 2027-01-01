"use client";

import Link from "next/link";
import { useState } from "react";
import HoverLink from "./HoverLink";
import TradeRow from "./TradeRow";
import { Face } from "./Picture";
import { daysToFile, personTag } from "@/lib/filings";
import { ago, plainDate } from "@/lib/format";
import type { Trade } from "@/lib/types";

const PREVIEW = 4;
const MAX_ROWS = 100; // a few filings hold thousands of trades
const action = "cursor-pointer text-zinc-400 hover:text-white";

export default function FilingCard({ trades, full = false }: { trades: Trade[]; full?: boolean }) {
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
    <article className="border border-zinc-800 bg-(--surface) rounded-lg p-4 sm:p-5">
      <header className="flex items-center gap-3">
        <Face id={first.person.bioguideId} name={first.person.name} party={first.person.party} />
        <div className="min-w-0">
          <h2 className="text-base font-medium text-white">
            {first.person.bioguideId ? <HoverLink className="hover:underline" href={`/member/${first.person.bioguideId}`}>{first.person.name}</HoverLink> : first.person.name}
            <span className="ml-2 text-xs font-mono text-zinc-500">{personTag(first)}{first.chamber === "senate" && " · Senate"}</span>
          </h2>
          <p className="text-xs text-zinc-500" suppressHydrationWarning>Filed {plainDate(first.transaction.filingDate)} · {ago(first.transaction.filingDate)}</p>
        </div>
      </header>

      <ul className="mt-2 divide-y divide-zinc-800/70">
        {trades.slice(0, expanded ? MAX_ROWS : PREVIEW).map((trade) => <TradeRow key={trade.id} trade={trade} />)}
      </ul>
      {expanded && trades.length > MAX_ROWS && <p className="mt-2 text-xs text-zinc-500">Showing {MAX_ROWS} of {trades.length.toLocaleString()} trades. The source PDF has them all.</p>}
      {!full && trades.length > PREVIEW && (
        <button className={`mt-1 text-xs ${action}`} onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
          {expanded ? "Show fewer" : `Show all ${trades.length} trades`}
        </button>
      )}

      <footer className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="text-zinc-500">{lag !== null && (lag === 0 ? "Filed the day of the trade" : `Filed up to ${lag} ${lag === 1 ? "day" : "days"} after trading`)}</span>
        <span className="flex gap-4">
          {!full && <Link className={action} href={`/filing/${docId}`}>Open</Link>}
          <button className={action} onClick={share}>{copied ? "Link copied" : "Share"}</button>
          <a className={action} href={pdfUrl} target="_blank" rel="noopener noreferrer">{first.chamber === "senate" ? "Source report" : "Source PDF"}</a>
        </span>
      </footer>
    </article>
  );
}
