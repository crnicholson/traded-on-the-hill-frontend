// "2026-12-14" -> "Dec 14, 2026"
export function plainDate(date: string): string {
  const time = Date.parse(`${date}T00:00:00Z`);
  return Number.isNaN(time) ? "unknown date" : new Date(time).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

// "2 weeks ago"
export function ago(date: string, now = Date.now()): string {
  const days = Math.floor((now - Date.parse(`${date}T00:00:00Z`)) / 86400000);
  if (Number.isNaN(days)) return "";
  const format = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });
  if (days < 7) return format.format(-Math.max(0, days), "day");
  if (days < 30) return format.format(-Math.floor(days / 7), "week");
  if (days < 365) return format.format(-Math.floor(days / 30), "month");
  return format.format(-Math.floor(days / 365), "year");
}

// "$1,001 - $15,000" -> "$1K–15K"
export function shortAmount(amount: string): string {
  const short = (value: string) => Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 0 }).format(Number(value.replace(/\D/g, "")));
  const parts = amount.match(/\$[\d,]+/g);
  if (!parts) return amount;
  if (parts.length > 1) return `$${short(parts[0])}–${short(parts[1])}`;
  return /over/i.test(amount) ? `Over $${short(parts[0])}` : `$${short(parts[0])}`;
}

export const isTicker = (ticker: string | null): ticker is string => !!ticker && /^[A-Z][A-Z.\-]{0,9}$/.test(ticker);
