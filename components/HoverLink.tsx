"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ComponentProps, type FocusEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { Face, Logo } from "./Picture";
import { fetchCard } from "@/lib/api";
import { plainDate } from "@/lib/format";
import type { Card } from "@/lib/insights";

const WIDTH = 256;
const HEIGHT = 180; // roughly, to decide whether the card goes above or below
const DELAY = 300;

// A link to a member or stock page that shows a summary when hovered or focused.
export default function HoverLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const [card, setCard] = useState<Card | null>(null);
  const [position, setPosition] = useState<{ left: number; top?: number; bottom?: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function hide() {
    clearTimeout(timer.current);
    setPosition(null);
  }

  function show(link: HTMLElement) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const box = link.getBoundingClientRect();
      const left = Math.max(8, Math.min(box.left, window.innerWidth - WIDTH - 8));
      setPosition(box.bottom + HEIGHT > window.innerHeight ? { left, bottom: window.innerHeight - box.top + 6 } : { left, top: box.bottom + 6 });
      fetchCard(href).then(setCard);
    }, DELAY);
  }

  // The card is fixed in place, so it closes once the page moves under it.
  useEffect(() => {
    if (!position) return;
    window.addEventListener("scroll", hide, true);
    return () => window.removeEventListener("scroll", hide, true);
  }, [position]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const member = href.startsWith("/member/");
  return (
    <>
      <Link
        href={href}
        {...props}
        // Touch screens have no hover; a tap just follows the link.
        onPointerEnter={(event: PointerEvent<HTMLAnchorElement>) => { if (event.pointerType === "mouse") show(event.currentTarget); }}
        onPointerLeave={hide}
        onFocus={(event: FocusEvent<HTMLAnchorElement>) => { if (event.currentTarget.matches(":focus-visible")) show(event.currentTarget); }}
        onBlur={hide}
        onClick={hide}
      />
      {position && card && createPortal(
        <div role="tooltip" style={{ ...position, width: WIDTH }} className="fixed z-50 pointer-events-none rounded-lg border border-zinc-700 bg-(--surface) p-3 shadow-xl text-left">
          <div className="flex items-center gap-3">
            {member ? <Face id={href.slice("/member/".length)} name={card.name} party={card.party ?? null} /> : <Logo ticker={card.ticker ?? null} size="w-11 h-11" />}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-zinc-100">{member ? card.name : card.ticker}</p>
              <p className="truncate text-xs text-zinc-500">{member ? [card.party, card.state].filter(Boolean).join(" · ") : card.name}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-zinc-300">
            {card.trades.toLocaleString("en-US")} trades · <span className="text-emerald-400">{card.buys.toLocaleString("en-US")} buys</span> · <span className="text-red-400">{card.sells.toLocaleString("en-US")} sells</span>
          </p>
          {!member && <p className="text-xs text-zinc-400">Traded by {card.members} {card.members === 1 ? "member" : "members"}</p>}
          {card.top.length > 0 && <p className="truncate text-xs text-zinc-400">{member ? "Most traded: " : "Most active: "}{card.top.join(", ")}</p>}
          <p className="text-xs text-zinc-500">Last trade {plainDate(card.last)}</p>
        </div>,
        document.body,
      )}
    </>
  );
}
