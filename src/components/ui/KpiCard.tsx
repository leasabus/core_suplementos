import styles from "./ui.module.css";

export function KpiCard({
  label,
  value,
  caption,
  growth,
}: {
  label: string;
  value: string;
  caption?: string;
  growth?: { label: string; positive: boolean };
}) {
  return (
    <div className={styles.kpiCard}>
      <div className={styles.kpiLabel}>{label}</div>
      <div className={styles.kpiValue}>{value}</div>
      {growth ? (
        <div className={`${styles.kpiGrowth} ${growth.positive ? styles.positive : styles.negative}`}>
          {growth.label}
        </div>
      ) : caption ? (
        <div className={styles.kpiCaption}>{caption}</div>
      ) : null}
    </div>
  );
}
