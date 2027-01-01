import HoverLink from "@/components/HoverLink";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Face, Logo } from "@/components/Picture";
import Profile, { panel } from "@/components/Profile";
import { currentTradeDate, summarizeFilingLag, summarizeTrades } from "@/lib/analytics";
import { isTicker } from "@/lib/format";
import { getTrades } from "@/lib/getTrades";

type Props = { params: Promise<{ id: string }> };

export const revalidate = 3600;
export function generateStaticParams() {
  return [];
}

const load = async (id: string) => /^[A-Z]\d{6}$/.test(id) ? getTrades("bioguideId", id) : [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const trades = await load((await params).id);
  if (!trades.length) return {};
  const { name, bioguideId } = trades[0].person;
  const title = `${name}'s reported trades`;
  const description = `Favorite stocks, trade timeline and filing delay for ${name}.`;
  return { title, description, openGraph: { title, description, url: `/member/${bioguideId}`, siteName: "Traded on the Hill", type: "website" }, twitter: { card: "summary_large_image", title, description } };
}

export default async function MemberPage({ params }: Props) {
  const trades = await load((await params).id);
  if (!trades.length) notFound();
  const { person } = trades[0];
  const today = currentTradeDate();
  const summary = summarizeTrades(trades, today);
  const lag = summarizeFilingLag(trades, today).median;
  const stocks = summary.stocks.filter((stock) => isTicker(stock.key)).slice(0, 6);
  return (
    <Profile
      picture={<Face id={person.bioguideId} name={person.name} party={person.party} size="w-20 h-20" />}
      title={person.name}
      subtitle={[person.party, person.state, person.district && `District ${person.district}`].filter(Boolean).join(" · ")}
      stats={[{ label: "Reported trades", value: trades.length.toLocaleString("en-US") }, { label: "Different stocks", value: summary.tickerCount.toLocaleString("en-US") }, { label: "Typical days to file", value: lag === null ? "—" : String(Math.round(lag)) }]}
      months={summary.timeline}
      trades={trades}
    >
      {stocks.length > 0 && (
        <section className={panel}>
          <h2 className="mb-3 text-sm font-medium">Favorite stocks</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {stocks.map((stock) => (
              <HoverLink key={stock.key} href={`/stock/${stock.key}`} className="flex items-center gap-3 rounded-lg border border-zinc-800 p-2.5 hover:border-zinc-600">
                <Logo ticker={stock.key} />
                <span><strong className="block">{stock.key}</strong><span className="text-xs text-zinc-500">{stock.total} {stock.total === 1 ? "trade" : "trades"}</span></span>
              </HoverLink>
            ))}
          </div>
        </section>
      )}
    </Profile>
  );
}
