"use client";

import { useState } from "react";
import { MONTH_NAMES } from "@/lib/dates";
import { useNutriStock } from "@/hooks/useNutriStock";
import { AppShell } from "@/components/layout/AppShell";
import { DashboardView } from "@/components/views/DashboardView";
import { GastosView } from "@/components/views/GastosView";
import { StockView } from "@/components/views/StockView";
import { VentasView } from "@/components/views/VentasView";

export function NutriStockApp() {
  const [today] = useState(() => new Date());
  const store = useNutriStock(today);
  const todayLabel = `${today.getDate()} de ${MONTH_NAMES[today.getMonth()]} de ${today.getFullYear()}`;

  return (
    <AppShell view={store.view} onSelect={store.setView} todayLabel={todayLabel}>
      {store.view === "dashboard" ? (
        <DashboardView products={store.products} orders={store.orders} expenses={store.expenses} today={today} />
      ) : null}
      {store.view === "stock" ? <StockView store={store} /> : null}
      {store.view === "ventas" ? <VentasView store={store} /> : null}
      {store.view === "gastos" ? <GastosView store={store} /> : null}
    </AppShell>
  );
}
