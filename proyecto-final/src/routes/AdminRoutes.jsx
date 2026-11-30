import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "../components/Admin/AdminLayout.jsx";
import Dashboard from "../pages/Admin/Dashboard/Dashboard.jsx";
import Commands from "../pages/Admin/Commands/Commands.jsx";
import Products from "../pages/Admin/Products/Products.jsx";
import Inbox from "../pages/Admin/Inbox/Inbox.jsx";

// Trastienda: solo rol admin (lo valida RequireAuth y, en la base, las políticas RLS)
export default function AdminRoutes() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="comandas" element={<Commands />} />
        <Route path="productos" element={<Products />} />
        <Route path="mensajes" element={<Inbox />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  );
}
