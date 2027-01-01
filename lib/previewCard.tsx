import { ImageResponse } from "next/og";

// The link preview shared by member and stock pages.
const size = { width: 1200, height: 630 };

// Pictures are fetched here so a missing one leaves a gap in the card instead
// of breaking it.
async function load(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000), next: { revalidate: 86400 } });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/^image\/(jpeg|png|svg)/.test(type)) return null;
    return `data:${type.split(";")[0]};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

export const loadFace = (id: string) => load(`https://unitedstates.github.io/images/congress/450x550/${id}.jpg`);
export const loadLogo = (ticker: string) => load(`https://assets.parqet.com/logos/symbol/${ticker}`);

export function partyColor(party: string | null | undefined) {
  return party?.startsWith("D") ? "#3b82f6" : party?.startsWith("R") ? "#ef4444" : "#71717a";
}

export interface Pic { src: string | null; fallback: string; ring?: string } // a ring means a round photo of a person

function Picture({ pic, width }: { pic: Pic; width: number }) {
  const border = pic.ring ? Math.max(4, Math.round(width / 36)) : 0;
  const inner = width - border * 2;
  return (
    <div style={{ display: "flex", flexShrink: 0, alignItems: "center", justifyContent: "center", overflow: "hidden", width, height: width, border: border ? `${border}px solid ${pic.ring}` : "none", borderRadius: pic.ring ? width : width / 6, background: pic.src && !pic.ring ? "#ffffff" : "#27272a", fontSize: width / 3.4 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {pic.src ? <img alt="" src={pic.src} width={inner} height={inner} style={{ objectFit: pic.ring ? "cover" : "contain", objectPosition: "top", borderRadius: pic.ring ? inner : width / 6 }} /> : pic.fallback}
    </div>
  );
}

export function previewCard({ picture, title, subtitle, stats, rowLabel, row }: {
  picture: Pic; title: string; subtitle: string;
  stats: { label: string; value: string; color?: string }[];
  rowLabel: string; row: (Pic & { label: string })[];
}) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0a0a0a", color: "#f4f4f5", padding: "52px 64px 44px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 44 }}>
          <Picture pic={picture} width={220} />
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ fontSize: title.length > 24 ? 58 : 72, lineHeight: 1.1, letterSpacing: -2 }}>{title}</div>
            <div style={{ fontSize: 32, marginTop: 12, color: "#a1a1aa" }}>{subtitle}</div>
          </div>
        </div>
        <div style={{ display: "flex" }}>
          {stats.map((stat) => (
            <div key={stat.label} style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <div style={{ fontSize: 68, lineHeight: 1.1, letterSpacing: -2, color: stat.color ?? "#f4f4f5" }}>{stat.value}</div>
              <div style={{ fontSize: 28, color: "#a1a1aa" }}>{stat.label}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", fontSize: 26, color: "#a1a1aa" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {row.length > 0 && <div>{rowLabel}</div>}
            <div style={{ display: "flex", gap: 28 }}>
              {row.map((item) => (
                <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 12, color: "#f4f4f5" }}><Picture pic={item} width={56} />{item.label}</div>
              ))}
            </div>
          </div>
          <div>tradedonthehill.crnicholson.com</div>
        </div>
      </div>
    ),
    size,
  );
}
