"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { partyLean, type Lean } from "@/lib/charts";
import type { Trade } from "@/lib/types";

const FEWEST = 30;
const GAP = 2;
const AXIS = 40; // room for the labels above the bubbles

interface Bubble extends Lean { x: number; y: number; r: number }

// Places the biggest bubbles first, each at its true horizontal position and as
// near the middle line as it fits.
function pack(stocks: Lean[], width: number) {
  const reach = Math.max(1, ...stocks.map((stock) => Math.abs(stock.ratio)));
  const most = Math.max(1, ...stocks.map((stock) => stock.democrats + stock.republicans));
  const largest = Math.max(25, Math.min(32, width / 24));
  const half = width / 2 - largest;
  const placed: Bubble[] = [];
  for (const stock of stocks) {
    const r = Math.max(13, Math.sqrt((stock.democrats + stock.republicans) / most) * largest);
    const x = width / 2 + stock.ratio / reach * half;
    const fits = (y: number) => placed.every((other) => Math.hypot(other.x - x, other.y - y) >= other.r + r + GAP);
    let y = 0;
    for (let step = 0; !fits(y); step += 1) y = (step % 2 ? -1 : 1) * Math.ceil((step + 1) / 2) * 2;
    placed.push({ ...stock, x, y, r });
  }
  const top = Math.min(0, ...placed.map((bubble) => bubble.y - bubble.r));
  const bottom = Math.max(0, ...placed.map((bubble) => bubble.y + bubble.r));
  return { bubbles: placed.map((bubble) => ({ ...bubble, y: bubble.y - top + AXIS })), height: bottom - top + AXIS + 4, step: half / reach };
}

function color(ratio: number) {
  const strength = Math.min(1, Math.abs(ratio) / 0.8) * 100;
  return `color-mix(in oklab, var(${ratio < 0 ? "--color-blue-400" : "--color-red-400"}) ${strength}%, var(--color-zinc-500))`;
}

// "Chevron Corporation Common Stock" -> "Chevron"
const company = (stock: Lean) => stock.name.split(/,|\(| - |\s(?:&|inc|corp|corporation|company|co|plc|ltd|common|class|new)\b/i)[0].trim() || stock.ticker;

function describe({ ratio }: Lean) {
  const times = 2 ** Math.abs(ratio);
  if (times < 1.1) return "About equally popular in both parties";
  return `${ratio < 0 ? "Democrats" : "Republicans"} ${times >= 3.95 ? "at least 4" : times.toFixed(1)}× as likely to trade it`;
}

export default function PartyLean({ trades }: { trades: Trade[] }) {
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);

  const narrow = width < 640;
  const { democrats, republicans, stocks } = useMemo(() => partyLean(trades, narrow ? FEWEST : 45), [trades, narrow]);
  const { bubbles, height, step } = useMemo(() => pack(stocks, Math.max(width, 280)), [stocks, width]);
  const shown = bubbles.find((bubble) => bubble.ticker === active);
  // Phones show fewer stocks, so the headline only uses the ones every screen shows.
  const sorted = stocks.slice(0, FEWEST).sort((a, b) => a.ratio - b.ratio);
  const left = sorted[0];
  const right = sorted[sorted.length - 1];

  return (
    <section>
      <h2 className="text-xl font-semibold tracking-tight text-balance">
        {left?.ratio < 0 && right?.ratio > 0 ? `Democrats lean toward ${company(left)}, Republicans toward ${company(right)}` : "Which stocks each party favors"}
      </h2>
      <p className="mt-1 max-w-[70ch] text-sm text-zinc-400">
        {stocks.length ? `${stocks.length === 1 ? "The one stock that matches" : `The ${stocks.length} stocks traded by the most members`}. Further from the middle means one party’s members are likelier to trade it, buying or selling. Bigger means more members.` : "This compares the two parties, so it needs stocks traded by at least five members across both. Try removing a filter."}
      </p>
      <div ref={frame} className="relative mt-5" style={{ height: stocks.length ? height : 0 }}>
        {width > 0 && stocks.length > 0 && <>
          {[-1, 0, 1].map((tick) => (
            <div key={tick} aria-hidden="true" className="absolute inset-y-0 border-l border-zinc-800" style={{ left: width / 2 + tick * step }}>
              <span className={`absolute top-0 whitespace-nowrap bg-background text-xs text-zinc-400 ${tick < 0 ? "left-0 pr-2" : tick > 0 ? "right-0 pl-2 text-right" : "-translate-x-1/2 px-2"}`}>
                {tick === 0 ? "Even" : <><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: color(tick) }} />{narrow ? (tick < 0 ? "Dem. 2×" : "Rep. 2×") : `${tick < 0 ? "Democrats" : "Republicans"} 2× as likely`}</>}
              </span>
            </div>
          ))}
          {bubbles.map((bubble) => (
            <Link
              key={bubble.ticker}
              href={`/stock/${bubble.ticker}`}
              prefetch={false}
              aria-label={`${bubble.ticker}: ${describe(bubble)}. ${bubble.democrats} Democrats, ${bubble.republicans} Republicans.`}
              className="absolute grid place-items-center rounded-full border-2 font-semibold hover:z-10 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-200"
              style={{
                left: bubble.x - bubble.r, top: bubble.y - bubble.r, width: bubble.r * 2, height: bubble.r * 2,
                borderColor: color(bubble.ratio),
                background: `color-mix(in oklab, ${color(bubble.ratio)} ${active === bubble.ticker ? 50 : 22}%, var(--background))`,
                color: "var(--color-zinc-100)", textDecoration: "none",
                fontSize: Math.min(15, (bubble.r * 2 - 7) / (bubble.ticker.length * 0.72)),
              }}
              onPointerEnter={() => setActive(bubble.ticker)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(bubble.ticker)}
              onBlur={() => setActive(null)}
            >
              {bubble.ticker}
            </Link>
          ))}
          {shown && (
            <div aria-hidden="true" className="pointer-events-none absolute z-20 w-60 rounded-lg border border-zinc-700 bg-(--surface) p-3 text-xs text-zinc-400 shadow-xl"
              style={{ left: Math.max(0, Math.min(width - 240, shown.x - 120)), ...(shown.y > height / 2 ? { bottom: height - shown.y + shown.r + 8 } : { top: shown.y + shown.r + 8 }) }}>
              <p className="truncate text-sm font-semibold text-zinc-100">{shown.name}</p>
              <p className="mt-0.5 text-zinc-300">{describe(shown)}</p>
              <p className="mt-2">{shown.democrats} of {democrats} Democrats</p>
              <p>{shown.republicans} of {republicans} Republicans</p>
              {shown.ticker === "META" && <p className="mt-2">Includes trades under its old ticker, FB.</p>}
            </div>
          )}
        </>}
      </div>
    </section>
  );
}
