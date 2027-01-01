"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import Footer from "./Footer";
import Header, { type AppTab } from "./Header";

const Tab = createContext<{ tab: AppTab; openTab: (tab: AppTab) => void }>({ tab: "latest", openTab: () => {} });
export const useTab = () => useContext(Tab);

// The top bar, shared by every page. It lives in the layout so it stays put
// (along with its search box) while the page below changes.
export default function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [tab, setTab] = useState<AppTab>("latest");
  const home = pathname === "/";

  function openTab(next: AppTab) {
    setTab(next);
    if (!home) router.push("/");
  }

  return (
    <Tab value={{ tab, openTab }}>
      {/* The home page fills the screen and scrolls inside; other pages scroll as a whole. */}
      <div className={home ? "flex flex-col h-dvh overflow-hidden" : "flex flex-col min-h-dvh"}>
        <div className={home ? "shrink-0" : "sm:sticky sm:top-0 z-40 bg-background"}>
          <Header activeTab={home ? tab : null} onTabChange={openTab} />
        </div>
        {children}
        {/* The home tabs scroll inside, so each puts the footer at the end of its own content. */}
        {!home && <Footer />}
      </div>
    </Tab>
  );
}
