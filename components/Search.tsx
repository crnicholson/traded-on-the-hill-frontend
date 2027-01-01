"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { fetchSearchIndex } from "@/lib/api";
import { IS_STATIC_MODE } from "@/lib/config";
import type { SearchIndex } from "@/lib/insights";

interface Result { href: string; label: string; detail: string }

function match(index: SearchIndex, text: string): Result[] {
  const query = text.trim().toLowerCase();
  if (!query) return [];
  const stocks = index.stocks
    .filter((stock) => stock.ticker.toLowerCase().startsWith(query) || (query.length > 2 && stock.name.toLowerCase().includes(query)))
    .sort((a, b) => Number(b.ticker.toLowerCase() === query) - Number(a.ticker.toLowerCase() === query))
    .slice(0, 5)
    .map((stock) => ({ href: `/stock/${stock.ticker}`, label: stock.ticker, detail: stock.name }));
  const members = index.members
    .filter((member) => member.name.toLowerCase().includes(query))
    .slice(0, 5)
    .map((member) => ({ href: `/member/${member.id}`, label: member.name, detail: [member.party, member.state].filter(Boolean).join(" · ") }));
  return [...members, ...stocks];
}

export default function Search({ align = "right" }: { align?: "left" | "right" }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  if (IS_STATIC_MODE) return null;

  const results = index ? match(index, text) : [];
  const go = (result: Result) => { setOpen(false); setText(""); router.push(result.href); };

  return (
    <div className="relative">
      <input
        type="search"
        role="combobox"
        aria-label="Search members and stocks"
        aria-expanded={open && results.length > 0}
        aria-controls="search-results"
        placeholder="Search name or ticker"
        value={text}
        onFocus={() => { setOpen(true); fetchSearchIndex().then(setIndex).catch(() => {}); }}
        onBlur={() => setOpen(false)}
        onChange={(event) => { setText(event.target.value); setSelected(0); setOpen(true); }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") { event.preventDefault(); setSelected(Math.min(selected + 1, results.length - 1)); }
          if (event.key === "ArrowUp") { event.preventDefault(); setSelected(Math.max(selected - 1, 0)); }
          if (event.key === "Enter" && results[selected]) go(results[selected]);
          if (event.key === "Escape") setOpen(false);
        }}
        className="w-44 max-w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1 text-xs text-zinc-200 placeholder-zinc-500"
      />
      {open && results.length > 0 && (
        <ul id="search-results" role="listbox" className={`absolute ${align === "left" ? "left-0" : "right-0"} z-50 mt-1 w-64 max-w-[80vw] rounded border border-zinc-700 bg-(--surface) py-1 shadow-lg`}>
          {results.map((result, i) => (
            <li key={result.href} role="option" aria-selected={i === selected}
              // mousedown, so the click lands before the input loses focus
              onMouseDown={(event) => { event.preventDefault(); go(result); }}
              onMouseEnter={() => setSelected(i)}
              className={`cursor-pointer px-3 py-1.5 ${i === selected ? "bg-zinc-800" : ""}`}>
              <span className="block text-sm text-zinc-200">{result.label}</span>
              <span className="block truncate text-[11px] text-zinc-500">{result.detail}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
