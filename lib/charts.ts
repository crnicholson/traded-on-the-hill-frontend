import type { Trade } from "./types";

// Figures for the Charts page. Each one answers something the other pages don't.

const memberKey = (trade: Trade) => trade.person?.bioguideId || trade.person?.name;

export interface Lean {
  ticker: string;
  name: string;
  democrats: number;
  republicans: number;
  ratio: number; // log2 of how much likelier Republicans are to trade it; negative means Democrats
}

const MAX_RATIO = 2; // four times as likely; also stands in for "only one party"

// How each party's members split over the most widely traded stocks, adjusted
// for how many members of each party report trades at all.
export function partyLean(trades: Trade[], limit: number) {
  const parties = { D: new Set<string>(), R: new Set<string>() };
  const stocks = new Map<string, { name: string; D: Set<string>; R: Set<string> }>();
  for (const trade of trades) {
    const party = trade.person?.party?.[0];
    const member = memberKey(trade);
    if (!member || (party !== "D" && party !== "R")) continue;
    parties[party].add(member);
    // Facebook changed its ticker in 2022.
    const ticker = trade.asset?.ticker === "FB" ? "META" : trade.asset?.ticker;
    if (!ticker || !/^[A-Z][A-Z.\-]{0,9}$/.test(ticker)) continue;
    let stock = stocks.get(ticker);
    if (!stock) stocks.set(ticker, stock = { name: trade.asset.name, D: new Set(), R: new Set() });
    stock[party].add(member);
  }
  const democrats = parties.D.size;
  const republicans = parties.R.size;
  if (!democrats || !republicans) return { democrats, republicans, stocks: [] as Lean[] };
  const leans = [...stocks].map(([ticker, { name, D, R }]): Lean => ({
    ticker, name, democrats: D.size, republicans: R.size,
    ratio: Math.max(-MAX_RATIO, Math.min(MAX_RATIO, Math.log2((R.size / republicans) / (D.size / democrats)))),
  }));
  const size = (stock: Lean) => stock.democrats + stock.republicans;
  return {
    democrats, republicans,
    stocks: leans.filter((stock) => size(stock) >= 5).sort((a, b) => size(b) - size(a) || a.ticker.localeCompare(b.ticker)).slice(0, limit),
  };
}

export const DEADLINE = 45;
export const LAST_DAY = 90;

// Reports by the age of their oldest trade when filed. Amendments are left out:
// they restate trades that were already reported.
export function filingClock(trades: Trade[]) {
  const reports = new Map<string, number>();
  for (const trade of trades) {
    if (trade.transaction?.amended) continue;
    const age = (Date.parse(trade.transaction?.filingDate) - Date.parse(trade.transaction?.tradeDate)) / 86400000;
    if (!(age >= 0)) continue;
    reports.set(trade.filing.docId, Math.max(reports.get(trade.filing.docId) ?? 0, age));
  }
  const days = new Array<number>(LAST_DAY + 1).fill(0);
  let late = 0;
  let beyond = 0;
  for (const age of reports.values()) {
    if (age > DEADLINE) late += 1;
    if (age > LAST_DAY) beyond += 1;
    else days[age] += 1;
  }
  return { days, late, beyond, total: reports.size };
}

const SIZES = [
  { label: "$15K or less", from: 0 },
  { label: "$15K–50K", from: 15001 },
  { label: "$50K–100K", from: 50001 },
  { label: "$100K–250K", from: 100001 },
  { label: "$250K–1M", from: 250001 },
  { label: "$1M or more", from: 1000000 },
];
export const BIG_TRADE = 250001;

// Share of trades and of dollars in each size band. Filings give a range, so
// dollars use the bottom of it.
export function moneyBySize(trades: Trade[]) {
  const bands = SIZES.map(({ label }) => ({ label, trades: 0, dollars: 0 }));
  const big = { trades: 0, dollars: 0 };
  let count = 0;
  let dollars = 0;
  for (const trade of trades) {
    const amount = trade.transaction?.amountMin;
    if (typeof amount !== "number") continue;
    const band = bands[SIZES.findLastIndex(({ from }) => amount >= from)];
    if (!band) continue;
    band.trades += 1;
    band.dollars += amount;
    if (amount >= BIG_TRADE) { big.trades += 1; big.dollars += amount; }
    count += 1;
    dollars += amount;
  }
  const share = <T extends { trades: number; dollars: number }>(part: T) => ({ ...part, trades: count ? part.trades / count : 0, dollars: dollars ? part.dollars / dollars : 0 });
  return { bands: bands.map(share), big: share(big), dollars };
}

const OWNERS: [string, string][] = [["Self", "The member"], ["SP", "Spouse"], ["JT", "Joint account"], ["DC", "Dependent child"]];

export function accountOwners(trades: Trade[]) {
  const known = trades.filter((trade) => OWNERS.some(([code]) => code === trade.owner));
  return OWNERS.map(([code, label]) => {
    const count = known.filter((trade) => trade.owner === code).length;
    return { label, count, share: known.length ? count / known.length : 0 };
  });
}
