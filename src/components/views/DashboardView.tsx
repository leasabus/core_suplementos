import { MONTH_NAMES } from "@/lib/dates";
import { fmtDateLabel } from "@/lib/dates";
import { computeDashboardStats, productsById, sortOrdersDesc, summarizeOrderItems } from "@/lib/derived";
import { formatMoney } from "@/lib/format";
import type { Expense, Order, Product } from "@/lib/types";
import { KpiCard } from "@/components/ui/KpiCard";
import { Panel } from "@/components/ui/Panel";
import { PageHeader } from "@/components/ui/PageHeader";
import uiStyles from "@/components/ui/ui.module.css";
import styles from "./DashboardView.module.css";

function growthLabel(pct: number): string {
  return (pct >= 0 ? "+" : "") + pct.toFixed(1) + "%";
}

export function DashboardView({
  products,
  orders,
  expenses,
  today,
}: {
  products: Product[];
  orders: Order[];
  expenses: Expense[];
  today: Date;
}) {
  const stats = computeDashboardStats(products, orders, expenses, today);
  const byId = productsById(products);
  const currentMonthName = MONTH_NAMES[today.getMonth()];
  const prevMonthName = MONTH_NAMES[(today.getMonth() + 11) % 12];

  const recentOrders = sortOrdersDesc(orders).slice(0, 8);

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Resumen general de tu emprendimiento" />

      <div className={styles.kpiGrid}>
        <KpiCard
          label={`Ventas de ${currentMonthName}`}
          value={formatMoney(stats.currentSales)}
          growth={{ label: `${growthLabel(stats.growthPct)} vs. ${prevMonthName}`, positive: stats.growthPct >= 0 }}
        />
        <KpiCard
          label={`Gastos de ${currentMonthName}`}
          value={formatMoney(stats.currentExpenses)}
          growth={{
            label: `${growthLabel(stats.expenseGrowthPct)} vs. ${prevMonthName}`,
            positive: stats.expenseGrowthPct <= 0,
          }}
        />
        <KpiCard label="Ganancia neta" value={formatMoney(stats.netProfit)} caption="Ingresos − costo − gastos" />
        <KpiCard
          label="Productos con stock bajo"
          value={String(stats.lowStockProducts.length)}
          caption={`de ${stats.totalProducts} productos`}
        />
      </div>

      <div className={styles.reportGrid}>
        <Panel title="Ventas por mes">
          <div className={styles.chart}>
            {stats.chartBars.map((bar) => (
              <div className={styles.chartCol} key={bar.month}>
                <div className={bar.isCurrent ? styles.chartValueCurrent : styles.chartValue}>
                  {formatMoney(bar.total)}
                </div>
                <div
                  className={bar.isCurrent ? styles.chartBarCurrent : styles.chartBar}
                  style={{ height: `${bar.pct}%` }}
                />
                <div className={styles.chartMonth}>{bar.month}</div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Alertas de stock bajo">
          {stats.lowStockProducts.length > 0 ? (
            <div className={styles.alertList}>
              {stats.lowStockProducts.map((p) => (
                <div className={styles.alertRow} key={p.id}>
                  <div>
                    <div className={styles.alertName}>{p.name}</div>
                    <div className={styles.alertStock}>
                      Quedan {p.stock} de mínimo {p.minStock}
                    </div>
                  </div>
                  <div className={styles.alertBadge}>BAJO</div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>Todo el stock está en buen nivel ✓</div>
          )}
        </Panel>
      </div>

      <div className={styles.recentPanel}>
        <Panel title="Ventas recientes">
          <table className={uiStyles.table}>
            <thead>
              <tr>
                <th className={uiStyles.th}>Fecha</th>
                <th className={uiStyles.th}>Productos</th>
                <th className={uiStyles.thRight}>Total</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o.id}>
                  <td className={uiStyles.td}>{fmtDateLabel(o.date)}</td>
                  <td className={uiStyles.td} title={o.comment || ""}>
                    {summarizeOrderItems(o, byId)}
                  </td>
                  <td className={uiStyles.tdRight}>{formatMoney(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>
    </div>
  );
}
