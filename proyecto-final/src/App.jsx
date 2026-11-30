import { AuthProvider } from "./context/AuthContext.jsx";
import { CatalogProvider } from "./context/CatalogContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import AppRoutes from "./routes/AppRoutes.jsx";

export default function App() {
  return (
    <AuthProvider>
      <CatalogProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </CatalogProvider>
    </AuthProvider>
  );
}
