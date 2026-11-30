import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import styles from "./AdminLayout.module.scss";

const LINKS = [
  { to: "/admin", label: "Tablero", end: true },
  { to: "/admin/comandas", label: "Comandas" },
  { to: "/admin/productos", label: "Mercancía" },
  { to: "/admin/mensajes", label: "Mensajes" },
];

// Menú privado del administrador: barra lateral verde de "trastienda"
export default function AdminLayout() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <div className={styles.shell}>
      <aside className={styles.side}>
        <p className={styles.brand}>
          <img src="/logo.png" alt="" width="44" height="44" />
          las 3 SSS
          <span>Trastienda</span>
        </p>
        <nav className={styles.nav} aria-label="Menú de administración">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className={styles.foot}>
          <p className={styles.who}>{profile?.nombre}</p>
          <button className={styles.front} onClick={() => navigate("/")}>
            Ver mostrador
          </button>
          <button
            className={styles.out}
            onClick={async () => {
              await signOut();
              navigate("/");
            }}
          >
            Salir
          </button>
        </div>
      </aside>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
