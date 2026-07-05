import { NAV_ITEMS } from "@/lib/nav";
import type { View } from "@/lib/types";
import styles from "./AppShell.module.css";

export function BottomNav({ view, onSelect }: { view: View; onSelect: (v: View) => void }) {
  return (
    <div className={styles.bottomNav}>
      {NAV_ITEMS.map((item) => (
        <button
          key={item.key}
          type="button"
          className={item.key === view ? styles.bottomNavItemActive : styles.bottomNavItem}
          onClick={() => onSelect(item.key)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
