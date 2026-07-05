import { Fragment } from "react";
import { CATEGORIES } from "@/lib/seed";
import { formatMoney } from "@/lib/format";
import type { NutriStock } from "@/hooks/useNutriStock";
import { Badge } from "@/components/ui/Badge";
import { Field } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { PageHeader } from "@/components/ui/PageHeader";
import uiStyles from "@/components/ui/ui.module.css";
import styles from "./StockView.module.css";

export function StockView({ store }: { store: NutriStock }) {
  const {
    products,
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
  } = store;

  return (
    <div>
      <PageHeader
        title="Stock / Inventario"
        subtitle={`${products.length} productos en catálogo`}
        action={
          <button type="button" className={uiStyles.btnPrimary} onClick={toggleAddProduct}>
            {showAddProduct ? "Cerrar" : "+ Agregar producto"}
          </button>
        }
      />

      {showAddProduct ? (
        <Panel as="form" title="Nuevo producto" className={uiStyles.formPanel} onSubmit={submitNewProduct}>
          <div className={styles.formGrid}>
            <Field label="Nombre">
              <input
                className={uiStyles.input}
                type="text"
                value={newProduct.name}
                onChange={(e) => updateNewProduct("name", e.target.value)}
                placeholder="Ej: Creatina 300g"
              />
            </Field>
            <Field label="Categoría">
              <select
                className={uiStyles.input}
                value={newProduct.category}
                onChange={(e) => updateNewProduct("category", e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Stock inicial">
              <input
                className={uiStyles.input}
                type="number"
                min={0}
                value={newProduct.stock}
                onChange={(e) => updateNewProduct("stock", e.target.value)}
              />
            </Field>
            <Field label="Stock mínimo">
              <input
                className={uiStyles.input}
                type="number"
                min={0}
                value={newProduct.minStock}
                onChange={(e) => updateNewProduct("minStock", e.target.value)}
              />
            </Field>
            <Field label="Costo">
              <input
                className={uiStyles.input}
                type="number"
                min={0}
                value={newProduct.cost}
                onChange={(e) => updateNewProduct("cost", e.target.value)}
              />
            </Field>
            <Field label="Remarcado %">
              <input
                className={uiStyles.input}
                type="number"
                min={0}
                value={newProduct.markupPct}
                onChange={(e) => updateNewProduct("markupPct", e.target.value)}
                placeholder="Ej: 35"
              />
            </Field>
            <Field label="Precio venta">
              <input
                className={uiStyles.input}
                type="number"
                min={0}
                value={newProduct.price}
                onChange={(e) => updateNewProduct("price", e.target.value)}
              />
            </Field>
          </div>
          <div className={styles.formHint}>
            Completá costo + remarcado % para calcular el precio solo, o escribilo directamente.
          </div>
          <div className={styles.formActions}>
            <button type="submit" className={uiStyles.btnPrimary}>
              Guardar producto
            </button>
            <button type="button" className={uiStyles.btnSecondary} onClick={toggleAddProduct}>
              Cancelar
            </button>
          </div>
        </Panel>
      ) : null}

      <Panel>
        <table className={uiStyles.table}>
          <thead>
            <tr>
              <th className={uiStyles.th}>Producto</th>
              <th className={uiStyles.th}>Categoría</th>
              <th className={uiStyles.thRight}>Stock</th>
              <th className={uiStyles.thRight}>Costo</th>
              <th className={uiStyles.thRight}>Precio</th>
              <th className={uiStyles.th}>Estado</th>
              <th className={uiStyles.th}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const low = p.stock <= p.minStock;
              const isEditing = editingId === p.id;
              return (
                <Fragment key={p.id}>
                  <tr>
                    <td className={uiStyles.tdStrong}>{p.name}</td>
                    <td className={uiStyles.td}>{p.category}</td>
                    <td className={uiStyles.tdRight}>{p.stock}</td>
                    <td className={uiStyles.tdRight}>{formatMoney(p.cost)}</td>
                    <td className={uiStyles.tdRight}>{formatMoney(p.price)}</td>
                    <td className={uiStyles.td}>
                      <Badge variant={low ? "low" : "ok"}>{low ? "Bajo stock" : "OK"}</Badge>
                    </td>
                    <td className={uiStyles.td}>
                      <div className={styles.actionsCell}>
                        <button type="button" className={uiStyles.btnStepper} onClick={() => adjustStock(p.id, -1)}>
                          −
                        </button>
                        <button type="button" className={uiStyles.btnStepper} onClick={() => adjustStock(p.id, 1)}>
                          +
                        </button>
                        <button
                          type="button"
                          className={uiStyles.btnSecondarySmall}
                          onClick={() => (isEditing ? cancelEdit() : startEdit(p))}
                        >
                          Editar
                        </button>
                      </div>
                    </td>
                  </tr>
                  {isEditing && editDraft ? (
                    <tr className={styles.editRow}>
                      <td colSpan={7}>
                        <div className={styles.editGrid}>
                          <Field label="Categoría">
                            <select
                              className={uiStyles.input}
                              value={editDraft.category}
                              onChange={(e) => updateEditDraft("category", e.target.value)}
                            >
                              {CATEGORIES.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </Field>
                          <Field label="Stock mínimo">
                            <input
                              className={uiStyles.input}
                              type="number"
                              min={0}
                              value={editDraft.minStock}
                              onChange={(e) => updateEditDraft("minStock", e.target.value)}
                            />
                          </Field>
                          <Field label="Costo">
                            <input
                              className={uiStyles.input}
                              type="number"
                              min={0}
                              value={editDraft.cost}
                              onChange={(e) => updateEditDraft("cost", e.target.value)}
                            />
                          </Field>
                          <Field label="Remarcado %">
                            <input
                              className={uiStyles.input}
                              type="number"
                              min={0}
                              value={editDraft.markupPct}
                              onChange={(e) => updateEditDraft("markupPct", e.target.value)}
                            />
                          </Field>
                          <Field label="Precio venta">
                            <input
                              className={uiStyles.input}
                              type="number"
                              min={0}
                              value={editDraft.price}
                              onChange={(e) => updateEditDraft("price", e.target.value)}
                            />
                          </Field>
                        </div>
                        <div className={styles.formActions}>
                          <button type="button" className={uiStyles.btnPrimary} onClick={saveEdit}>
                            Guardar cambios
                          </button>
                          <button type="button" className={uiStyles.btnSecondary} onClick={cancelEdit}>
                            Cancelar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
