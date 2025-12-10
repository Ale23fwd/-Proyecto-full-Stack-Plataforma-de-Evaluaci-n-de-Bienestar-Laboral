// Objetivo: Definir el enrutador principal, rutas públicas, protegidas y de administración.

import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// [Proceso] 1) Estilos globales importados al router (orden recomendado).
import "../styles/reset.css";
import "../styles/variables.css";
import "../styles/base.css";
import "../styles/layout.css";
import "../styles/components.css";

// [Proceso] 2) Componentes de layout compartidos.
import Navbar from "../components/Navbar";
import Footers from "../components/Footers";

// [Proceso] 3) Rutas públicas.
import Home from "../pages/Home";
import Acerca from "../pages/Acerca";
import Contacto from "../pages/Contacto";

// [Proceso] 4) Autenticación.
import Login from "../pages/Login";
import Register from "../pages/Register";

// [Proceso] 5) Funcionales (requieren login).
import Encuesta from "../pages/Encuesta";
import Recomendaciones from "../pages/Recomendaciones";
import Chat from "../pages/Chat";

// [Proceso] 6) Administración.
import AdminAreas from "../pages/AdminAreas";
import AdminPreguntas from "../pages/AdminPreguntas";
import AdminUsuarios from "../pages/AdminUsuarios";
import CompararAreas from "../pages/CompararAreas";
import Reportes from "../pages/Reportes";

// [Proceso] 7) Protección de rutas.
import ProtectedRoute from "../pages/ProtectedRoute";

const Ruteo = () => {
  // [Proceso] 8) Envolver toda la app en <Router> y definir las rutas.
  return (
    <Router>
      <Navbar />
      <Routes>
        {/* Públicas */}
        <Route path="/" element={<Home />} />
        <Route path="/Home" element={<Home />} />
        <Route path="/Acerca" element={<Acerca />} />
        <Route path="/Contacto" element={<Contacto />} />

        {/* Auth */}
        <Route path="/Login" element={<Login />} />
        <Route path="/Register" element={<Register />} />

        {/* Funcionales: requieren login (user / jefe / admin) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/Encuesta" element={<Encuesta />} />
          <Route path="/Recomendaciones" element={<Recomendaciones />} />
          <Route path="/Chat" element={<Chat />} />
          <Route path="/Reportes" element={<Reportes />} />
        </Route>

        {/* Administración: solo admin */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/CompararAreas" element={<CompararAreas />} />
          <Route path="/AdminAreas" element={<AdminAreas />} />
          <Route path="/AdminPreguntas" element={<AdminPreguntas />} />
          <Route path="/AdminUsuarios" element={<AdminUsuarios />} />
        </Route>

        {/* Fallback: si la ruta no existe, ir a Home */}
        <Route path="*" element={<Home />} />
      </Routes>
      <Footers />
    </Router>
  );
};

export default Ruteo;
