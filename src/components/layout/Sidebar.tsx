import { NAV_ITEMS } from "@/lib/nav";
import type { View } from "@/lib/types";
import styles from "./AppShell.module.css";

export function Sidebar({ view, onSelect, todayLabel }: { view: View; onSelect: (v: View) => void; todayLabel: string }) {
  return (
    <div className={styles.sidebar}>
      <div className={styles.brand}>
        <div className={styles.brandName}>NutriStock</div>
        <div className={styles.brandSubtitle}>Panel de gestión</div>
      </div>
      <div className={styles.nav}>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={item.key === view ? styles.navItemActive : styles.navItem}
            onClick={() => onSelect(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className={styles.sidebarFooter}>Hoy: {todayLabel}</div>
    </div>
  );
}
