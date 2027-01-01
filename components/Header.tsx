"use client";

import StatusBadge from "./StatusBadge";
import ThemeSelect from "./ThemeSelect";
import Search from "./Search";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IS_STATIC_MODE } from "@/lib/config";

export type AppTab = "latest" | "insights" | "trades" | "explorer";

interface HeaderProps {
  activeTab: AppTab | null;
  onTabChange: (tab: AppTab) => void;
}

export default function Header({ activeTab, onTabChange }: HeaderProps) {
  const pathname = usePathname();
  const pageLink = (href: string) => `px-3 py-1 text-xs rounded ${pathname === href ? "bg-zinc-800 text-white" : "text-zinc-400"}`;
  return (
    <header className="site-header border-b border-zinc-800 px-4 sm:px-6 min-h-12 py-2 flex flex-wrap gap-3 items-center justify-between shrink-0">
      <div className="flex items-center gap-3 sm:gap-5 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-white font-semibold text-sm tracking-tight">Traded on the Hill</span>
          <span className="hidden sm:inline text-zinc-700 text-xs">·</span>
          <span className="hidden sm:inline text-zinc-500 text-xs font-mono">US Congress</span>
        </div>
        <nav className="flex gap-0.5" aria-label="Main navigation">
          <button
            onClick={() => onTabChange("latest")}
            aria-current={activeTab === "latest" ? "page" : undefined}
            className={`px-3 py-1 text-xs rounded cursor-pointer ${activeTab === "latest" ? "bg-zinc-800 text-white" : "text-zinc-400"}`}
          >
            Latest
          </button>
          <button
            onClick={() => onTabChange("insights")}
            aria-current={activeTab === "insights" ? "page" : undefined}
            className={`px-3 py-1 text-xs rounded cursor-pointer ${activeTab === "insights" ? "bg-zinc-800 text-white" : "text-zinc-400"}`}
          >
            Charts
          </button>
          <button
            onClick={() => onTabChange("trades")}
            aria-current={activeTab === "trades" ? "page" : undefined}
            className={`px-3 py-1 text-xs rounded cursor-pointer ${activeTab === "trades" ? "bg-zinc-800 text-white" : "text-zinc-500"}`}
          >
            Trades
          </button>
          {!IS_STATIC_MODE && (
            <>
              <Link href="/leaderboards" aria-current={pathname === "/leaderboards" ? "page" : undefined} className={pageLink("/leaderboards")}>Leaderboards</Link>
              <Link href="/conflicts" aria-current={pathname === "/conflicts" ? "page" : undefined} className={pageLink("/conflicts")}>Committees</Link>
            </>
          )}
          {!IS_STATIC_MODE && (
            <button
            onClick={() => onTabChange("explorer")}
            aria-current={activeTab === "explorer" ? "page" : undefined}
            className={`px-3 py-1 text-xs rounded cursor-pointer ${activeTab === "explorer" ? "bg-zinc-800 text-white" : "text-zinc-500"}`}
          >
            API Explorer
          </button>
          )}
        </nav>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Search align="left" />
        <StatusBadge />
        <ThemeSelect />
      </div>
    </header>
  );
}
