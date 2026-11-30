/**
 * COLA (FIFO) — el "riel de comandas" del administrador.
 *
 * Los pedidos se despachan en el orden en que llegan: el primero que
 * entra es el primero que se atiende. Es la regla justa en una tienda
 * de barrio y por eso una cola es la estructura natural.
 *  - enqueue: un pedido nuevo llega (en vivo, por Supabase Realtime) y
 *    se cuelga al final del riel. O(1)
 *  - dequeue: el tendero toma la comanda del frente. O(1)
 * Implementada con nodos enlazados (front/rear) para que sacar del
 * frente no cueste O(n) como `Array.shift()`.
 */
class QueueNode {
  constructor(value) {
    this.value = value;
    this.next = null;
  }
}

export default class Queue {
  constructor(key = (v) => v.id) {
    this.front = null;
    this.rear = null;
    this.size = 0;
    this.key = key;
  }

  enqueue(value) {
    const node = new QueueNode(value);
    if (this.rear) this.rear.next = node;
    else this.front = node;
    this.rear = node;
    this.size++;
  }

  dequeue() {
    if (!this.front) return undefined;
    const { value } = this.front;
    this.front = this.front.next;
    if (!this.front) this.rear = null;
    this.size--;
    return value;
  }

  peek() {
    return this.front?.value;
  }

  isEmpty() {
    return this.size === 0;
  }

  has(id) {
    for (let n = this.front; n; n = n.next) if (this.key(n.value) === id) return true;
    return false;
  }

  /**
   * Saca un elemento que no está al frente (un pedido cancelado por el
   * cliente). No es una operación "pura" de cola, pero en la vida real
   * pasa; se hace recorriendo los nodos. O(n)
   */
  removeById(id) {
    let prev = null;
    for (let n = this.front; n; prev = n, n = n.next) {
      if (this.key(n.value) !== id) continue;
      if (prev) prev.next = n.next;
      else this.front = n.next;
      if (n === this.rear) this.rear = prev;
      this.size--;
      return n.value;
    }
    return undefined;
  }

  // Del frente al final
  toArray() {
    const out = [];
    for (let n = this.front; n; n = n.next) out.push(n.value);
    return out;
  }

  static from(values, key) {
    const q = new Queue(key);
    values.forEach((v) => q.enqueue(v));
    return q;
  }
}
