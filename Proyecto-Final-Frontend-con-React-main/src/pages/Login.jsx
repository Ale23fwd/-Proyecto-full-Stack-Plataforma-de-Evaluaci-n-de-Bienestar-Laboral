
// Objetivo: Iniciar sesión buscando usuario en JSON-Server y guardando sesión en localStorage.


import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
// [Proceso] 1) Traer lista de usuarios y utilidades de sesión.
import { getUsuarios } from "../services/UserService";
import { setSession } from "../services/AuthService";
import "../styles/Login.css";

function Login() {
  // [Proceso] 2) Estados para formulario y bandera de envío.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPass, setMostrarPass] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  // [Proceso] 3) Enviar el form: validar, buscar usuario y setear sesión.
  async function onSubmit(e) {
    e.preventDefault();
    if (email.trim() === "" || password.trim() === "") {
      alert("Complete email y contraseña.");
      return;
    }
    setEnviando(true);
    try {
      const lista = await getUsuarios();
      const u = (lista || []).find(
        x => String(x.email).trim().toLowerCase() === email.trim().toLowerCase()
          && String(x.password) === password
      );
      if (!u) {
        alert("Credenciales inválidas.");
        return;
      }
      setSession({
        id: u.id,
        email: u.email,
        rol: u.rol || "user",
        nombre: u.nombre || "",
        apellido: u.apellido || "",
        areaId: u.areaId || "",
      });
      alert("Sesión iniciada");
      navigate("/Home");
    } catch (err) {
      console.error("Error en login:", err);
      alert("No se pudo iniciar sesión.");
    } finally {
      setEnviando(false);
    }
  }

  // [Proceso] 4) Render del formulario de login con toggle de mostrar contraseña.
  return (
    <div className="page auth">
      <h1>Login</h1>
      <form onSubmit={onSubmit}>
        <div>
          <label>Email</label><br />
          <input
            type="email"
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
            placeholder="tu@email.com"
          />
        </div>

        <div>
          <label>Contraseña</label><br />
          <input
            type={mostrarPass ? "text" : "password"}
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
            placeholder="*******"
          />
          <div>
            <label>
              <input
                type="checkbox"
                checked={mostrarPass}
                onChange={(e)=>setMostrarPass(e.target.checked)}
              /> Mostrar contraseña
            </label>
          </div>
        </div>

        <button type="submit" disabled={enviando}>
          {enviando ? "Ingresando..." : "Ingresar"}
        </button>
      </form>

      <p>¿No tenés cuenta? <Link to="/Register">Registrate</Link></p>
    </div>
  );
}

export default Login;







