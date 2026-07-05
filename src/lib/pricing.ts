export function computeMarkup(cost: number | string, price: number | string): string {
  const c = Number(cost) || 0;
  const p = Number(price) || 0;
  if (c <= 0) return "0";
  return (((p - c) / c) * 100).toFixed(1);
}

export function computePriceFromMarkup(cost: number | string, markupPct: number | string): number {
  const c = Number(cost) || 0;
  const m = Number(markupPct) || 0;
  return Math.round(c * (1 + m / 100));
}
