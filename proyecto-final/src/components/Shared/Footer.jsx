import { DELIVERY } from "../../helpers/delivery.js";
import { money } from "../../helpers/format.js";
import styles from "./Footer.module.scss";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.brand}>Las Tres SSS</p>
        <ul className={styles.facts}>
          <li>Domicilios de {DELIVERY.opens}:00 a. m. a {DELIVERY.closes - 12}:00 p. m.</li>
          <li>Envío gratis desde {money(DELIVERY.freeFrom)}</li>
          <li>Vallegrande · Cali</li>
        </ul>
        <p className={styles.small}>Proyecto final · Estructuras de Datos y Algoritmos 2 · UAO</p>
      </div>
    </footer>
  );
}
