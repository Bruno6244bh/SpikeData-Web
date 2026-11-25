function getActiveLocale(): string {
  if (typeof document !== "undefined" && document.documentElement.lang === "en") {
    return "en-US";
  }
  return "pt-BR";
}

export function formatNumber(n: number): string {
  return n.toLocaleString(getActiveLocale());
}

export function formatPercent(n: number): string {
  return `${n.toFixed(1)}%`;
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString(getActiveLocale(), {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function formatRating(val?: number | null): string {
  if (val == null || isNaN(Number(val))) return "—";
  const num = Number(val);
  if (num % 1 === 0) return num.toString();
  return num.toLocaleString(getActiveLocale(), {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

