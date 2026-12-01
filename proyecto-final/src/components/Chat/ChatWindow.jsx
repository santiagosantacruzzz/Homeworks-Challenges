import { useEffect, useRef, useState } from "react";
import { useChat } from "../../hooks/useChat.js";
import { timeOnly } from "../../helpers/format.js";
import Loader from "../Shared/Loader.jsx";
import styles from "./ChatWindow.module.scss";

const QUICK = ["¿Ya salió mi pedido?", "¿Tienen queso costeño hoy?", "¿Me lo pueden fiar hasta el viernes?"];

/**
 * Libreta de mensajes cliente <-> tienda (Supabase Realtime).
 * La usan el cliente (su propia conversación) y el admin (la del cliente elegido).
 */
export default function ChatWindow({ clienteId, title, subtitle, pedidoId, quick = QUICK, side = "cliente" }) {
  const { messages, loading, send, me } = useChat(clienteId);
  const [text, setText] = useState(pedidoId ? `Sobre el pedido N.º ${pedidoId}: ` : "");
  const [error, setError] = useState(null);
  const bottom = useRef(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  const submit = async (e) => {
    e?.preventDefault();
    const value = text.trim();
    if (!value) return;
    setText("");
    setError(null);
    try {
      await send(value, pedidoId);
    } catch (err) {
      setError("No se pudo enviar. Revise su conexión.");
      setText(value);
    }
  };

  return (
    <section className={styles.window}>
      <header className={styles.head}>
        <div>
          <h2 className={styles.title}>{title}</h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        <span className={styles.live}>en vivo</span>
      </header>

      <div className={styles.page} aria-live="polite">
        {loading ? (
          <Loader label="Abriendo la libreta" />
        ) : messages.length === 0 ? (
          <p className={styles.empty}>
            {side === "cliente" ? "Escríbale a la tienda: le responden aquí mismo." : "Este cliente todavía no ha escrito."}
          </p>
        ) : (
          messages.map((m, i) => {
            const mine = m.autor_id === me;
            const fromStore = m.autor_id !== m.cliente_id;
            const newDay = i === 0 || new Date(m.created_at).toDateString() !== new Date(messages[i - 1].created_at).toDateString();
            return (
              <div key={m.id} className={styles.entry}>
                {newDay && <p className={styles.day}>{new Date(m.created_at).toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" })}</p>}
                <div className={`${styles.note} ${mine ? styles.mine : ""} ${fromStore ? styles.store : ""}`}>
                  <span className={styles.who}>{fromStore ? "Tienda" : mine ? "Usted" : "Cliente"}</span>
                  <p>{m.texto}</p>
                  <time>
                    {timeOnly(m.created_at)}
                    {mine && m.leido && " · leído"}
                  </time>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottom} />
      </div>

      {quick.length > 0 && messages.length < 3 && (
        <div className={styles.quick}>
          {quick.map((q) => (
            <button key={q} type="button" onClick={() => setText(q)}>
              {q}
            </button>
          ))}
        </div>
      )}

      <form className={styles.form} onSubmit={submit}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) submit(e);
          }}
          rows={1}
          maxLength={600}
          placeholder="Escriba aquí…"
          aria-label="Mensaje"
        />
        <button disabled={!text.trim()}>Enviar</button>
      </form>
      {error && <p className={styles.error}>{error}</p>}
    </section>
  );
}
