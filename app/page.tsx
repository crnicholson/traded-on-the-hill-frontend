"use client";

import { useState } from "react";
import { useTab } from "@/components/Shell";
import FilterBar from "@/components/FilterBar";
import TradesTable from "@/components/TradesTable";
import QueryBuilder from "@/components/QueryBuilder";
import StaticModeBanner from "@/components/StaticModeBanner";
import Insights from "@/components/Insights";
import Footer from "@/components/Footer";
import Feed from "@/components/Feed";
import { IS_STATIC_MODE } from "@/lib/config";
import type { QueryParams } from "@/lib/types";

const DEFAULT_PARAMS: QueryParams = {
  sort: "date",
  order: "desc",
  limit: "50",
  offset: "0",
};

export default function Home() {
  const { tab: activeTab, openTab } = useTab();
  const [params, setParams] = useState<QueryParams>(DEFAULT_PARAMS);

  function handleParamsChange(updates: Partial<QueryParams>) {
    setParams((prev) => ({ ...prev, ...updates }));
  }

  function exploreTrades(updates: Partial<QueryParams>) {
    setParams((prev) => ({ ...prev, ...updates, offset: "0" }));
    openTab("trades");
  }

  const tab = IS_STATIC_MODE && activeTab === "explorer" ? "latest" : activeTab;

  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden bg-background text-zinc-200">
      {IS_STATIC_MODE && <StaticModeBanner />}

      {tab !== "explorer" && <div className="shrink-0 max-h-[35dvh] overflow-y-auto"><FilterBar params={params} onChange={setParams} showPageSize={tab === "trades"} /></div>}

      {tab === "latest" && <div className="flex-1 min-h-0 overflow-y-auto"><Feed key={JSON.stringify(params)} params={params} /><Footer /></div>}

      {tab === "insights" && <div className="flex-1 min-h-0 overflow-y-auto"><Insights params={params} onExplore={exploreTrades} onReset={() => setParams(DEFAULT_PARAMS)} /><Footer /></div>}

      {tab === "trades" && <TradesTable params={params} onParamsChange={handleParamsChange} />}

      {tab === "explorer" && <QueryBuilder />}
    </div>
  );
}
