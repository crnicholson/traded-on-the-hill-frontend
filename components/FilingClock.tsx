"use client";

import { useMemo, useState, type PointerEvent } from "react";
import { DEADLINE, LAST_DAY, filingClock } from "@/lib/charts";
import type { Trade } from "@/lib/types";

const reports = (count: number) => `${count.toLocaleString("en-US")} ${count === 1 ? "report" : "reports"}`;

export default function FilingClock({ trades }: { trades: Trade[] }) {
  const { days, late, beyond, total } = useMemo(() => filingClock(trades), [trades]);
  const [active, setActive] = useState<number | null>(null);
  if (!total) return null;
  const max = Math.max(1, ...days);
  const at = (day: number) => `${day / (LAST_DAY + 1) * 100}%`;

  function track(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    setActive(Math.max(0, Math.min(LAST_DAY, Math.floor((event.clientX - box.left) / box.width * (LAST_DAY + 1)))));
  }

  return (
    <section>
      <h2 className="text-xl font-semibold tracking-tight text-balance">{late ? `${(late / total * 100).toFixed(late / total < 0.1 ? 1 : 0)}% of reports missed the ${DEADLINE}-day deadline` : `Every report met the ${DEADLINE}-day deadline`}</h2>
      <p className="mt-1 max-w-[70ch] text-sm text-zinc-400">
        How old the oldest trade in each report was on the day it was filed, using the dates filers wrote.{beyond > 0 && ` Another ${reports(beyond)} came in after more than ${LAST_DAY} days, past the edge of this chart.`}
      </p>
      <p className="mt-4 h-5 text-sm text-zinc-300">{active !== null && <><strong className="text-zinc-100">{reports(days[active])}</strong> filed after {active} {active === 1 ? "day" : "days"}</>}</p>
      <div
        role="img"
        aria-label={`Reports by days to file. ${total - late} were filed within ${DEADLINE} days and ${late} later, including ${beyond} after more than ${LAST_DAY} days.`}
        className="relative mt-2 h-52 touch-pan-y border-b border-zinc-700"
        onPointerMove={track} onPointerDown={track} onPointerLeave={() => setActive(null)}
      >
        <div className="flex h-full items-end gap-px sm:gap-[2px]">
          {days.map((count, day) => (
            <div key={day} className="flex-1 rounded-t-[2px] sm:rounded-t-[3px]" style={{ height: `${count / max * 100}%`, background: day > DEADLINE ? "var(--map-high)" : "var(--color-zinc-500)", opacity: active === null || active === day ? 1 : 0.5 }} />
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 border-l border-zinc-400" style={{ left: at(DEADLINE + 1) }}>
          <p className="absolute left-2 top-0 whitespace-nowrap text-xs text-zinc-300">Deadline<br /><span className="text-zinc-400">{reports(late)} after this</span></p>
        </div>
      </div>
      <div aria-hidden="true" className="relative mt-1.5 h-4 text-xs tabular-nums text-zinc-400">
        {[0, 15, 30, 45, 60, 75, 90].map((day) => <span key={day} className={`absolute whitespace-nowrap ${day === 0 ? "" : day === LAST_DAY ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: day === 0 ? 0 : day === LAST_DAY ? "100%" : at(day + 0.5) }}>{day === 0 ? "0 days" : day}</span>)}
      </div>
    </section>
  );
}
