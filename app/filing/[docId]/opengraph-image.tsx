import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { personTag, tradeVerb } from "@/lib/filings";
import { getFiling } from "@/lib/getTrades";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "A member of Congress's trade filing";

export const revalidate = 3600;
export function generateStaticParams() {
  return [];
}

const SHOWN = 4;

export default async function Image({ params }: { params: Promise<{ docId: string }> }) {
  const trades = await getFiling((await params).docId);
  if (!trades.length) notFound();
  const first = trades[0];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0a0a0a", color: "#f4f4f5", padding: 64 }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 56 }}>{first.person.name}</div>
          <div style={{ fontSize: 28, color: "#a1a1aa" }}>{`${personTag(first)} · Filed ${first.transaction.filingDate}`}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {trades.slice(0, SHOWN).map((trade) => (
            <div key={trade.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 36 }}>
              <div style={{ display: "flex", gap: 24 }}>
                <span style={{ width: 170, color: trade.transaction.category === "buy" ? "#34d399" : trade.transaction.category === "sell" ? "#f87171" : "#a1a1aa" }}>{tradeVerb(trade).slice(0, 8)}</span>
                <span>{trade.asset.ticker || trade.asset.name.slice(0, 26)}</span>
              </div>
              <span>{trade.transaction.amount}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#a1a1aa" }}>
          <span>{trades.length > SHOWN ? `+ ${trades.length - SHOWN} more trades` : ""}</span>
          <span>tradedonthehill.crnicholson.com</span>
        </div>
      </div>
    ),
    size,
  );
}
