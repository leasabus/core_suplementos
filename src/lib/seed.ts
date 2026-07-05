import type { Expense, Order, Product } from "./types";
import { daysInMonth, toISO } from "./dates";

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const CATEGORIES = [
  "Proteínas", "Creatina", "Pre-entreno", "Aminoácidos", "Vitaminas", "Accesorios", "Otros",
];

export const EXPENSE_CATEGORIES = [
  "Alquiler", "Proveedores", "Marketing", "Servicios", "Sueldos", "Envíos", "Otros",
];

const BASE_PRODUCTS: Product[] = [
  { id: 1, name: "Proteína Whey Vainilla 2kg", category: "Proteínas", stock: 18, price: 45000, cost: 29000, minStock: 10 },
  { id: 2, name: "Proteína Whey Chocolate 2kg", category: "Proteínas", stock: 6, price: 45000, cost: 29000, minStock: 10 },
  { id: 3, name: "Proteína Vegana Choc 1kg", category: "Proteínas", stock: 14, price: 38000, cost: 24000, minStock: 8 },
  { id: 4, name: "Creatina Monohidratada 300g", category: "Creatina", stock: 25, price: 22000, cost: 13000, minStock: 12 },
  { id: 5, name: "Pre-Entreno Explosive 300g", category: "Pre-entreno", stock: 9, price: 28000, cost: 17000, minStock: 10 },
  { id: 6, name: "BCAA 2:1:1 250g", category: "Aminoácidos", stock: 20, price: 19000, cost: 11000, minStock: 10 },
  { id: 7, name: "Glutamina 300g", category: "Aminoácidos", stock: 4, price: 17000, cost: 10000, minStock: 8 },
  { id: 8, name: "Multivitamínico x60", category: "Vitaminas", stock: 30, price: 12000, cost: 7000, minStock: 15 },
  { id: 9, name: "Colágeno Hidrolizado 300g", category: "Vitaminas", stock: 11, price: 21000, cost: 13000, minStock: 10 },
  { id: 10, name: "Shaker 600ml", category: "Accesorios", stock: 40, price: 6000, cost: 3000, minStock: 15 },
];

export type MonthKey = { year: number; monthIdx: number };

/** Last `count` months (oldest first), including the month of `today`. */
export function lastMonths(today: Date, count: number): MonthKey[] {
  const out: MonthKey[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    out.push({ year: d.getFullYear(), monthIdx: d.getMonth() });
  }
  return out;
}

export type Seed = { products: Product[]; orders: Order[]; expenses: Expense[] };

export function generateSeed(today: Date): Seed {
  const rng = mulberry32(42);
  const products: Product[] = BASE_PRODUCTS.map((p) => ({ ...p }));
  const months = lastMonths(today, 6);

  let orderId = 1;
  const orders: Order[] = [];
  months.forEach(({ year, monthIdx }, i) => {
    const isCurrent = i === months.length - 1;
    const maxDay = isCurrent ? today.getDate() : daysInMonth(year, monthIdx);
    const count = isCurrent ? 5 + Math.floor(rng() * 4) : 12 + Math.floor(rng() * 8);
    for (let i2 = 0; i2 < count; i2++) {
      const day = 1 + Math.floor(rng() * maxDay);
      const date = toISO(new Date(year, monthIdx, day));
      const itemCount = rng() < 0.72 ? 1 : rng() < 0.8 ? 2 : 3;
      const items = [];
      const usedIds = new Set<number>();
      for (let k = 0; k < itemCount; k++) {
        let product = products[Math.floor(rng() * products.length)];
        let guard = 0;
        while (usedIds.has(product.id) && guard < 5) {
          product = products[Math.floor(rng() * products.length)];
          guard++;
        }
        usedIds.add(product.id);
        const qty = 1 + Math.floor(rng() * 3);
        const discountPct = rng() < 0.15 ? [10, 15, 20][Math.floor(rng() * 3)] : 0;
        const lineTotal = Math.round(product.price * qty * (1 - discountPct / 100));
        items.push({ productId: product.id, qty, unitPrice: product.price, discountPct, lineTotal });
      }
      const total = items.reduce((a, it) => a + it.lineTotal, 0);
      orders.push({ id: orderId++, date, comment: "", items, total });
    }
  });

  let expId = 1;
  const expenses: Expense[] = [];
  months.forEach(({ year, monthIdx }, i) => {
    const isCurrent = i === months.length - 1;
    const maxDay = isCurrent ? today.getDate() : daysInMonth(year, monthIdx);
    const push = (day: number, category: string, description: string, amount: number) => {
      if (day > maxDay) return;
      expenses.push({ id: expId++, date: toISO(new Date(year, monthIdx, day)), category, description, amount });
    };
    push(1, "Alquiler", "Alquiler del local", 150000);
    push(5, "Sueldos", "Sueldo asistente", 280000);
    push(8, "Servicios", "Luz, internet y agua", 32000 + Math.floor(rng() * 6000));
    push(Math.min(3, maxDay), "Proveedores", "Reposición de stock", 90000 + Math.floor(rng() * 90000));
    push(Math.min(16, maxDay), "Proveedores", "Reposición de stock", 70000 + Math.floor(rng() * 70000));
    push(Math.min(10, maxDay), "Marketing", "Publicidad en redes", 15000 + Math.floor(rng() * 20000));
    push(Math.min(20, maxDay), "Envíos", "Costos de envío", 8000 + Math.floor(rng() * 8000));
  });

  return { products, orders, expenses };
}
