import type { ReactNode } from "react";

// Layout shared by the leaderboard and committee pages.
export default function PageShell({ title, intro, info, children }: { title: string; intro: string; info?: ReactNode; children: ReactNode }) {
  return (
    <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-6 flex flex-col gap-4">
      <header className="relative">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-zinc-400">{intro} {info}</p>
      </header>
      {children}
    </main>
  );
}
