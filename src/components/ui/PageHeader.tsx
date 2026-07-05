import type { ReactNode } from "react";
import styles from "./ui.module.css";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  if (action) {
    return (
      <div className={styles.pageHeaderRow}>
        <div>
          <div className={styles.pageTitle}>{title}</div>
          <div className={styles.pageSubtitle}>{subtitle}</div>
        </div>
        {action}
      </div>
    );
  }
  return (
    <div className={styles.pageHeader}>
      <div className={styles.pageTitle}>{title}</div>
      <div className={styles.pageSubtitle}>{subtitle}</div>
    </div>
  );
}
