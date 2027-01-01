import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import { panel } from "@/components/Profile";
import { plainDate } from "@/lib/format";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Scanned filings", description: "Paper trade reports that have to be read by eye." };

interface Paper { docId: string; name: string; state: string | null; chamber?: string; filingDate: string; pdfUrl: string }

async function load(): Promise<Paper[] | null> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000"}/api/paper`, { next: { revalidate: 3600 } });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export default async function PaperPage() {
  const filings = await load();
  return (
    <PageShell title="Scanned filings" intro="These were handwritten or filed on paper, so their trades aren't in the site's totals. Open one to read it.">
      {!filings ? <p className="text-sm text-zinc-500">This list is unavailable right now.</p> : (
        <ul className={`${panel} divide-y divide-zinc-800/70`}>
          {filings.map((filing) => (
            <li key={filing.docId} className="flex justify-between gap-3 py-2.5 text-sm">
              <span>{filing.name} <span className="text-xs text-zinc-500">{filing.chamber === "senate" ? "Senate" : "House"} · {plainDate(filing.filingDate)}</span></span>
              <a className="text-xs underline text-zinc-400" href={filing.pdfUrl} target="_blank" rel="noopener noreferrer">View</a>
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}
