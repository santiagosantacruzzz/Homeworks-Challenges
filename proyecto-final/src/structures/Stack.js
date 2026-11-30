/**
 * PILA (LIFO) — historial de "deshacer" del carrito.
 *
 * Cada vez que el cliente quita un producto o cambia una cantidad se
 * apila la acción contraria. "Deshacer" saca la ÚLTIMA acción (tope),
 * que es justo lo que se espera: se deshace primero lo más reciente.
 * Se implementa con nodos enlazados: push y pop son O(1).
 * Tiene un límite para no crecer sin fin; al pasarlo se descarta la
 * acción más antigua (el fondo).
 */
class StackNode {
  constructor(value, below = null) {
    this.value = value;
    this.below = below;
  }
}

export default class Stack {
  constructor(limit = 15) {
    this.top = null;
    this.size = 0;
    this.limit = limit;
  }

  push(value) {
    this.top = new StackNode(value, this.top);
    this.size++;
    if (this.size > this.limit) this.dropBottom();
  }

  pop() {
    if (!this.top) return undefined;
    const { value } = this.top;
    this.top = this.top.below;
    this.size--;
    return value;
  }

  peek() {
    return this.top?.value;
  }

  isEmpty() {
    return this.size === 0;
  }

  clear() {
    this.top = null;
    this.size = 0;
  }

  // Quita el elemento del fondo (el más viejo). O(n), solo pasa al llenarse
  dropBottom() {
    if (this.size <= 1) return this.clear();
    let n = this.top;
    while (n.below.below) n = n.below;
    n.below = null;
    this.size--;
  }

  // De tope a fondo
  toArray() {
    const out = [];
    for (let n = this.top; n; n = n.below) out.push(n.value);
    return out;
  }

  clone() {
    const copy = new Stack(this.limit);
    this.toArray().reverse().forEach((v) => copy.push(v));
    return copy;
  }
}
