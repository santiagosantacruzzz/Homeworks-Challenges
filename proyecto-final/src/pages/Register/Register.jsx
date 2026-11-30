import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { isConnected } from "../../lib/supabase.js";
import Notice from "../../components/Shared/Notice.jsx";
import styles from "./Register.module.scss";

export default function Register() {
  const { signUp } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ nombre: "", negocio: "", telefono: "", email: "", password: "" });
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!/^3\d{9}$/.test(form.telefono.replace(/\s/g, ""))) {
      setError("El celular debe tener 10 dígitos y empezar por 3");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { needsConfirmation } = await signUp({
        ...form,
        email: form.email.trim(),
        telefono: form.telefono.replace(/\s/g, ""),
        nombre: form.nombre.trim(),
        negocio: form.negocio.trim() || null,
      });
      if (needsConfirmation) setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <h1 className={styles.title}>Revise su correo</h1>
          <p>Le mandamos un enlace a <strong>{form.email}</strong> para confirmar la cuenta. Después puede ingresar.</p>
          <Link to="/ingresar" className={styles.submit} style={{ textDecoration: "none" }}>
            Ir a ingresar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <form className={styles.card} onSubmit={submit}>
        <p className={styles.kicker}>Ficha de cliente</p>
        <h1 className={styles.title}>Abrir cuenta</h1>

        <label className={styles.label}>
          Nombre
          <input className={styles.input} name="nombre" value={form.nombre} onChange={change} autoComplete="name" required minLength={3} />
        </label>
        <label className={styles.label}>
          <span>
            Negocio <span className={styles.hint}>(si compra para una tienda, panadería…)</span>
          </span>
          <input className={styles.input} name="negocio" value={form.negocio} onChange={change} placeholder="Opcional" />
        </label>
        <div className={styles.row}>
          <label className={styles.label}>
            Celular
            <input className={styles.input} name="telefono" value={form.telefono} onChange={change} inputMode="tel" autoComplete="tel" required placeholder="3001234567" />
          </label>
          <label className={styles.label}>
            Correo
            <input className={styles.input} type="email" name="email" value={form.email} onChange={change} autoComplete="email" required />
          </label>
        </div>
        <label className={styles.label}>
          Contraseña
          <input className={styles.input} type="password" name="password" value={form.password} onChange={change} autoComplete="new-password" required minLength={6} />
        </label>

        {error && <Notice tone="error" inline>{error}</Notice>}
        {!isConnected && <Notice inline>Sin conexión a Supabase no se pueden crear cuentas.</Notice>}

        <button className={styles.submit} disabled={busy || !isConnected}>
          {busy ? "Creando…" : "Crear cuenta"}
        </button>
        <p className={styles.switch}>
          ¿Ya tiene cuenta? <Link to="/ingresar" state={location.state}>Ingrese</Link>
        </p>
      </form>
    </div>
  );
}
