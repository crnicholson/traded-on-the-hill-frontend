import { notFound } from "next/navigation";
import { currentTradeDate, summarizeTrades } from "@/lib/analytics";
import { isTicker } from "@/lib/format";
import { getTrades } from "@/lib/getTrades";
import { loadFace, loadLogo, partyColor, previewCard } from "@/lib/previewCard";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "How many members of Congress reported trading a stock, with the most active members";

export const revalidate = 3600;
export function generateStaticParams() {
  return [];
}

export default async function Image({ params }: { params: Promise<{ ticker: string }> }) {
  const { ticker } = await params;
  const trades = isTicker(ticker) ? await getTrades("ticker", ticker) : [];
  if (!trades.length) notFound();
  const summary = summarizeTrades(trades, currentTradeDate());
  const people = new Map(trades.map((trade) => [trade.person.bioguideId || trade.person.name, trade.person]));
  const members = summary.members.slice(0, 3).map((member) => people.get(member.key)!);
  const [logo, ...faces] = await Promise.all([loadLogo(ticker), ...members.map((person) => person.bioguideId ? loadFace(person.bioguideId) : null)]);
  const name = trades[0].asset.name;
  return previewCard({
    picture: { src: logo, fallback: ticker.split(/[.-]/)[0].slice(0, 4) },
    title: `Who in Congress traded ${ticker}?`,
    subtitle: name.length > 46 ? `${name.slice(0, 45).trim()}…` : name,
    stats: [
      { label: summary.memberCount === 1 ? "member" : "members", value: summary.memberCount.toLocaleString("en-US") },
      { label: summary.totals.buy === 1 ? "buy" : "buys", value: summary.totals.buy.toLocaleString("en-US"), color: "#34d399" },
      { label: summary.totals.sell === 1 ? "sell" : "sells", value: summary.totals.sell.toLocaleString("en-US"), color: "#f87171" },
    ],
    rowLabel: "Most active",
    row: members.map((person, i) => ({ src: faces[i], fallback: person.name[0], ring: partyColor(person.party), label: person.lastName || person.name })),
  });
}
