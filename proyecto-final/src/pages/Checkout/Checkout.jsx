import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../hooks/useCart.js";
import { useDeliveryRoute } from "../../hooks/useDeliveryRoute.js";
import { checkDelivery, deliveryFee, DELIVERY } from "../../helpers/delivery.js";
import { meters, money } from "../../helpers/format.js";
import { placeOrder } from "../../services/orders.js";
import DeliveryMap from "../../components/Cart/DeliveryMap.jsx";
import Receipt from "../../components/Cart/Receipt.jsx";
import Notice from "../../components/Shared/Notice.jsx";
import styles from "./Checkout.module.scss";

export default function Checkout() {
  const cart = useCart();
  const navigate = useNavigate();
  const { point, setPoint, route } = useDeliveryRoute();
  const [type, setType] = useState("domicilio");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  if (cart.count === 0) {
    return (
      <div className={styles.empty}>
        <h1>No hay nada en la tirilla</h1>
        <Link to="/">Volver al mostrador</Link>
      </div>
    );
  }

  const isDelivery = type === "domicilio";
  const check = isDelivery ? checkDelivery({ distance: route?.distance, subtotal: cart.subtotal }) : { ok: true };
  const fee = isDelivery && route ? deliveryFee(route.distance, cart.subtotal) : 0;
  const canSend = check.ok && (!isDelivery || address.trim().length >= 6) && !sending;

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      const id = await placeOrder({
        items: cart.items,
        note,
        delivery: isDelivery
          ? { type, address: address.trim(), point, distance: route.distance, route: route.path }
          : { type },
      });
      cart.clear();
      navigate("/cuenta/pedidos", { state: { justPlaced: id } });
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  };

  return (
    <form className={styles.page} onSubmit={submit}>
      <section className={styles.main}>
        <h1 className={styles.title}>¿Cómo se lo entregamos?</h1>

        <div className={styles.toggle} role="radiogroup" aria-label="Tipo de entrega">
          {[
            ["domicilio", "A domicilio", "Lo llevamos en moto"],
            ["recoger", "Recojo en tienda", "Listo en 15 minutos"],
          ].map(([value, label, hint]) => (
            <label key={value} className={`${styles.option} ${type === value ? styles.chosen : ""}`}>
              <input type="radio" name="tipo" value={value} checked={type === value} onChange={() => setType(value)} />
              <strong>{label}</strong>
              <span>{hint}</span>
            </label>
          ))}
        </div>

        {isDelivery && (
          <>
            <DeliveryMap point={point} route={route} onPick={setPoint} />

            <div className={styles.routeBox}>
              {route ? (
                <>
                  <div>
                    <p className={styles.kicker}>Ruta más corta · Dijkstra</p>
                    <p className={styles.routeText}>
                      {route.blocks} cuadras hasta {route.corner.label}
                    </p>
                  </div>
                  <dl className={styles.facts}>
                    <div>
                      <dt>Distancia</dt>
                      <dd>{meters(route.distance)}</dd>
                    </div>
                    <div>
                      <dt>Domicilio</dt>
                      <dd>{fee === 0 ? "Gratis" : money(fee)}</dd>
                    </div>
                  </dl>
                </>
              ) : (
                <p className={styles.muted}>
                  Tarifa: {money(DELIVERY.baseFee)} + {money(DELIVERY.perBlockFee)} por cada {DELIVERY.blockMeters} m de ruta.
                  Gratis desde {money(DELIVERY.freeFrom)}.
                </p>
              )}
            </div>

            <label className={styles.label}>
              Dirección y referencias
              <input
                className={styles.input}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Cra 24 # 83-15, casa esquinera de reja verde"
                required
                minLength={6}
              />
            </label>
          </>
        )}

        <label className={styles.label}>
          <span>
            Nota para la tienda <span className={styles.optional}>(opcional)</span>
          </span>
          <textarea
            className={styles.input}
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="El jamón tajado delgadito, por favor"
            maxLength={300}
          />
        </label>
      </section>

      <aside className={styles.summary}>
        <Receipt
          readOnly
          title="PEDIDO"
          items={cart.items}
          subtotal={cart.subtotal}
          extra={isDelivery ? [{ label: "Domicilio", value: fee }] : []}
          footer={
            <>
              {!check.ok && <Notice inline>{check.motivo}</Notice>}
              {error && <Notice tone="error" inline>{error}</Notice>}
              <button type="submit" className={styles.submit} disabled={!canSend}>
                {sending ? "Enviando…" : "Confirmar pedido"}
              </button>
              <p className={styles.small}>
                La tienda revisa precios y existencias al confirmar: si algo se agotó, no se cobra nada.
              </p>
            </>
          }
        />
      </aside>
    </form>
  );
}
