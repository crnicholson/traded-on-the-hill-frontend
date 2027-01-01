import type { Trade } from "./types";

export interface MemberRef { id: string; name: string; party: string | null; state: string | null }
export interface StockRef { ticker: string; name: string }
export interface Counts { trades: number; buys: number; sells: number; members: number }
export interface Mover extends StockRef { date: string; change: number; member: MemberRef }
export interface Late extends MemberRef { days: number; tradeDate: string; filingDate: string; asset: string; docId: string }
export interface Card extends Counts { name: string; ticker?: string; party?: string | null; state?: string | null; top: string[]; last: string }
export interface Leaderboards {
  late?: Late[];
  members: (MemberRef & Counts)[];
  stocks: (StockRef & Counts)[];
  up: Mover[];
  down: Mover[];
  moversPending: boolean;
}
export interface Overlaps {
  since: string;
  total: number;
  pending: number;
  matches: { trade: Trade; committee: string; industry: string }[];
}
export interface SearchIndex { members: MemberRef[]; stocks: StockRef[] }

// Server-side only. Rebuilt every minute, so figures the API is still working
// out show up soon after they're ready.
export async function loadInsight<T>(name: "leaderboards" | "overlaps"): Promise<T | null> {
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
  try {
    const res = await fetch(`${base}/api/${name}`, { next: { revalidate: 60 } });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}
