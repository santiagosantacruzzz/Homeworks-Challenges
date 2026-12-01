import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import Notice from "../../components/Shared/Notice.jsx";
import styles from "./Profile.module.scss";

export default function Profile() {
  const { profile, user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    nombre: profile?.nombre ?? "",
    negocio: profile?.negocio ?? "",
    telefono: profile?.telefono ?? "",
  });
  const [status, setStatus] = useState(null);

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({ ...form, negocio: form.negocio.trim() || null });
      setStatus({ tone: "ok", text: "Datos guardados" });
    } catch (err) {
      setStatus({ tone: "error", text: err.message });
    }
  };

  return (
    <form className={styles.card} onSubmit={submit}>
      <p className={styles.kicker}>Ficha de cliente</p>
      <h1 className={styles.title}>{profile?.negocio || profile?.nombre}</h1>
      <p className={styles.email}>{user.email}</p>
      <label className={styles.label}>
        Nombre
        <input className={styles.input} name="nombre" value={form.nombre} onChange={change} required />
      </label>
      <label className={styles.label}>
        Negocio
        <input className={styles.input} name="negocio" value={form.negocio} onChange={change} />
      </label>
      <label className={styles.label}>
        Celular
        <input className={styles.input} name="telefono" value={form.telefono} onChange={change} inputMode="tel" />
      </label>
      {status && <Notice tone={status.tone} inline>{status.text}</Notice>}
      <button className={styles.submit}>Guardar</button>
    </form>
  );
}
