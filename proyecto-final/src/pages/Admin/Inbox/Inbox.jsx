import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { fetchInbox, subscribeMessages } from "../../../services/messages.js";
import { timeAgo } from "../../../helpers/format.js";
import { initials } from "../../../helpers/text.js";
import ChatWindow from "../../../components/Chat/ChatWindow.jsx";
import Loader from "../../../components/Shared/Loader.jsx";
import styles from "./Inbox.module.scss";

const QUICK_STORE = ["Ya va en camino, veci.", "Sí hay, ¿se lo separo?", "Listo para recoger en la tienda."];

export default function Inbox() {
  const location = useLocation();
  const [threads, setThreads] = useState([]);
  const [active, setActive] = useState(location.state?.cliente ?? null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setThreads(await fetchInbox());
    setLoading(false);
  }, []);

  // Cualquier mensaje nuevo reordena la bandeja (Realtime sin filtro)
  useEffect(() => {
    load();
    return subscribeMessages(() => load());
  }, [load]);

  if (loading) return <Loader label="Revisando mensajes" />;

  const current = threads.find((t) => t.clienteId === active);

  return (
    <div className={styles.page}>
      <aside className={styles.inbox}>
        <h1 className={styles.title}>Mensajes</h1>
        {threads.length === 0 && <p className={styles.muted}>Ningún cliente ha escrito todavía.</p>}
        <ul className={styles.threads}>
          {threads.map((t) => {
            const name = t.profile?.negocio || t.profile?.nombre || "Cliente";
            return (
              <li key={t.clienteId}>
                <button className={`${styles.thread} ${active === t.clienteId ? styles.on : ""}`} onClick={() => setActive(t.clienteId)}>
                  <span className={styles.avatar}>{initials(name)}</span>
                  <span className={styles.body}>
                    <strong>{name}</strong>
                    <span className={styles.preview}>{t.last.texto}</span>
                  </span>
                  <span className={styles.meta}>
                    {timeAgo(t.last.created_at)}
                    {t.unread > 0 && active !== t.clienteId && <em>{t.unread}</em>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {active ? (
        <ChatWindow
          key={active}
          clienteId={active}
          side="tienda"
          quick={QUICK_STORE}
          title={current?.profile?.negocio || current?.profile?.nombre || "Cliente"}
          subtitle={current?.profile?.negocio ? current.profile.nombre : "Conversación con la tienda"}
        />
      ) : (
        <div className={styles.placeholder}>Escoja una conversación de la izquierda.</div>
      )}
    </div>
  );
}
