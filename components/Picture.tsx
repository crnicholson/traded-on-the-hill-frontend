"use client";

import { useState } from "react";

// A remote image over a text fallback, which stays if the image can't load.
function Picture({ src, fallback, className, imageClass }: { src: string; fallback: string; className: string; imageClass: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={`relative shrink-0 grid place-items-center overflow-hidden bg-zinc-800 text-zinc-400 font-medium ${className}`}>
      {fallback}
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          className={`absolute inset-0 w-full h-full ${imageClass}`}
          onError={() => setFailed(true)}
          // The image may have failed before React attached onError.
          ref={(img) => { if (img?.complete && !img.naturalWidth) setFailed(true); }}
        />
      )}
    </span>
  );
}

export function Face({ id, name, party, size = "w-11 h-11" }: { id: string | null; name: string; party: string | null; size?: string }) {
  const ring = party?.startsWith("D") ? "ring-blue-500" : party?.startsWith("R") ? "ring-red-500" : "ring-zinc-500";
  const initials = name.split(" ").filter(Boolean).map((word) => word[0]).slice(0, 2).join("");
  return <Picture key={id} src={`https://unitedstates.github.io/images/congress/225x275/${id}.jpg`} fallback={initials} className={`${size} rounded-full ring-2 ${ring} text-xs`} imageClass="object-cover object-top" />;
}

export function Logo({ ticker, size = "w-8 h-8" }: { ticker: string | null; size?: string }) {
  return <Picture key={ticker} src={`https://assets.parqet.com/logos/symbol/${ticker}`} fallback={ticker?.slice(0, 2) ?? "—"} className={`${size} rounded-lg text-[10px]`} imageClass="object-contain bg-[#fff]" />;
}
