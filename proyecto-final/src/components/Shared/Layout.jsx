import { Outlet } from "react-router-dom";
import Menu from "./Menu.jsx";
import Footer from "./Footer.jsx";
import Notice from "./Notice.jsx";
import { isConnected } from "../../lib/supabase.js";
import styles from "./Layout.module.scss";

export default function Layout() {
  return (
    <div className={styles.shell}>
      <Menu />
      {!isConnected && (
        <Notice tone="warn">
          Modo vitrina: falta el archivo <code>.env</code> con Supabase. Puedes ver el catálogo, pero ingresar,
          pedir y chatear necesitan conexión.
        </Notice>
      )}
      <main className={styles.main}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
