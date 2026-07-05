"use client";

import { useMemo, useState } from "react";
import { toISO } from "@/lib/dates";
import { computeMarkup, computePriceFromMarkup } from "@/lib/pricing";
import { generateSeed } from "@/lib/seed";
import type { Expense, Order, OrderItem, Product, View } from "@/lib/types";

export type NewProductForm = {
  name: string;
  category: string;
  stock: string;
  cost: string;
  markupPct: string;
  price: string;
  minStock: string;
};

export type EditDraft = {
  category: string;
  cost: string;
  price: string;
  markupPct: string;
  minStock: string;
};

export type OrderFormItem = {
  productId: string;
  qty: string;
  discountPct: string;
};

export type OrderForm = {
  date: string;
  comment: string;
  items: OrderFormItem[];
};

export type ExpenseForm = {
  category: string;
  description: string;
  amount: string;
  date: string;
};

const DEFAULT_NEW_PRODUCT: NewProductForm = {
  name: "",
  category: "Proteínas",
  stock: "",
  cost: "",
  markupPct: "",
  price: "",
  minStock: "",
};

function emptyOrderItem(defaultProductId: number | string): OrderFormItem {
  return { productId: String(defaultProductId), qty: "1", discountPct: "0" };
}

export function useNutriStock(today: Date) {
  const seed = useMemo(() => generateSeed(today), [today]);

  const [view, setView] = useState<View>("dashboard");
  const [products, setProducts] = useState<Product[]>(seed.products);
  const [orders, setOrders] = useState<Order[]>(seed.orders);
  const [expenses, setExpenses] = useState<Expense[]>(seed.expenses);

  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState<NewProductForm>(DEFAULT_NEW_PRODUCT);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<EditDraft | null>(null);

  const [orderForm, setOrderForm] = useState<OrderForm>({
    date: toISO(today),
    comment: "",
    items: [emptyOrderItem(seed.products[0]?.id ?? "")],
  });

  const [expenseForm, setExpenseForm] = useState<ExpenseForm>({
    category: "Proveedores",
    description: "",
    amount: "",
    date: toISO(today),
  });

  function toggleAddProduct() {
    setShowAddProduct((v) => !v);
  }

  function updateNewProduct(field: keyof NewProductForm, value: string) {
    setNewProduct((np) => {
      const next = { ...np, [field]: value };
      if (field === "cost" && np.markupPct !== "") {
        next.price = String(computePriceFromMarkup(value, np.markupPct));
      } else if (field === "markupPct") {
        next.price = String(computePriceFromMarkup(np.cost, value));
      } else if (field === "price") {
        next.markupPct = computeMarkup(np.cost, value);
      }
      return next;
    });
  }

  function submitNewProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) return;
    const id = Math.max(0, ...products.map((p) => p.id)) + 1;
    const product: Product = {
      id,
      name: newProduct.name,
      category: newProduct.category,
      stock: Number(newProduct.stock) || 0,
      price: Number(newProduct.price) || 0,
      cost: Number(newProduct.cost) || 0,
      minStock: Number(newProduct.minStock) || 5,
    };
    setProducts((ps) => [...ps, product]);
    setNewProduct(DEFAULT_NEW_PRODUCT);
    setShowAddProduct(false);
  }

  function adjustStock(id: number, delta: number) {
    setProducts((ps) => ps.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p)));
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setEditDraft({
      category: product.category,
      cost: String(product.cost),
      price: String(product.price),
      markupPct: computeMarkup(product.cost, product.price),
      minStock: String(product.minStock),
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setEditDraft(null);
  }

  function updateEditDraft(field: keyof EditDraft, value: string) {
    setEditDraft((d) => {
      if (!d) return d;
      const next = { ...d, [field]: value };
      if (field === "cost") {
        next.price = String(computePriceFromMarkup(value, d.markupPct));
      } else if (field === "markupPct") {
        next.price = String(computePriceFromMarkup(d.cost, value));
      } else if (field === "price") {
        next.markupPct = computeMarkup(d.cost, value);
      }
      return next;
    });
  }

  function saveEdit() {
    if (editingId == null || !editDraft) return;
    const id = editingId;
    const d = editDraft;
    setProducts((ps) =>
      ps.map((p) =>
        p.id === id
          ? {
              ...p,
              category: d.category,
              cost: Number(d.cost) || 0,
              price: Number(d.price) || 0,
              minStock: Number(d.minStock) || 0,
            }
          : p,
      ),
    );
    setEditingId(null);
    setEditDraft(null);
  }

  function addOrderItem() {
    setOrderForm((f) => ({ ...f, items: [...f.items, emptyOrderItem(products[0]?.id ?? "")] }));
  }

  function removeOrderItem(idx: number) {
    setOrderForm((f) => {
      if (f.items.length <= 1) return f;
      return { ...f, items: f.items.filter((_, i) => i !== idx) };
    });
  }

  function updateOrderItem(idx: number, field: keyof OrderFormItem, value: string) {
    setOrderForm((f) => ({ ...f, items: f.items.map((it, i) => (i === idx ? { ...it, [field]: value } : it)) }));
  }

  function updateOrderField<K extends "date" | "comment">(field: K, value: string) {
    setOrderForm((f) => ({ ...f, [field]: value }));
  }

  function submitOrder(e: React.FormEvent) {
    e.preventDefault();
    const byId = new Map(products.map((p) => [p.id, p]));

    const qtyByProduct = new Map<number, number>();
    const items: OrderItem[] = [];
    for (const it of orderForm.items) {
      const product = byId.get(Number(it.productId));
      const qty = Number(it.qty) || 0;
      if (!product || qty < 1) return;
      const usedQty = (qtyByProduct.get(product.id) || 0) + qty;
      qtyByProduct.set(product.id, usedQty);
      if (usedQty > product.stock) return;
      const discountPct = Number(it.discountPct) || 0;
      const lineTotal = Math.round(product.price * qty * (1 - discountPct / 100));
      items.push({ productId: product.id, qty, unitPrice: product.price, discountPct, lineTotal });
    }
    if (items.length === 0) return;
    const total = items.reduce((a, it) => a + it.lineTotal, 0);
    const order: Order = {
      id: Math.max(0, ...orders.map((o) => o.id)) + 1,
      date: orderForm.date,
      comment: orderForm.comment,
      items,
      total,
    };

    setOrders((os) => [...os, order]);
    setProducts((ps) => ps.map((p) => (qtyByProduct.has(p.id) ? { ...p, stock: p.stock - qtyByProduct.get(p.id)! } : p)));
    setOrderForm((f) => ({ date: f.date, comment: "", items: [emptyOrderItem(products[0]?.id ?? "")] }));
  }

  function updateExpenseForm(field: keyof ExpenseForm, value: string) {
    setExpenseForm((f) => ({ ...f, [field]: value }));
  }

  function submitExpense(e: React.FormEvent) {
    e.preventDefault();
    const amount = Number(expenseForm.amount) || 0;
    if (!expenseForm.description || amount <= 0) return;
    const expense: Expense = {
      id: Math.max(0, ...expenses.map((x) => x.id)) + 1,
      date: expenseForm.date,
      category: expenseForm.category,
      description: expenseForm.description,
      amount,
    };
    setExpenses((es) => [...es, expense]);
    setExpenseForm((f) => ({ ...f, description: "", amount: "" }));
  }

  return {
    view,
    setView,
    products,
    orders,
    expenses,

    showAddProduct,
    toggleAddProduct,
    newProduct,
    updateNewProduct,
    submitNewProduct,

    adjustStock,

    editingId,
    editDraft,
    startEdit,
    cancelEdit,
    updateEditDraft,
    saveEdit,

    orderForm,
    addOrderItem,
    removeOrderItem,
    updateOrderItem,
    updateOrderField,
    submitOrder,

    expenseForm,
    updateExpenseForm,
    submitExpense,
  };
}

export type NutriStock = ReturnType<typeof useNutriStock>;
