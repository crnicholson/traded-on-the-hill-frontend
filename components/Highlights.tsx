"use client";

import { useEffect, useState, type ReactNode } from "react";
import HoverLink from "./HoverLink";
import { Face, Logo } from "./Picture";
import { fetchTrades } from "@/lib/api";
import { daysToFile, tradeVerb } from "@/lib/filings";
import { plainDate, shortAmount } from "@/lib/format";
import { weekHighlights } from "@/lib/highlights";

function Tile({ href, label, picture, title, detail }: { href: string; label: string; picture: ReactNode; title: string; detail: string }) {
  return (
    <HoverLink href={href} className="min-w-0 flex sm:flex-col items-center sm:items-start gap-3 rounded-lg border border-zinc-800 bg-(--surface) p-3 hover:border-zinc-600">
      {picture}
      <span className="min-w-0 w-full">
        <span className="block text-[11px] uppercase tracking-wide text-zinc-500">{label}</span>
        <span className="block text-lg font-bold text-white truncate">{title}</span>
        <span className="block text-xs text-zinc-400 truncate">{detail}</span>
      </span>
    </HoverLink>
  );
}

export default function Highlights() {
  const [week, setWeek] = useState<ReturnType<typeof weekHighlights>>(null);

  useEffect(() => {
    let active = true;
    fetchTrades({ recent: "5000", compact: "1" })
      .then((data) => { if (active) setWeek(weekHighlights(data.trades)); })
      .catch(() => {}); // The feed below reports loading errors.
    return () => { active = false; };
  }, []);

  if (!week) return null;
  const { biggest, slowest, mostBought } = week;
  return (
    <section aria-label="Highlights">
      <h2 className="mb-2 text-xs text-zinc-400">Week of filings: {plainDate(week.from)} – {plainDate(week.to)}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <Tile href={`/filing/${biggest.filing.docId}`} label="Biggest trade" picture={<Face id={biggest.person.bioguideId} name={biggest.person.name} party={biggest.person.party} />} title={shortAmount(biggest.transaction.amount)} detail={`${biggest.person.name} ${tradeVerb(biggest).toLowerCase()} ${biggest.asset.ticker ?? biggest.asset.name}`} />
        {mostBought && <Tile href={`/stock/${mostBought.ticker}`} label="Most-bought stock" picture={<Logo ticker={mostBought.ticker} size="w-11 h-11" />} title={mostBought.ticker} detail={`Bought by ${mostBought.members} ${mostBought.members === 1 ? "member" : "members"}`} />}
        {slowest && <Tile href={`/filing/${slowest.filing.docId}`} label="Slowest filing (under a year)" picture={<Face id={slowest.person.bioguideId} name={slowest.person.name} party={slowest.person.party} />} title={`${daysToFile(slowest)} days`} detail={slowest.person.name} />}
      </div>
    </section>
  );
}
