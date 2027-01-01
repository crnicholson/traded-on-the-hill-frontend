import { notFound } from "next/navigation";
import { currentTradeDate, summarizeFilingLag, summarizeTrades } from "@/lib/analytics";
import { isTicker } from "@/lib/format";
import { getTrades } from "@/lib/getTrades";
import { loadFace, loadLogo, partyColor, previewCard } from "@/lib/previewCard";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "A member of Congress's photo, number of reported trades and most traded stocks";

export const revalidate = 3600;
export function generateStaticParams() {
  return [];
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trades = /^[A-Z]\d{6}$/.test(id) ? await getTrades("bioguideId", id) : [];
  if (!trades.length) notFound();
  const { person } = trades[0];
  const today = currentTradeDate();
  const summary = summarizeTrades(trades, today);
  const lag = summarizeFilingLag(trades, today).median;
  const stocks = summary.stocks.filter((stock) => isTicker(stock.key)).slice(0, 3);
  const [face, ...logos] = await Promise.all([loadFace(id), ...stocks.map((stock) => loadLogo(stock.key))]);
  return previewCard({
    picture: { src: face, fallback: person.name.split(" ").filter(Boolean).map((word) => word[0]).slice(0, 2).join(""), ring: partyColor(person.party) },
    title: person.name,
    subtitle: [person.party, person.state].filter(Boolean).join(", "),
    stats: [
      { label: trades.length === 1 ? "reported trade" : "reported trades", value: trades.length.toLocaleString("en-US") },
      { label: summary.tickerCount === 1 ? "stock" : "different stocks", value: summary.tickerCount.toLocaleString("en-US") },
      ...(lag === null ? [] : [{ label: "typical days to file", value: String(Math.round(lag)) }]),
    ],
    rowLabel: "Most traded",
    row: stocks.map((stock, i) => ({ src: logos[i], fallback: stock.key.slice(0, 2), label: stock.key })),
  });
}
