import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("../lib/charts.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { accountOwners, filingClock, moneyBySize, partyLean } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

const trade = ({ member = "A", party = "Democrat", ticker = "AAPL", owner = "Self", docId = "1", ...transaction } = {}) =>
  ({ owner, person: { name: member, party }, asset: { ticker, name: ticker }, filing: { docId }, transaction });

test("party lean counts members once and adjusts for party size", () => {
  const trades = [];
  for (let i = 0; i < 4; i++) trades.push(trade({ member: `D${i}` }), trade({ member: `D${i}` }));
  for (let i = 0; i < 8; i++) trades.push(trade({ member: `R${i}`, party: "Republican", ticker: i < 4 ? "AAPL" : "XOM" }));
  const { democrats, republicans, stocks } = partyLean(trades, 10);
  assert.deepEqual([democrats, republicans], [4, 8]);
  assert.equal(stocks.length, 1); // XOM has too few members
  assert.equal(stocks[0].ratio, -1); // all Democrats, half of Republicans
  assert.deepEqual(partyLean([trade()], 10).stocks, []);
});

test("filing clock uses each report's oldest trade and skips amendments and bad dates", () => {
  const clock = filingClock([
    trade({ tradeDate: "2026-01-01", filingDate: "2026-02-15" }), // 45 days: on time
    trade({ tradeDate: "2026-02-01", filingDate: "2026-02-15" }),
    trade({ docId: "2", tradeDate: "2026-01-01", filingDate: "2026-02-16" }), // 46: late
    trade({ docId: "3", tradeDate: "2025-01-01", filingDate: "2026-01-01" }),
    trade({ docId: "4", tradeDate: "2025-01-01", filingDate: "2026-01-01", amended: true }),
    trade({ docId: "5", tradeDate: "2026-02-01", filingDate: "2026-01-01" }),
    trade({ docId: "6", tradeDate: "", filingDate: "2026-01-01" }),
  ]);
  assert.deepEqual([clock.total, clock.late, clock.beyond, clock.days[45], clock.days[46]], [3, 2, 1, 1, 1]);
});

test("money and account shares ignore unknown values", () => {
  const money = moneyBySize([trade({ amountMin: 1001 }), trade({ amountMin: 1000000 }), trade({ amountMin: null })]);
  assert.equal(money.bands[0].trades, 0.5);
  assert.equal(money.bands[5].dollars, 1000000 / 1001001);
  assert.equal(money.big.trades, 0.5);
  assert.equal(moneyBySize([]).dollars, 0);
  assert.deepEqual(accountOwners([trade(), trade({ owner: "SP" }), trade({ owner: "?" })]).map((o) => o.share), [0.5, 0.5, 0, 0]);
});
