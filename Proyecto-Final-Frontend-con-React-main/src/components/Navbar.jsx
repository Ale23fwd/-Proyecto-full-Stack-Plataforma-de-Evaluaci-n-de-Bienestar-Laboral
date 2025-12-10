// Objetivo: Barra de navegación superior con enlaces condicionales
//           según sesión (user/jefe/admin) y botón "Salir".

import React from "react";
import { Link, useNavigate } from "react-router-dom";
// [Proceso] 1) Importamos utilidades de sesión para saber si hay usuario logueado.
import { getSession, clearSession } from "../services/AuthService";
import "../styles/Navbar.css";

function Navbar() {
  // [Proceso] 2) useNavigate para cambiar de ruta por código.
  const navigate = useNavigate();

  // [Proceso] 3) Leer sesión actual y obtener el rol (user/jefe/admin).
  const sesion = getSession();
  const rol = sesion?.rol || "user";

  // [Proceso] 4) Cerrar sesión: limpiar storage y redirigir a Home.
  function salir() {
    clearSession();
    navigate("/Home");
  }

  // [Proceso] 5) Render: enlaces públicos y privados según haya sesión y rol.
  return (
    <nav className="navbar">
      {/* Bloque principal: marca + enlaces */}
      <div className="nav-main">
        <strong className="nav-brand">
          Plataforma de Evaluación de Bienestar Laboral
        </strong>

        <div className="nav-links">
          {/* Enlaces siempre visibles */}
          <Link to="/Home">Home</Link>
          <Link to="/Acerca">Acerca</Link>
          <Link to="/Contacto">Contacto</Link>

          {/* Si hay sesión mostramos enlaces funcionales. */}
          {sesion ? (
            <>
              <Link to="/Encuesta">Encuesta</Link>
              <Link to="/Recomendaciones">Recomendaciones</Link>
              <Link to="/Chat">Chat</Link>
              <Link to="/Reportes">Reportes</Link>

              {/* Para "admin" añadimos rutas de administración. */}
              {rol === "admin" && (
                <>
                  <Link to="/CompararAreas">Comparar Áreas</Link>
                  <Link to="/AdminAreas">Admin Áreas</Link>
                  <Link to="/AdminPreguntas">Admin Preguntas</Link>
                  <Link to="/AdminUsuarios">Admin Usuarios</Link>
                </>
              )}
            </>
          ) : (
            // Si NO hay sesión, mostramos Login y Registro.
            <>
              <Link to="/Login">Login</Link>
              <Link to="/Register">Registro</Link>
            </>
          )}
        </div>
      </div>

      {/* Mostrar en la esquina el email actual, su rol y botón "Salir" si hay sesión */}
      {sesion && (
        <div className="nav-session">
          <span className="nav-user">
            {sesion.email} · {rol}
          </span>
          <button
            type="button"
            onClick={salir}
            className="nav-logout-btn"
          >
            Salir
          </button>
        </div>
      )}
    </nav>
  );
}

export default Navbar;

