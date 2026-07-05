export type Product = {
  id: number;
  name: string;
  category: string;
  stock: number;
  price: number;
  cost: number;
  minStock: number;
};

export type OrderItem = {
  productId: number;
  qty: number;
  unitPrice: number;
  discountPct: number;
  lineTotal: number;
};

export type Order = {
  id: number;
  date: string; // ISO yyyy-mm-dd
  comment: string;
  items: OrderItem[];
  total: number;
};

export type Expense = {
  id: number;
  date: string; // ISO yyyy-mm-dd
  category: string;
  description: string;
  amount: number;
};

export type View = "dashboard" | "stock" | "ventas" | "gastos";
