import { useEffect, useState } from "react";

// Espera a que el usuario deje de escribir antes de buscar
export function useDebounce(value, delay = 120) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
