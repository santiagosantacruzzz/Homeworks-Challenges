/**
 * LISTA DOBLEMENTE ENLAZADA — se usa para el CARRITO (la "tirilla").
 *
 * Cada renglón del carrito es un nodo con `prev` y `next`.
 * ¿Por qué lista y no arreglo?
 *  - Quitar un renglón del medio es O(1) cuando ya tenemos el nodo
 *    (solo se reenganchan prev y next, no se corre el resto del arreglo).
 *  - Agregar al final es O(1) gracias a `tail`.
 *  - Se puede recorrer en los dos sentidos: la tirilla se imprime de
 *    arriba hacia abajo y el "deshacer" reinserta en su posición.
 *  - Un Map auxiliar (id -> nodo) evita buscar el nodo recorriendo: O(1).
 */
export class ListNode {
  constructor(value) {
    this.value = value;
    this.prev = null;
    this.next = null;
  }
}

export default class DoublyLinkedList {
  constructor(key = (v) => v.id) {
    this.head = null;
    this.tail = null;
    this.length = 0;
    this.key = key;
    this.index = new Map();
  }

  // Inserta al final. O(1)
  append(value) {
    const node = new ListNode(value);
    if (!this.head) {
      this.head = this.tail = node;
    } else {
      node.prev = this.tail;
      this.tail.next = node;
      this.tail = node;
    }
    this.index.set(this.key(value), node);
    this.length++;
    return node;
  }

  // Inserta al inicio. O(1)
  prepend(value) {
    const node = new ListNode(value);
    if (!this.head) {
      this.head = this.tail = node;
    } else {
      node.next = this.head;
      this.head.prev = node;
      this.head = node;
    }
    this.index.set(this.key(value), node);
    this.length++;
    return node;
  }

  /**
   * Inserta en una posición (0 = inicio). Lo usa el "deshacer" para
   * devolver un producto exactamente al renglón donde estaba. O(n)
   */
  insertAt(position, value) {
    if (position <= 0 || !this.head) return this.prepend(value);
    if (position >= this.length) return this.append(value);

    let current = this.head;
    for (let i = 0; i < position; i++) current = current.next;

    const node = new ListNode(value);
    node.prev = current.prev;
    node.next = current;
    current.prev.next = node;
    current.prev = node;
    this.index.set(this.key(value), node);
    this.length++;
    return node;
  }

  find(id) {
    return this.index.get(id) ?? null;
  }

  // Posición de un nodo contando desde head. O(n)
  positionOf(id) {
    let i = 0;
    for (let n = this.head; n; n = n.next, i++) {
      if (this.key(n.value) === id) return i;
    }
    return -1;
  }

  // Cambia el valor guardado en un nodo sin moverlo. O(1)
  update(id, updater) {
    const node = this.find(id);
    if (!node) return false;
    node.value = updater(node.value);
    return true;
  }

  // Desengancha el nodo: prev.next salta al siguiente y next.prev al anterior. O(1)
  remove(id) {
    const node = this.find(id);
    if (!node) return null;

    if (node.prev) node.prev.next = node.next;
    else this.head = node.next;

    if (node.next) node.next.prev = node.prev;
    else this.tail = node.prev;

    node.prev = node.next = null;
    this.index.delete(id);
    this.length--;
    return node.value;
  }

  clear() {
    this.head = this.tail = null;
    this.length = 0;
    this.index.clear();
  }

  isEmpty() {
    return this.length === 0;
  }

  // Recorrido de head a tail
  toArray() {
    const out = [];
    for (let n = this.head; n; n = n.next) out.push(n.value);
    return out;
  }

  // Recorrido de tail a head (usa los punteros prev)
  toArrayReverse() {
    const out = [];
    for (let n = this.tail; n; n = n.prev) out.push(n.value);
    return out;
  }

  reduce(fn, initial) {
    let acc = initial;
    for (let n = this.head; n; n = n.next) acc = fn(acc, n.value);
    return acc;
  }

  // Copia independiente: React necesita una referencia nueva para re-renderizar
  clone() {
    const copy = new DoublyLinkedList(this.key);
    for (let n = this.head; n; n = n.next) copy.append({ ...n.value });
    return copy;
  }

  static from(values, key) {
    const list = new DoublyLinkedList(key);
    values.forEach((v) => list.append(v));
    return list;
  }
}
