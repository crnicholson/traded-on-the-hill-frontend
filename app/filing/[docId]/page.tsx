import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FilingCard from "@/components/FilingCard";
import { getFiling } from "@/lib/getTrades";

type Props = { params: Promise<{ docId: string }> };

// Render each filing on its first visit, then serve it from cache for an hour.
export const revalidate = 3600;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const trades = await getFiling((await params).docId);
  if (!trades.length) return {};
  const title = `${trades[0].person.name}: ${trades.length} reported ${trades.length === 1 ? "trade" : "trades"}`;
  const description = `Filed ${trades[0].transaction.filingDate}. See each trade and the source filing.`;
  return { title, description, openGraph: { title, description, type: "article" }, twitter: { card: "summary_large_image", title, description } };
}

export default async function FilingPage({ params }: Props) {
  const trades = await getFiling((await params).docId);
  if (!trades.length) notFound();
  return (
    <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-6 flex flex-col gap-4">
      <FilingCard trades={trades} full />
      <p className="text-xs text-zinc-500">U.S. congressional periodic transaction report. May include spouse and dependent holdings. Amounts are disclosed as ranges.</p>
    </main>
  );
}
