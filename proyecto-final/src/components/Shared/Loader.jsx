import styles from "./Loader.module.scss";

export default function Loader({ label = "Cargando" }) {
  return (
    <div className={styles.loader} role="status">
      <span className={styles.dots} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      {label}…
    </div>
  );
}
