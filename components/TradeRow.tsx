import Link from "next/link";
import SinceTrade from "./SinceTrade";
import { Logo } from "./Picture";
import { tradeVerb } from "@/lib/filings";
import { isTicker, plainDate, shortAmount } from "@/lib/format";
import type { Trade } from "@/lib/types";

// One trade. `who` adds the member's name, for pages that mix members.
export default function TradeRow({ trade, who = false }: { trade: Trade; who?: boolean }) {
  const { category, tradeDate, amount } = trade.transaction;
  const { ticker, name } = trade.asset;
  const color = category === "buy" ? "text-emerald-400" : category === "sell" ? "text-red-400" : "text-zinc-400";
  return (
    <li className="flex items-center gap-3 py-3">
      <Logo ticker={isTicker(ticker) ? ticker : null} size="w-9 h-9" />
      <div className="min-w-0 flex-1">
        <p className="flex items-baseline gap-2 min-w-0">
          <span className={`text-xs font-semibold uppercase tracking-wide ${color}`}>{tradeVerb(trade)}</span>
          {isTicker(ticker) ? <Link href={`/stock/${ticker}`} className="text-lg font-bold tracking-tight text-white hover:underline">{ticker}</Link> : <span className="truncate text-sm text-zinc-200" title={name}>{name}</span>}
        </p>
        <p className="truncate text-xs text-zinc-500" title={name}>
          {who && trade.person.name + " · "}{plainDate(tradeDate)}{isTicker(ticker) && ` · ${name}`}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-base font-semibold tabular-nums text-zinc-100" title={amount}>{shortAmount(amount)}</p>
        <SinceTrade trade={trade} />
      </div>
    </li>
  );
}
