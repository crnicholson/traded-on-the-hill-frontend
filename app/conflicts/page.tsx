import type { Metadata } from "next";
import Info from "@/components/Info";
import PageShell from "@/components/PageShell";
import TradeRow from "@/components/TradeRow";
import { panel } from "@/components/Profile";
import { plainDate } from "@/lib/format";
import { loadInsight, type Overlaps } from "@/lib/insights";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Trades in industries members oversee", description: "Members' reported stock trades in industries their committees oversee." };

export default async function ConflictsPage() {
  const data = await loadInsight<Overlaps>("overlaps");
  return (
    <PageShell title="Committee overlaps" intro="Stock trades in an industry that one of the member's committees oversees." info={<Info label="How to read this">
        An overlap is not evidence of wrongdoing or of inside knowledge. The trade may be a spouse&apos;s, or made by an outside manager. The matching is
        automatic and rough: industries come from Yahoo Finance, and committee seats are today&apos;s{data && `, so only trades since ${plainDate(data.since)} are checked`}.
    </Info>}>
      {!data ? <p className="text-sm text-zinc-500">Committee data is unavailable right now.</p> : <>
        <p className="text-sm text-zinc-400">{data.total.toLocaleString("en-US")} matching trades{data.total > data.matches.length && `, newest ${data.matches.length} shown`}.</p>
        <ul className={`${panel} divide-y divide-zinc-800/70`}>
          {data.matches.map(({ trade, committee, industry }) => (
            <li key={trade.id}>
              <p className="pt-3 text-xs text-zinc-500">Sits on <strong className="text-zinc-300">{committee}</strong> · {industry}</p>
              <ul><TradeRow trade={trade} who /></ul>
            </li>
          ))}
        </ul>
      </>}
    </PageShell>
  );
}
