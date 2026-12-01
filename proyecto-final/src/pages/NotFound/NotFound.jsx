import { Link } from "react-router-dom";
import styles from "./NotFound.module.scss";

export default function NotFound() {
  return (
    <div className={styles.page}>
      <p className={styles.code}>404</p>
      <h1>Ese pasillo no existe</h1>
      <p>La tienda es pequeña, veci. Mejor vuelva al mostrador.</p>
      <Link to="/" className={styles.back}>
        Ir al mostrador
      </Link>
    </div>
  );
}
