import { useState } from "react";
import { CATEGORIES } from "../../helpers/catalog.js";
import styles from "./ProductForm.module.scss";

const EMPTY = { nombre: "", categoria: "quesos", descripcion: "", precio: "", unidad: "und", paso: 1, stock: "", activo: true };

/** Formulario para crear o editar un producto (solo admin). */
export default function ProductForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(() => ({ ...EMPTY, ...initial }));
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const change = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => {
      const next = { ...f, [name]: type === "checkbox" ? checked : value };
      // lo que se pesa va de media libra; lo demás, de a uno
      if (name === "unidad") next.paso = value === "lb" ? 0.5 : 1;
      return next;
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSave({
        ...form,
        nombre: form.nombre.trim(),
        precio: Number(form.precio),
        stock: Number(form.stock),
        paso: Number(form.paso),
      });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={submit}>
      <h2 className={styles.title}>{initial?.id ? `Editar: ${initial.nombre}` : "Producto nuevo"}</h2>
      <div className={styles.grid}>
        <label className={styles.wide}>
          Nombre
          <input name="nombre" value={form.nombre} onChange={change} required minLength={3} />
        </label>
        <label>
          Categoría
          <select name="categoria" value={form.categoria} onChange={change}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Se vende por
          <select name="unidad" value={form.unidad} onChange={change}>
            <option value="und">Unidad</option>
            <option value="lb">Libra</option>
            <option value="paquete">Paquete</option>
            <option value="docena">Docena</option>
            <option value="litro">Litro</option>
          </select>
        </label>
        <label>
          Precio (COP)
          <input name="precio" type="number" min="50" step="50" value={form.precio} onChange={change} required />
        </label>
        <label>
          Existencias
          <input name="stock" type="number" min="0" step={form.paso} value={form.stock} onChange={change} required />
        </label>
        <label className={styles.wide}>
          Descripción
          <input name="descripcion" value={form.descripcion ?? ""} onChange={change} maxLength={120} />
        </label>
        <label className={styles.check}>
          <input type="checkbox" name="activo" checked={form.activo} onChange={change} />
          Visible en el mostrador
        </label>
      </div>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <button className={styles.save} disabled={busy}>
          {busy ? "Guardando…" : "Guardar"}
        </button>
        <button type="button" className={styles.cancel} onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
