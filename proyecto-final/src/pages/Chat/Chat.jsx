import { useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import ChatWindow from "../../components/Chat/ChatWindow.jsx";
import styles from "./Chat.module.scss";

export default function Chat() {
  const { user } = useAuth();
  const pedido = useLocation().state?.pedido;

  return (
    <div className={styles.page}>
      <aside className={styles.aside}>
        <h1 className={styles.title}>Hablar con la tienda</h1>
        <p>Pregunte por existencias, pida algo que no está en el mostrador o consulte cómo va su domicilio.</p>
        <ul className={styles.facts}>
          <li>Le responde quien esté en la caja.</li>
          <li>Los mensajes llegan al instante, sin recargar.</li>
          <li>Si su pregunta es de un pedido, entre desde «Mis pedidos» y queda ligada a él.</li>
        </ul>
      </aside>
      <ChatWindow clienteId={user.id} title="Las Tres SSS" subtitle="Libreta de mensajes" pedidoId={pedido} />
    </div>
  );
}
