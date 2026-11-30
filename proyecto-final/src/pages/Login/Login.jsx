import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { isConnected } from "../../lib/supabase.js";
import Notice from "../../components/Shared/Notice.jsx";
import styles from "./Login.module.scss";

export default function Login() {
  const { signIn } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await signIn(form.email.trim(), form.password);
      // GuestOnly redirige solo cuando aparece la sesión
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className={styles.page}>
      <form className={styles.card} onSubmit={submit}>
        <p className={styles.kicker}>Clientes y negocios</p>
        <h1 className={styles.title}>Ingresar</h1>
        {location.state?.from && <p className={styles.reason}>Para pedir necesita entrar con su cuenta.</p>}

        <label className={styles.label}>
          Correo
          <input className={styles.input} type="email" name="email" value={form.email} onChange={change} autoComplete="email" required />
        </label>
        <label className={styles.label}>
          Contraseña
          <input className={styles.input} type="password" name="password" value={form.password} onChange={change} autoComplete="current-password" required minLength={6} />
        </label>

        {error && <Notice tone="error" inline>{error}</Notice>}
        {!isConnected && <Notice inline>Sin conexión a Supabase no se puede ingresar.</Notice>}

        <button className={styles.submit} disabled={busy || !isConnected}>
          {busy ? "Entrando…" : "Entrar"}
        </button>
        <p className={styles.switch}>
          ¿Primera vez? <Link to="/registro" state={location.state}>Abra su cuenta</Link>
        </p>
      </form>
    </div>
  );
}
