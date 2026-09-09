export function formatNumber(n: number): string {
  return n.toLocaleString("pt-BR");
}

export function formatPercent(n: number): string {
  return `${n.toFixed(1)}%`;
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function formatRating(val?: number | null): string {
  if (val == null || isNaN(Number(val))) return "—";
  const num = Number(val);
  if (num % 1 === 0) return num.toString();
  return num.toLocaleString("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

