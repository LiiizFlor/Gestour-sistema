import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { RolUsuario } from "../types/usuario";

interface ProtectedRouteProps {
  roles?: RolUsuario[];
}

export function ProtectedRoute({ roles }: ProtectedRouteProps) {
  const { usuario, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to="/panel" replace />;
  }

  return <Outlet />;
}
