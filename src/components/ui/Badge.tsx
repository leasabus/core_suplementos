import type { ReactNode } from "react";
import styles from "./ui.module.css";

export function Badge({ variant, children }: { variant: "ok" | "low"; children: ReactNode }) {
  return <span className={variant === "low" ? styles.badgeLow : styles.badgeOk}>{children}</span>;
}
