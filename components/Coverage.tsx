"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Info from "./Info";
import { fetchPaperCounts } from "@/lib/api";

// Handwritten and scanned filings can't be read, so say which years lack some.
export default function Coverage() {
  const [years, setYears] = useState<[string, number][]>([]);
  useEffect(() => { fetchPaperCounts().then(setYears); }, []);
  if (!years.length) return null;
  return (
    <Info label="Some filings are missing">
      Incomplete years: handwritten or scanned filings aren’t counted ({years.map(([year, count]) => `${year}: ${count}`).join(", ")}).{" "}
      <Link href="/paper" className="underline">See them</Link>
    </Info>
  );
}
