import type { ReactNode } from "react";
import type { View } from "@/lib/types";
import { BottomNav } from "./BottomNav";
import { Sidebar } from "./Sidebar";
import styles from "./AppShell.module.css";

export function AppShell({
  view,
  onSelect,
  todayLabel,
  children,
}: {
  view: View;
  onSelect: (v: View) => void;
  todayLabel: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.shell}>
      <Sidebar view={view} onSelect={onSelect} todayLabel={todayLabel} />
      <div className={styles.main}>{children}</div>
      <BottomNav view={view} onSelect={onSelect} />
    </div>
  );
}
