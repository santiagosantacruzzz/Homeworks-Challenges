/**
 * HEAP BINARIO genérico, guardado en un arreglo por niveles:
 *   hijo izquierdo = 2i + 1, hijo derecho = 2i + 2, padre = ⌊(i − 1) / 2⌋
 *
 * `higher(a, b)` devuelve true cuando `a` debe quedar ARRIBA de `b`.
 * Con eso la misma clase sirve para los dos usos del proyecto:
 *  - MAX HEAP de productos por unidades vendidas -> "Lo más pedido" (Top K).
 *  - MIN HEAP por distancia acumulada -> cola de prioridad de Dijkstra
 *    para la ruta del domicilio (ver Graph.js).
 * push y pop son O(log n); peek es O(1); construir desde un arreglo es O(n).
 */
export default class Heap {
  constructor(higher, initial = []) {
    this.higher = higher;
    this.items = [...initial];
    if (this.items.length) this.heapify();
  }

  static max(by = (x) => x, initial = []) {
    return new Heap((a, b) => by(a) > by(b), initial);
  }

  static min(by = (x) => x, initial = []) {
    return new Heap((a, b) => by(a) < by(b), initial);
  }

  size() {
    return this.items.length;
  }

  isEmpty() {
    return this.items.length === 0;
  }

  peek() {
    return this.items[0];
  }

  push(value) {
    this.items.push(value);
    this.siftUp(this.items.length - 1);
  }

  pop() {
    if (!this.items.length) return undefined;
    const last = this.items.length - 1;
    this.swap(0, last);
    const top = this.items.pop();
    this.siftDown(0);
    return top;
  }

  heapify() {
    for (let i = Math.floor(this.items.length / 2) - 1; i >= 0; i--) this.siftDown(i);
  }

  siftUp(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (!this.higher(this.items[i], this.items[parent])) break;
      this.swap(i, parent);
      i = parent;
    }
  }

  siftDown(i) {
    const n = this.items.length;
    for (;;) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let best = i;
      if (l < n && this.higher(this.items[l], this.items[best])) best = l;
      if (r < n && this.higher(this.items[r], this.items[best])) best = r;
      if (best === i) break;
      this.swap(i, best);
      i = best;
    }
  }

  swap(i, j) {
    [this.items[i], this.items[j]] = [this.items[j], this.items[i]];
  }

  /**
   * Los K de más prioridad SIN dañar el heap: se trabaja sobre una copia
   * (que ya es un heap válido) y se hace pop K veces. O(n + k log n)
   */
  topK(k) {
    const copy = new Heap(this.higher);
    copy.items = [...this.items];
    const out = [];
    while (out.length < k && !copy.isEmpty()) out.push(copy.pop());
    return out;
  }

  // El arreglo interno por niveles (para dibujar el árbol en el panel)
  levels() {
    const rows = [];
    for (let start = 0, width = 1; start < this.items.length; start += width, width *= 2) {
      rows.push(this.items.slice(start, start + width));
    }
    return rows;
  }
}
