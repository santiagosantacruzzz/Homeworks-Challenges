import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import Layout from "../components/Shared/Layout.jsx";
import Loader from "../components/Shared/Loader.jsx";
import Index from "../pages/Index/Index.jsx";
import Cart from "../pages/Cart/Cart.jsx";
import Login from "../pages/Login/Login.jsx";
import Register from "../pages/Register/Register.jsx";
import NotFound from "../pages/NotFound/NotFound.jsx";
import UserRoutes from "./UserRoutes.jsx";
import AdminRoutes from "./AdminRoutes.jsx";

/**
 * Rutas de la aplicación:
 *  - Públicas: catálogo, tirilla (carrito), ingresar, registro.
 *  - /cuenta/*  -> UserRoutes  (requiere sesión).
 *  - /admin/*   -> AdminRoutes (requiere sesión con rol admin).
 */
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Index />} />
        <Route path="carrito" element={<Cart />} />
        <Route path="ingresar" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="registro" element={<GuestOnly><Register /></GuestOnly>} />
        <Route path="cuenta/*" element={<RequireAuth><UserRoutes /></RequireAuth>} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="admin/*" element={<RequireAuth admin><AdminRoutes /></RequireAuth>} />
    </Routes>
  );
}

// Guarda de ruta privada: sin sesión manda a /ingresar y recuerda a dónde iba
function RequireAuth({ admin = false, children }) {
  const { user, isAdmin, loading, profile } = useAuth();
  const location = useLocation();
  if (loading || (user && !profile)) return <Loader label="Abriendo la tienda" />;
  if (!user) return <Navigate to="/ingresar" replace state={{ from: location.pathname }} />;
  if (admin && !isAdmin) return <Navigate to="/" replace />;
  return children;
}

// Quien ya tiene sesión no necesita ver login ni registro
function GuestOnly({ children }) {
  const { user, isAdmin, loading, profile } = useAuth();
  const location = useLocation();
  if (loading) return <Loader />;
  if (user && !profile) return <Loader label="Entrando" />;
  if (user) return <Navigate to={isAdmin ? "/admin" : location.state?.from ?? "/"} replace />;
  return children;
}
