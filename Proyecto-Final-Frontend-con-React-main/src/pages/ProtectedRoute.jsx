
// Objetivo: Proteger rutas; si no hay sesión, redirige a Login.
//           Si hay restricción de roles, valida que el rol esté permitido.


import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { getSession } from "../services/AuthService";

function ProtectedRoute({ allowedRoles }) {
  // [Proceso] 1) Leer la sesión desde localStorage.
  const sesion = getSession();

  // [Proceso] 2) Si no hay sesión, mandamos a Login.
  if (!sesion) return <Navigate to="/Login" replace />;

  // [Proceso] 3) Si hay roles específicos y el actual no está, mandamos a Home.
  if (allowedRoles && !allowedRoles.includes(sesion.rol)) {
    return <Navigate to="/Home" replace />;
  }

  // [Proceso] 4) Si todo ok, renderizamos la ruta hija.
  return <Outlet />;
}

export default ProtectedRoute;



