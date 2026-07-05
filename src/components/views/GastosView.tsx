import { fmtDateLabel } from "@/lib/dates";
import { sortExpensesDesc } from "@/lib/derived";
import { formatMoney } from "@/lib/format";
import { EXPENSE_CATEGORIES } from "@/lib/seed";
import type { NutriStock } from "@/hooks/useNutriStock";
import { Field } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { PageHeader } from "@/components/ui/PageHeader";
import uiStyles from "@/components/ui/ui.module.css";
import styles from "./GastosView.module.css";

export function GastosView({ store }: { store: NutriStock }) {
  const { expenses, expenseForm, updateExpenseForm, submitExpense } = store;
  const rows = sortExpensesDesc(expenses);

  return (
    <div>
      <PageHeader title="Gastos" subtitle="Registrá los gastos del emprendimiento" />

      <Panel as="form" title="Nuevo gasto" className={uiStyles.formPanel} onSubmit={submitExpense}>
        <div className={styles.formGrid}>
          <Field label="Categoría">
            <select
              className={uiStyles.input}
              value={expenseForm.category}
              onChange={(e) => updateExpenseForm("category", e.target.value)}
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Descripción">
            <input
              className={uiStyles.input}
              type="text"
              value={expenseForm.description}
              onChange={(e) => updateExpenseForm("description", e.target.value)}
              placeholder="Ej: Pago proveedor"
            />
          </Field>
          <Field label="Monto">
            <input
              className={uiStyles.input}
              type="number"
              min={0}
              value={expenseForm.amount}
              onChange={(e) => updateExpenseForm("amount", e.target.value)}
            />
          </Field>
          <Field label="Fecha">
            <input
              className={uiStyles.input}
              type="date"
              value={expenseForm.date}
              onChange={(e) => updateExpenseForm("date", e.target.value)}
            />
          </Field>
        </div>
        <div className={styles.formActions}>
          <button type="submit" className={uiStyles.btnPrimary}>
            Agregar gasto
          </button>
        </div>
      </Panel>

      <Panel title="Historial de gastos">
        <div className={uiStyles.scrollBody}>
          <table className={uiStyles.table}>
            <thead>
              <tr>
                <th className={uiStyles.th}>Fecha</th>
                <th className={uiStyles.th}>Categoría</th>
                <th className={uiStyles.th}>Descripción</th>
                <th className={uiStyles.thRight}>Monto</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((ex) => (
                <tr key={ex.id}>
                  <td className={uiStyles.td}>{fmtDateLabel(ex.date)}</td>
                  <td className={uiStyles.td}>{ex.category}</td>
                  <td className={uiStyles.td}>{ex.description}</td>
                  <td className={uiStyles.tdRightStrong}>{formatMoney(ex.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
