import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../hooks/useCart.js";
import { useAuth } from "../../hooks/useAuth.js";
import { DELIVERY } from "../../helpers/delivery.js";
import { money } from "../../helpers/format.js";
import Receipt from "../../components/Cart/Receipt.jsx";
import styles from "./Cart.module.scss";

export default function Cart() {
  const cart = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const missingForFree = DELIVERY.freeFrom - cart.subtotal;

  const checkout = () =>
    user ? navigate("/cuenta/pedir") : navigate("/ingresar", { state: { from: "/cuenta/pedir" } });

  if (cart.count === 0) {
    return (
      <div className={styles.empty}>
        <h1>La tirilla está en blanco</h1>
        <p>Pase por el mostrador y escoja lo que necesita.</p>
        {cart.canUndo && (
          <button className={styles.undoBig} onClick={cart.undo}>
            ↶ Deshacer: {cart.lastAction}
          </button>
        )}
        <Link to="/" className={styles.back}>
          Ir al mostrador
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <section className={styles.side}>
        <h1 className={styles.title}>Su tirilla</h1>
        <p className={styles.lead}>Revise cantidades antes de pedir. Lo que se pesa va de media libra en media libra.</p>

        <div className={styles.undoBox}>
          <p className={styles.kicker}>Pila de deshacer</p>
          {cart.canUndo ? (
            <button className={styles.undo} onClick={cart.undo}>
              ↶ Deshacer: <strong>{cart.lastAction}</strong>
            </button>
          ) : (
            <p className={styles.muted}>Sin cambios para deshacer.</p>
          )}
        </div>

        {missingForFree > 0 ? (
          <p className={styles.free}>
            Le faltan <strong>{money(missingForFree)}</strong> para el domicilio gratis.
          </p>
        ) : (
          <p className={`${styles.free} ${styles.got}`}>Domicilio gratis en este pedido.</p>
        )}

        <div className={styles.actions}>
          <button className={styles.order} onClick={checkout}>
            {user ? "Pedir ahora" : "Ingresar para pedir"}
          </button>
          <Link to="/" className={styles.more}>
            Seguir escogiendo
          </Link>
          <button className={styles.clear} onClick={cart.clear}>
            Vaciar tirilla
          </button>
        </div>
      </section>

      <div className={styles.paper}>
        <Receipt items={cart.items} subtotal={cart.subtotal} onSet={cart.setQuantity} onRemove={cart.remove} />
      </div>
    </div>
  );
}
