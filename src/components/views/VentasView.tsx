import { fmtDateLabel } from "@/lib/dates";
import { productsById, sortOrdersDesc, summarizeOrderItems } from "@/lib/derived";
import { formatMoney } from "@/lib/format";
import type { NutriStock } from "@/hooks/useNutriStock";
import { Field } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { PageHeader } from "@/components/ui/PageHeader";
import uiStyles from "@/components/ui/ui.module.css";
import styles from "./VentasView.module.css";

export function VentasView({ store }: { store: NutriStock }) {
  const { products, orders, orderForm, addOrderItem, removeOrderItem, updateOrderItem, updateOrderField, submitOrder } =
    store;

  const byId = productsById(products);

  const lineItems = orderForm.items.map((it, idx) => {
    const product = byId.get(Number(it.productId));
    const qty = Number(it.qty) || 0;
    const discountPct = Number(it.discountPct) || 0;
    const lineTotal = product ? Math.round(product.price * qty * (1 - discountPct / 100)) : 0;
    return {
      idx,
      it,
      lineTotal,
      stockWarning: !!(product && qty > product.stock),
      stockAvailable: product ? product.stock : 0,
    };
  });

  const orderTotal = lineItems.reduce((a, li) => a + li.lineTotal, 0);
  const orderHasWarning = lineItems.some((li) => li.stockWarning) || lineItems.length === 0;

  const historyOrders = sortOrdersDesc(orders);

  return (
    <div>
      <PageHeader title="Ventas" subtitle="Registrá una orden con uno o varios productos" />

      <Panel as="form" title="Nueva orden de venta" className={uiStyles.formPanel} onSubmit={submitOrder}>
        <div className={styles.itemsList}>
          {lineItems.map((li) => (
            <div key={li.idx}>
              <div className={styles.itemRow}>
                <Field label="Producto">
                  <select
                    className={uiStyles.input}
                    value={li.it.productId}
                    onChange={(e) => updateOrderItem(li.idx, "productId", e.target.value)}
                  >
                    {products.map((p) => (
                      <option key={p.id} value={String(p.id)}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Cant.">
                  <input
                    className={uiStyles.input}
                    type="number"
                    min={1}
                    value={li.it.qty}
                    onChange={(e) => updateOrderItem(li.idx, "qty", e.target.value)}
                  />
                </Field>
                <Field label="Desc. %">
                  <input
                    className={uiStyles.input}
                    type="number"
                    min={0}
                    max={100}
                    value={li.it.discountPct}
                    onChange={(e) => updateOrderItem(li.idx, "discountPct", e.target.value)}
                  />
                </Field>
                <Field label="Subtotal">
                  <div className={uiStyles.staticValue}>{formatMoney(li.lineTotal)}</div>
                </Field>
                <button type="button" className={uiStyles.btnRemove} onClick={() => removeOrderItem(li.idx)}>
                  ×
                </button>
              </div>
              {li.stockWarning ? (
                <div className={styles.warningText}>Stock insuficiente ({li.stockAvailable} disponibles).</div>
              ) : null}
            </div>
          ))}
        </div>

        <div className={styles.addItemRow}>
          <button type="button" className={uiStyles.btnSecondarySmall} onClick={addOrderItem}>
            + Agregar producto a la orden
          </button>
        </div>

        <div className={styles.formRow2col}>
          <Field label="Fecha">
            <input
              className={uiStyles.input}
              type="date"
              value={orderForm.date}
              onChange={(e) => updateOrderField("date", e.target.value)}
            />
          </Field>
          <Field label="Comentario (interno, no se muestra en la tabla)">
            <input
              className={uiStyles.input}
              type="text"
              value={orderForm.comment}
              onChange={(e) => updateOrderField("comment", e.target.value)}
              placeholder="Ej: cliente frecuente, pagó con transferencia..."
            />
          </Field>
        </div>

        <div className={styles.footerRow}>
          <div>
            <div className={styles.totalCaption}>Total de la orden</div>
            <div className={styles.totalValue}>{formatMoney(orderTotal)}</div>
          </div>
          <button type="submit" className={uiStyles.btnPrimary} disabled={orderHasWarning}>
            Registrar orden
          </button>
        </div>
      </Panel>

      <Panel title="Historial de órdenes">
        <div className={uiStyles.scrollBody}>
          <table className={uiStyles.table}>
            <thead>
              <tr>
                <th className={uiStyles.th}>Fecha</th>
                <th className={uiStyles.th}>Productos</th>
                <th className={uiStyles.thRight}>Total</th>
              </tr>
            </thead>
            <tbody>
              {historyOrders.map((o) => (
                <tr key={o.id}>
                  <td className={uiStyles.td}>{fmtDateLabel(o.date)}</td>
                  <td className={uiStyles.td} title={o.comment || ""}>
                    {summarizeOrderItems(o, byId)}
                  </td>
                  <td className={uiStyles.tdRightStrong}>{formatMoney(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
