"use client";

import { useEffect, useMemo, useState } from "react";
import Coverage from "./Coverage";
import FilingClock from "./FilingClock";
import PartyLean from "./PartyLean";
import { analyticsParams } from "@/lib/analytics";
import { fetchTrades } from "@/lib/api";
import { accountOwners, moneyBySize } from "@/lib/charts";
import type { QueryParams, Trade } from "@/lib/types";

const percent = (share: number) => share > 0 && share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`;
const button = "mt-4 rounded border border-zinc-700 px-4 py-2 text-xs text-zinc-200 cursor-pointer";

function Bar({ share, max, strong = false }: { share: number; max: number; strong?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <span className="h-4 shrink-0 rounded-r" style={{ width: `calc((100% - 2.75rem) * ${max ? share / max : 0})`, background: strong ? "var(--map-high)" : "var(--color-zinc-500)" }} />
      <span className="tabular-nums text-zinc-300">{percent(share)}</span>
    </span>
  );
}

function Money({ trades }: { trades: Trade[] }) {
  const { bands, big, dollars } = useMemo(() => moneyBySize(trades), [trades]);
  if (!dollars) return null;
  const max = Math.max(...bands.flatMap((band) => [band.trades, band.dollars]));
  return (
    <section>
      <h2 className="text-xl font-semibold tracking-tight text-balance">{big.trades ? `${percent(big.trades)} of trades carry ${percent(big.dollars)} of the money` : "Every trade was under $250K"}</h2>
      <p className="mt-1 text-sm text-zinc-400">{big.trades > 0 && "Those are the trades over $250,000. "}Filings give a range, not an exact amount, so this counts the bottom of each range: at least ${Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(dollars)} in all.</p>
      <table className="mt-5 w-full table-fixed text-left text-xs">
        <thead className="text-zinc-400"><tr><th scope="col" className="w-24 pb-2 font-normal">Trade size</th><th scope="col" className="pb-2 font-normal">Share of trades</th><th scope="col" className="pb-2 font-normal">Share of money</th></tr></thead>
        <tbody>
          {bands.map((band) => <tr key={band.label}><th scope="row" className="py-1.5 font-normal text-zinc-300">{band.label}</th><td><Bar share={band.trades} max={max} /></td><td><Bar share={band.dollars} max={max} strong /></td></tr>)}
        </tbody>
      </table>
    </section>
  );
}

function Owners({ trades }: { trades: Trade[] }) {
  const owners = useMemo(() => accountOwners(trades), [trades]);
  const max = Math.max(...owners.map((owner) => owner.share));
  if (!max) return null;
  return (
    <section>
      <h2 className="text-xl font-semibold tracking-tight text-balance">{percent(1 - owners[0].share)} of trades weren’t in the member’s name alone</h2>
      <p className="mt-1 text-sm text-zinc-400">Members also have to report trades by a spouse or dependent child. This is whose account each trade was in.</p>
      <table className="mt-5 w-full table-fixed text-left text-xs">
        <thead className="text-zinc-400"><tr><th scope="col" className="w-28 pb-2 font-normal">Account</th><th scope="col" className="pb-2 font-normal">Share of trades</th></tr></thead>
        <tbody>
          {owners.map((owner) => <tr key={owner.label} title={`${owner.count.toLocaleString("en-US")} trades`}><th scope="row" className="py-1.5 font-normal text-zinc-300">{owner.label}</th><td><Bar share={owner.share} max={max} /></td></tr>)}
        </tbody>
      </table>
    </section>
  );
}

export default function Insights({ params, onReset }: { params: QueryParams; onReset: () => void }) {
  const [result, setResult] = useState<{ key: string; trades: Trade[]; error?: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const queryKey = JSON.stringify(analyticsParams(params));

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    async function load() {
      try {
        const query: QueryParams = { ...JSON.parse(queryKey), compact: "1" };
        const first = await fetchTrades(query, controller.signal);
        if (!active) return;
        const trades = [...first.trades];
        while (trades.length < first.total) {
          const page = await fetchTrades({ ...query, offset: String(trades.length), limit: "1000" }, controller.signal);
          if (!active) return;
          if (!page.trades.length) throw new Error("The data source returned incomplete results. Please try again.");
          trades.push(...page.trades);
        }
        if (active) setResult({ key: queryKey, trades });
      } catch (error) {
        if (active) setResult({ key: queryKey, trades: [], error: controller.signal.aborted ? "The data source took too long to respond. Please try again." : error instanceof Error ? error.message : "Could not load disclosure data." });
      } finally {
        clearTimeout(timeout);
      }
    }
    void load();
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, [queryKey, attempt]);

  const current = result?.key === queryKey ? result : null;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
      <div className="relative flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Charts</h1>
        <Coverage />
      </div>
      {!current ? <p role="status" className="mt-4 text-sm text-zinc-500">Loading every matching trade…</p>
        : current.error ? <div role="alert" className="mt-4 text-sm text-zinc-300"><p>Couldn&apos;t load the charts: {current.error}</p><button className={button} onClick={() => { setResult(null); setAttempt((value) => value + 1); }}>Try again</button></div>
        : !current.trades.length ? <div className="mt-4 text-sm text-zinc-300"><p>No trades match these filters.</p><button className={button} onClick={onReset}>Clear filters</button></div>
        : <div className="mt-6 flex flex-col gap-16 pb-10">
          <PartyLean trades={current.trades} />
          <FilingClock trades={current.trades} />
          <div className="grid gap-x-14 gap-y-16 md:grid-cols-2">
            <Money trades={current.trades} />
            <Owners trades={current.trades} />
          </div>
        </div>}
    </main>
  );
}
