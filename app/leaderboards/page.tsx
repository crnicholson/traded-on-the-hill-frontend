import type { Metadata } from "next";
import type { ReactNode } from "react";
import Coverage from "@/components/Coverage";
import HoverLink from "@/components/HoverLink";
import PageShell from "@/components/PageShell";
import { Face, Logo } from "@/components/Picture";
import { panel } from "@/components/Profile";
import { plainDate } from "@/lib/format";
import { loadInsight, type Leaderboards, type Mover } from "@/lib/insights";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Congress trading leaderboards", description: "The most active members, the most widely traded stocks and the biggest moves since members bought." };

function Board({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className={panel}>
      <h2 className="text-sm font-medium">{title}</h2>
      {note && <p className="text-xs text-zinc-500">{note}</p>}
      <ol className="mt-1 divide-y divide-zinc-800/70">{children}</ol>
    </section>
  );
}

function Row({ href, picture, name, detail, value }: { href: string; picture: ReactNode; name: string; detail: string; value: ReactNode }) {
  return (
    <li>
      <HoverLink href={href} className="flex items-center gap-3 py-2.5">
        {picture}
        <span className="min-w-0 flex-1"><span className="block truncate font-medium">{name}</span><span className="block text-xs text-zinc-500">{detail}</span></span>
        <span className="text-sm font-semibold tabular-nums">{value}</span>
      </HoverLink>
    </li>
  );
}

function Movers({ title, list }: { title: string; list: Mover[] }) {
  return (
    <Board title={title} note="Stock price change since the earliest buy in the last six months. Not anyone's profit.">
      {list.map((mover) => (
        <Row key={mover.ticker} href={`/stock/${mover.ticker}`} picture={<Logo ticker={mover.ticker} />} name={mover.ticker}
          detail={`${mover.member.name} bought ${plainDate(mover.date)}`}
          value={<span className={mover.change < 0 ? "text-red-400" : "text-emerald-400"}>{mover.change > 0 ? "+" : ""}{Math.round(mover.change * 100)}%</span>} />
      ))}
    </Board>
  );
}

export default async function LeaderboardsPage() {
  const data = await loadInsight<Leaderboards>("leaderboards");
  return (
    <PageShell title="Leaderboards" intro="Based on House and Senate filings since 2020, including spouse and dependent holdings." info={<Coverage />}>
      {!data ? <p className="text-sm text-zinc-500">Leaderboards are unavailable right now.</p> : <>
        {!data.moversPending && <>
          <Movers title="Biggest gains since a member bought" list={data.up} />
          <Movers title="Biggest drops since a member bought" list={data.down} />
        </>}
        {data.late && <Board title="Latest filings of all time" note="Longest gap between a trade and its report, one per member. The legal limit is 45 days. Dates are as the filer wrote them.">
          {data.late.map((late) => <Row key={late.id} href={`/filing/${late.docId}`} picture={<Face id={late.id} name={late.name} party={late.party} />} name={late.name} detail={`${late.asset} · traded ${plainDate(late.tradeDate)}, filed ${plainDate(late.filingDate)}`} value={`${late.days.toLocaleString("en-US")} days`} />)}
        </Board>}
        <Board title="Most active members">
          {data.members.map((member) => <Row key={member.id} href={`/member/${member.id}`} picture={<Face id={member.id} name={member.name} party={member.party} />} name={member.name} detail={`${member.buys.toLocaleString("en-US")} buys · ${member.sells.toLocaleString("en-US")} sells`} value={member.trades.toLocaleString("en-US")} />)}
        </Board>
        <Board title="Most widely traded stocks" note="Ranked by how many members traded them.">
          {data.stocks.map((stock) => <Row key={stock.ticker} href={`/stock/${stock.ticker}`} picture={<Logo ticker={stock.ticker} />} name={stock.ticker} detail={stock.name} value={`${stock.members} members`} />)}
        </Board>
      </>}
    </PageShell>
  );
}
