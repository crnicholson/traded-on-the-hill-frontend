import type { ReactNode } from "react";

// A small "i" that shows a note while hovered (or focused, for keyboards and
// touch screens). The note spans the nearest `relative` parent, so it can't run
// off the side of a phone. Only spans, so it can sit inside a paragraph.
export default function Info({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span tabIndex={0} aria-label={label} className="group mr-2 inline-block cursor-default rounded-full align-middle text-zinc-500 hover:text-zinc-300">
      {/* Drawn rather than typed, so the "i" sits exactly in the middle of its circle. */}
      <svg aria-hidden="true" viewBox="0 0 16 16" className="block size-3.5" fill="none" stroke="currentColor" strokeWidth="1.25">
        <circle cx="8" cy="8" r="6.5" />
        <path d="M8 7.25v4M8 4.6v.1" strokeLinecap="round" strokeWidth="1.5" />
      </svg>
      {/* The pointer and the note have no "top" or "left" of their own, so both start right under the icon. */}
      <span aria-hidden="true" className="invisible absolute z-40 ml-[3px] mt-[3px] block size-2 rotate-45 border-l border-t border-zinc-700 bg-(--surface) group-hover:visible group-focus-within:visible" />
      {/* The padding bridges the gap, so the pointer can reach links in the note. */}
      <span role="tooltip" className="invisible absolute inset-x-0 z-30 block pt-[7px] group-hover:visible group-focus-within:visible">
        <span className="block rounded-lg border border-zinc-700 bg-(--surface) p-3 text-left text-xs font-normal leading-relaxed text-zinc-300">{children}</span>
      </span>
    </span>
  );
}
