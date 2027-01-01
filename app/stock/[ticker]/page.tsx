import HoverLink from "@/components/HoverLink";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Face, Logo } from "@/components/Picture";
import Profile, { panel } from "@/components/Profile";
import { currentTradeDate, summarizeTrades } from "@/lib/analytics";
import { isTicker } from "@/lib/format";
import { getTrades } from "@/lib/getTrades";

type Props = { params: Promise<{ ticker: string }> };

export const revalidate = 3600;
export function generateStaticParams() {
  return [];
}

const load = async (ticker: string) => isTicker(ticker) ? getTrades("ticker", ticker) : [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ticker } = await params;
  const title = `Who in Congress traded ${ticker}?`;
  const description = `Members' reported buys and sells of ${ticker}.`;
  return { title, description, openGraph: { title, description, url: `/stock/${ticker}`, siteName: "Traded on the Hill", type: "website" }, twitter: { card: "summary_large_image", title, description } };
}

export default async function StockPage({ params }: Props) {
  const { ticker } = await params;
  const trades = await load(ticker);
  if (!trades.length) notFound();
  const summary = summarizeTrades(trades, currentTradeDate());
  const people = new Map(trades.map((trade) => [trade.person.bioguideId || trade.person.name, trade.person]));
  return (
    <Profile
      picture={<Logo ticker={ticker} size="w-16 h-16" />}
      title={`Who in Congress traded ${ticker}?`}
      subtitle={trades[0].asset.name}
      stats={[{ label: "Members", value: String(summary.memberCount) }, { label: "Buys", value: summary.totals.buy.toLocaleString("en-US") }, { label: "Sells", value: summary.totals.sell.toLocaleString("en-US") }]}
      months={summary.timeline}
      trades={trades}
      who
    >
      <section className={panel}>
        <h2 className="text-sm font-medium">Most active members</h2>
        <ul className="divide-y divide-zinc-800/70">
          {summary.members.slice(0, 10).map((member) => {
            const person = people.get(member.key)!;
            return (
              <li key={member.key} className="flex items-center gap-3 py-3">
                <Face id={person.bioguideId} name={person.name} party={person.party} />
                {person.bioguideId ? <HoverLink href={`/member/${person.bioguideId}`} className="flex-1 hover:underline">{person.name}</HoverLink> : <span className="flex-1">{person.name}</span>}
                <span className="text-xs tabular-nums"><span className="text-emerald-400">{member.buy} bought</span> · <span className="text-red-400">{member.sell} sold</span></span>
              </li>
            );
          })}
        </ul>
      </section>
    </Profile>
  );
}
