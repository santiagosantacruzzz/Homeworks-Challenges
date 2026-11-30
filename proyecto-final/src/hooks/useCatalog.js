import { useContext } from "react";
import { CatalogContext } from "../context/CatalogContext.jsx";

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog debe usarse dentro de <CatalogProvider>");
  return ctx;
}
