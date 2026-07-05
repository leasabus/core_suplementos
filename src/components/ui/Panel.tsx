import type { ReactNode } from "react";
import styles from "./ui.module.css";

export function Panel({
  title,
  children,
  as = "div",
  className = "",
  style,
  onSubmit,
}: {
  title?: string;
  children: ReactNode;
  as?: "div" | "form";
  className?: string;
  style?: React.CSSProperties;
  onSubmit?: (e: React.FormEvent) => void;
}) {
  const cls = `${styles.panel} ${className}`.trim();
  const content = (
    <>
      {title ? <div className={styles.panelTitle}>{title}</div> : null}
      {children}
    </>
  );
  if (as === "form") {
    return (
      <form className={cls} style={style} onSubmit={onSubmit}>
        {content}
      </form>
    );
  }
  return (
    <div className={cls} style={style}>
      {content}
    </div>
  );
}
