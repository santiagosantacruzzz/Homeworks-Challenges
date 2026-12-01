import styles from "./Notice.module.scss";

// Franja de aviso: tone = "warn" | "error" | "ok"
export default function Notice({ tone = "warn", children, inline = false }) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`${styles.notice} ${styles[tone]} ${inline ? styles.inline : ""}`}>
      {children}
    </div>
  );
}
