"use client";

import { useEffect, useState } from "react";
import FilingCard from "./FilingCard";
import { fetchTrades } from "@/lib/api";
import { analyticsParams } from "@/lib/analytics";
import { groupByFiling } from "@/lib/filings";
import type { QueryParams, TradesResponse } from "@/lib/types";

const STEP = 500; // trades per request
const PAGE = 20; // filings added per click

export default function Feed({ params, onExplore }: { params: QueryParams; onExplore: (updates: Partial<QueryParams>) => void }) {
  const [count, setCount] = useState(STEP);
  const [shown, setShown] = useState(PAGE);
  const [data, setData] = useState<TradesResponse | null>(null);
  const [error, setError] = useState("");
  const query = JSON.stringify(analyticsParams(params));

  useEffect(() => {
    let active = true;
    fetchTrades({ ...JSON.parse(query), recent: String(count), compact: "1" })
      .then((result) => { if (active) { setData(result); setError(""); } })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [query, count]);

  const filings = data ? groupByFiling(data.trades) : [];
  // A full page may end partway through a filing, so hold that one back.
  const partial = data !== null && data.returned >= count;
  if (partial) filings.pop();
  // One filing can hold thousands of trades, so keep fetching until there are
  // enough whole filings to fill the page.
  const short = partial && filings.length < shown;
  if (short && data.returned === count) setCount(count * 2);
  const more = partial || filings.length > shown;

  return (
    <main className="w-full max-w-2xl mx-auto px-4 py-6 flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Latest filings</h1>
        <p className="mt-1 text-xs text-zinc-400">Stock and asset trades US House members and their households just reported.</p>
      </div>
      {error && <p role="alert" className="text-sm text-red-400">Couldn&apos;t load filings: {error}</p>}
      {!data && !error && <p role="status" className="text-sm text-zinc-500">Loading filings…</p>}
      {data && !filings.length && !short && <p className="text-sm text-zinc-500">No filings match these filters.</p>}
      {filings.slice(0, shown).map((trades) => <FilingCard key={trades[0].filing.docId} trades={trades} onSelectPerson={(person) => onExplore({ person })} />)}
      {more && <button className="self-center border border-zinc-800 rounded px-4 py-2 text-xs text-zinc-300 cursor-pointer" disabled={short} onClick={() => setShown(shown + PAGE)}>{short ? "Loading older filings…" : "Load older filings"}</button>}
    </main>
  );
}
