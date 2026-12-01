import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import DoublyLinkedList from "../structures/DoublyLinkedList.js";
import Stack from "../structures/Stack.js";

export const CartContext = createContext(null);

const STORAGE_KEY = "las-tres-sss:carrito";

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Carrito = LISTA DOBLEMENTE ENLAZADA de renglones { id, nombre, precio, unidad, paso, cantidad }.
 * Historial = PILA de acciones inversas para "deshacer".
 *
 * Las estructuras son mutables; React necesita una referencia nueva para
 * re-renderizar, así que cada operación trabaja sobre un clone() y se guarda.
 */
export function CartProvider({ children }) {
  const [list, setList] = useState(() => DoublyLinkedList.from(loadSaved()));
  const [history, setHistory] = useState(() => new Stack(15));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.toArray()));
    } catch {
      /* el navegador no deja guardar: el carrito vive en memoria */
    }
  }, [list]);

  const commit = useCallback((mutate, undoAction) => {
    setList((prev) => {
      const next = prev.clone();
      mutate(next);
      return next;
    });
    if (undoAction) {
      setHistory((prev) => {
        const next = prev.clone();
        next.push(undoAction);
        return next;
      });
    }
  }, []);

  const add = useCallback(
    (product, cantidad = product.paso ?? 1) => {
      const existing = list.find(product.id);
      if (existing) {
        const before = existing.value.cantidad;
        commit((l) => l.update(product.id, (v) => ({ ...v, cantidad: round(v.cantidad + cantidad) })), {
          type: "set",
          id: product.id,
          cantidad: before,
          label: `+${cantidad} ${product.nombre}`,
        });
      } else {
        const line = {
          id: product.id,
          nombre: product.nombre,
          precio: product.precio,
          unidad: product.unidad,
          paso: Number(product.paso ?? 1),
          categoria: product.categoria,
          cantidad,
        };
        commit((l) => l.append(line), { type: "remove", id: product.id, label: `agregar ${product.nombre}` });
      }
    },
    [list, commit]
  );

  const remove = useCallback(
    (id) => {
      const node = list.find(id);
      if (!node) return;
      const position = list.positionOf(id);
      const value = { ...node.value };
      commit((l) => l.remove(id), { type: "insert", position, value, label: `quitar ${value.nombre}` });
    },
    [list, commit]
  );

  const setQuantity = useCallback(
    (id, cantidad) => {
      const node = list.find(id);
      if (!node) return;
      if (cantidad <= 0) return remove(id);
      commit((l) => l.update(id, (v) => ({ ...v, cantidad: round(cantidad) })), {
        type: "set",
        id,
        cantidad: node.value.cantidad,
        label: `cantidad de ${node.value.nombre}`,
      });
    },
    [list, commit, remove]
  );

  // Saca el tope de la pila y aplica la acción inversa
  const undo = useCallback(() => {
    const action = history.peek();
    if (!action) return;
    setHistory((prev) => {
      const next = prev.clone();
      next.pop();
      return next;
    });
    setList((prev) => {
      const next = prev.clone();
      if (action.type === "insert") next.insertAt(action.position, action.value);
      if (action.type === "remove") next.remove(action.id);
      if (action.type === "set") next.update(action.id, (v) => ({ ...v, cantidad: action.cantidad }));
      return next;
    });
  }, [history]);

  const clear = useCallback(() => {
    setList(new DoublyLinkedList());
    setHistory(new Stack(15));
  }, []);

  const value = useMemo(() => {
    const items = list.toArray();
    return {
      items,
      count: list.length,
      subtotal: list.reduce((s, i) => s + Math.round(i.precio * i.cantidad), 0),
      quantityOf: (id) => list.find(id)?.value.cantidad ?? 0,
      add,
      setQuantity,
      remove,
      undo,
      canUndo: !history.isEmpty(),
      lastAction: history.peek()?.label ?? null,
      clear,
    };
  }, [list, history, add, setQuantity, remove, undo, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

const round = (n) => Math.round(n * 100) / 100;
