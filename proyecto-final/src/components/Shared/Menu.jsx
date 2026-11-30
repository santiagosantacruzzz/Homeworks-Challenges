import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { useCart } from "../../hooks/useCart.js";
import styles from "./Menu.module.scss";

/**
 * Menú principal bajo el toldo. Cambia según quién navega:
 *  - Visitante: catálogo, tirilla, ingresar / registrarse.
 *  - Cliente:   + mis pedidos, chat, perfil, salir.
 *  - Admin:     + acceso a la trastienda.
 */
export default function Menu() {
  const { user, profile, isAdmin, signOut } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const close = () => setOpen(false);
  const logout = async () => {
    await signOut();
    close();
    navigate("/");
  };
  const link = ({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link);

  return (
    <header className={styles.header}>
      <div className={styles.awning} aria-hidden="true" />
      <div className={styles.bar}>
        <Link to="/" className={styles.brand} onClick={close}>
          <img src="/logo.png" alt="Tienda y Quesera Las 3 SSS" className={styles.logo} width="72" height="72" />
          <span className={styles.brandText}>
            <span className={styles.script}>las 3 SSS</span>
            <span className={styles.tagline}>Tienda y quesera · Vallegrande</span>
          </span>
        </Link>

        <button
          className={styles.burger}
          aria-expanded={open}
          aria-controls="menu-principal"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Cerrar" : "Menú"}
        </button>

        <nav id="menu-principal" className={`${styles.nav} ${open ? styles.open : ""}`}>
          <NavLink to="/" end className={link} onClick={close}>
            Mostrador
          </NavLink>
          {user && !isAdmin && (
            <>
              <NavLink to="/cuenta/pedidos" className={link} onClick={close}>
                Mis pedidos
              </NavLink>
              <NavLink to="/cuenta/chat" className={link} onClick={close}>
                Hablar con la tienda
              </NavLink>
            </>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={`${styles.link} ${styles.backroom}`} onClick={close}>
              Trastienda
            </NavLink>
          )}

          <NavLink to="/carrito" className={styles.cart} onClick={close}>
            Tirilla
            <span className={styles.count} aria-label={`${count} productos`}>
              {count}
            </span>
          </NavLink>

          {user ? (
            <div className={styles.account}>
              <NavLink to="/cuenta/perfil" className={styles.who} onClick={close}>
                {profile?.negocio || profile?.nombre || "Mi cuenta"}
              </NavLink>
              <button className={styles.logout} onClick={logout}>
                Salir
              </button>
            </div>
          ) : (
            <div className={styles.account}>
              <NavLink to="/ingresar" className={link} onClick={close}>
                Ingresar
              </NavLink>
              <NavLink to="/registro" className={styles.join} onClick={close}>
                Abrir cuenta
              </NavLink>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
