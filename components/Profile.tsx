import ThemeSelect from "./ThemeSelect";
import Link from "next/link";
import type { ReactNode } from "react";
import TradeRow from "./TradeRow";
import type { summarizeTrades } from "@/lib/analytics";
import { plainDate } from "@/lib/format";
import type { Trade } from "@/lib/types";

const RECENT = 40;
export const panel = "rounded-lg border border-zinc-800 bg-(--surface) p-4 sm:p-5";

function Timeline({ months }: { months: ReturnType<typeof summarizeTrades>["timeline"] }) {
  const shown = months.slice(-24);
  const max = Math.max(1, ...shown.map((month) => month.buy + month.sell));
  const label = (key: string) => plainDate(`${key}-01`).replace(" 1,", "");
  if (!shown.length) return null;
  return (
    <section className={panel}>
      <h2 className="text-sm font-medium">Buys and sells over time</h2>
      <div className="mt-4 flex h-32 items-end gap-1">
        {shown.map((month) => (
          <div key={month.key} className="flex-1 max-w-8 h-full flex flex-col justify-end" title={`${label(month.key)}: ${month.buy} buys, ${month.sell} sells`}>
            <div className="bg-red-400" style={{ height: `${month.sell / max * 100}%` }} />
            <div className="bg-emerald-400" style={{ height: `${month.buy / max * 100}%` }} />
          </div>
        ))}
      </div>
      <p className="mt-2 flex justify-between text-[11px] text-zinc-500"><span>{label(shown[0].key)}</span><span><span className="text-emerald-400">■</span> Buys <span className="ml-2 text-red-400">■</span> Sells</span><span>{label(shown[shown.length - 1].key)}</span></p>
    </section>
  );
}

export default function Profile({ picture, title, subtitle, stats, children, months, trades, who = false }: {
  picture: ReactNode; title: string; subtitle: string; stats: { label: string; value: string }[]; children: ReactNode;
  months: ReturnType<typeof summarizeTrades>["timeline"]; trades: Trade[]; who?: boolean;
}) {
  return (
    <main className="w-full max-w-2xl mx-auto px-4 py-6 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <Link href="/" className="text-xs text-zinc-400 hover:text-white">← Latest filings</Link>
        <ThemeSelect />
      </div>
      <header className="flex items-center gap-4">
        {picture}
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-zinc-400">{subtitle}</p>
        </div>
      </header>
      <dl className="grid grid-cols-3 gap-2">
        {stats.map((stat) => <div key={stat.label} className={panel}><dt className="text-[11px] text-zinc-500">{stat.label}</dt><dd className="mt-1 text-xl font-bold tabular-nums">{stat.value}</dd></div>)}
      </dl>
      {children}
      <Timeline months={months} />
      <section className={panel}>
        <h2 className="text-sm font-medium">Recent trades</h2>
        <ul className="divide-y divide-zinc-800/70">{trades.slice(0, RECENT).map((trade) => <TradeRow key={trade.id} trade={trade} who={who} />)}</ul>
        {trades.length > RECENT && <p className="pt-2 text-xs text-zinc-500">Showing the newest {RECENT} of {trades.length.toLocaleString("en-US")}.</p>}
      </section>
      <p className="text-xs text-zinc-500">U.S. House periodic transaction reports, including spouse and dependent holdings. “% since” is the stock’s price change since the trade date, not anyone’s profit.</p>
    </main>
  );
}
