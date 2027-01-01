"use client";

import { useSyncExternalStore } from "react";
import { THEMES, THEME_KEY } from "@/lib/themes";

// The theme lives on <html data-theme>, so every selector stays in step.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

export default function ThemeSelect() {
  const theme = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme ?? "dark", () => "dark");

  function choose(next: string) {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage is blocked; the theme still applies to this visit.
    }
  }

  return (
    <select aria-label="Theme" value={theme} onChange={(event) => choose(event.target.value)} className="bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs rounded px-2 py-1 cursor-pointer">
      {THEMES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
    </select>
  );
}
