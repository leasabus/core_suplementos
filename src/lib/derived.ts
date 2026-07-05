import { MONTH_SHORT } from "./dates";
import { lastMonths } from "./seed";
import type { Order, Product } from "./types";

export function productsById(products: Product[]): Map<number, Product> {
  return new Map(products.map((p) => [p.id, p]));
}

function inMonth(iso: string, year: number, monthIdx: number): boolean {
  const [yy, mm] = iso.split("-").map(Number);
  return yy === year && mm - 1 === monthIdx;
}

function sumSales(orders: Order[], year: number, monthIdx: number): number {
  return orders.filter((o) => inMonth(o.date, year, monthIdx)).reduce((a, o) => a + o.total, 0);
}

function sumCOGS(orders: Order[], byId: Map<number, Product>, year: number, monthIdx: number): number {
  return orders
    .filter((o) => inMonth(o.date, year, monthIdx))
    .reduce((a, o) => a + o.items.reduce((b, it) => b + (byId.get(it.productId)?.cost ?? 0) * it.qty, 0), 0);
}

function sumExpenses(expenses: { date: string; amount: number }[], year: number, monthIdx: number): number {
  return expenses.filter((x) => inMonth(x.date, year, monthIdx)).reduce((a, x) => a + x.amount, 0);
}

export type ChartBar = { month: string; total: number; pct: number; isCurrent: boolean };

export type DashboardStats = {
  currentSales: number;
  prevSales: number;
  growthPct: number;
  currentExpenses: number;
  prevExpenses: number;
  expenseGrowthPct: number;
  netProfit: number;
  lowStockProducts: Product[];
  totalProducts: number;
  chartBars: ChartBar[];
};

export function computeDashboardStats(
  products: Product[],
  orders: Order[],
  expenses: { date: string; amount: number }[],
  today: Date,
): DashboardStats {
  const byId = productsById(products);
  const months = lastMonths(today, 6);
  const current = months[months.length - 1];
  const prev = months[months.length - 2];

  const currentSales = sumSales(orders, current.year, current.monthIdx);
  const prevSales = sumSales(orders, prev.year, prev.monthIdx);
  const currentExpenses = sumExpenses(expenses, current.year, current.monthIdx);
  const prevExpenses = sumExpenses(expenses, prev.year, prev.monthIdx);
  const currentCOGS = sumCOGS(orders, byId, current.year, current.monthIdx);
  const netProfit = currentSales - currentCOGS - currentExpenses;

  const growthPct = prevSales > 0 ? ((currentSales - prevSales) / prevSales) * 100 : 0;
  const expenseGrowthPct = prevExpenses > 0 ? ((currentExpenses - prevExpenses) / prevExpenses) * 100 : 0;

  const monthlyTotals = months.map((m) => ({ ...m, total: sumSales(orders, m.year, m.monthIdx) }));
  const maxTotal = Math.max(...monthlyTotals.map((m) => m.total), 1);
  const chartBars: ChartBar[] = monthlyTotals.map((m, i) => ({
    month: MONTH_SHORT[m.monthIdx],
    total: m.total,
    pct: Math.max(4, Math.round((m.total / maxTotal) * 100)),
    isCurrent: i === monthlyTotals.length - 1,
  }));

  const lowStockProducts = products.filter((p) => p.stock <= p.minStock);

  return {
    currentSales,
    prevSales,
    growthPct,
    currentExpenses,
    prevExpenses,
    expenseGrowthPct,
    netProfit,
    lowStockProducts,
    totalProducts: products.length,
    chartBars,
  };
}

export function sortOrdersDesc(orders: Order[]): Order[] {
  return [...orders].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

export function sortExpensesDesc<T extends { date: string; id: number }>(expenses: T[]): T[] {
  return [...expenses].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

export function summarizeOrderItems(order: Order, byId: Map<number, Product>): string {
  const parts = order.items.map((it) => `${byId.get(it.productId)?.name ?? "—"} x${it.qty}`);
  if (parts.length > 2) return parts.slice(0, 2).join(", ") + " +" + (parts.length - 2) + " más";
  return parts.join(", ");
}
