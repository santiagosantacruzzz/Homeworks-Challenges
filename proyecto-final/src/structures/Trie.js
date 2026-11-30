import { normalize } from "../helpers/text.js";

/**
 * TRIE (árbol de prefijos) — buscador con autocompletado del catálogo.
 *
 * Cada arista es una letra; el camino desde la raíz forma la palabra.
 * Se indexa cada PALABRA del nombre del producto ("queso costeño" ->
 * "queso" y "costeno") y también la categoría, así escribir "cos"
 * encuentra el queso costeño aunque no empiece por esa palabra.
 *
 * Buscar un prefijo cuesta O(L) (L = letras escritas), sin importar
 * cuántos productos haya; un filtro con `includes` sería O(n · m).
 */
export class TrieNode {
  constructor(char = null) {
    this.char = char;
    this.children = new Map();
    this.isEndOfWord = false;
    this.ids = new Set(); // productos que terminan en este nodo
  }
}

export default class Trie {
  constructor() {
    this.root = new TrieNode();
    this.wordCount = 0;
    this.nodeCount = 1;
  }

  insertWord(word, id) {
    const key = normalize(word);
    if (!key) return;
    let current = this.root;
    for (const ch of key) {
      if (!current.children.has(ch)) {
        current.children.set(ch, new TrieNode(ch));
        this.nodeCount++;
      }
      current = current.children.get(ch);
    }
    if (!current.isEndOfWord) this.wordCount++;
    current.isEndOfWord = true;
    current.ids.add(id);
  }

  // Indexa todas las palabras de un texto (nombre, categoría)
  insert(text, id) {
    normalize(text)
      .split(/\s+/)
      .filter((w) => w.length > 1)
      .forEach((w) => this.insertWord(w, id));
  }

  // Quita un producto de todas sus palabras y poda ramas vacías
  remove(text, id) {
    normalize(text)
      .split(/\s+/)
      .filter((w) => w.length > 1)
      .forEach((w) => this.removeWord(w, id));
  }

  removeWord(word, id) {
    const path = [this.root];
    let current = this.root;
    for (const ch of word) {
      current = current.children.get(ch);
      if (!current) return false;
      path.push(current);
    }
    current.ids.delete(id);
    if (current.ids.size > 0) return true;
    if (current.isEndOfWord) {
      current.isEndOfWord = false;
      this.wordCount--;
    }
    for (let i = path.length - 1; i > 0; i--) {
      const node = path[i];
      if (node.isEndOfWord || node.children.size > 0) break;
      path[i - 1].children.delete(node.char);
      this.nodeCount--;
    }
    return true;
  }

  nodeFor(prefix) {
    let current = this.root;
    for (const ch of normalize(prefix)) {
      current = current.children.get(ch);
      if (!current) return null;
    }
    return current;
  }

  search(word) {
    const node = this.nodeFor(word);
    return Boolean(node?.isEndOfWord);
  }

  startsWith(prefix) {
    return this.nodeFor(prefix) !== null;
  }

  /**
   * Palabras completas que empiezan por el prefijo (DFS desde el nodo
   * del prefijo). Sirven como sugerencias debajo del buscador.
   */
  suggestions(prefix, limit = 6) {
    const key = normalize(prefix);
    const start = this.nodeFor(key);
    if (!start) return [];
    const out = [];
    const dfs = (node, built) => {
      if (out.length >= limit) return;
      if (node.isEndOfWord) out.push({ word: built, count: node.ids.size });
      [...node.children.keys()].sort().forEach((ch) => dfs(node.children.get(ch), built + ch));
    };
    dfs(start, key);
    return out;
  }

  /**
   * Ids de productos que coinciden con TODAS las palabras escritas.
   * "queso cos" = (productos con palabra que empieza por "queso")
   *             ∩ (productos con palabra que empieza por "cos").
   */
  searchIds(query) {
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    if (!terms.length) return null; // sin filtro
    let result = null;
    for (const term of terms) {
      const ids = this.collectIds(term);
      result = result ? new Set([...result].filter((id) => ids.has(id))) : ids;
      if (!result.size) break;
    }
    return result;
  }

  collectIds(prefix) {
    const start = this.nodeFor(prefix);
    const ids = new Set();
    if (!start) return ids;
    const stack = [start];
    while (stack.length) {
      const node = stack.pop();
      node.ids.forEach((id) => ids.add(id));
      node.children.forEach((child) => stack.push(child));
    }
    return ids;
  }

  // Letras del prefijo que sí existen en el árbol (para pintar el "camino")
  path(prefix) {
    const steps = [];
    let current = this.root;
    let broken = false;
    for (const ch of normalize(prefix)) {
      const next = broken ? null : current.children.get(ch);
      if (!next) {
        broken = true;
        steps.push({ char: ch, exists: false });
        continue;
      }
      current = next;
      steps.push({ char: ch, exists: true, branches: next.children.size });
    }
    return steps;
  }
}
