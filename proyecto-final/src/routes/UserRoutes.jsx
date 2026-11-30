import { Navigate, Route, Routes } from "react-router-dom";
import Checkout from "../pages/Checkout/Checkout.jsx";
import Orders from "../pages/Orders/Orders.jsx";
import Chat from "../pages/Chat/Chat.jsx";
import Profile from "../pages/Profile/Profile.jsx";

// Rutas privadas del cliente (ya pasaron por RequireAuth en AppRoutes)
export default function UserRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to="pedidos" replace />} />
      <Route path="pedir" element={<Checkout />} />
      <Route path="pedidos" element={<Orders />} />
      <Route path="chat" element={<Chat />} />
      <Route path="perfil" element={<Profile />} />
      <Route path="*" element={<Navigate to="pedidos" replace />} />
    </Routes>
  );
}
