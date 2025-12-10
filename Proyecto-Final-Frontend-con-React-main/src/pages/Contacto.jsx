
// Objetivo: Formulario de contacto con validaciones básicas y POST al servidor.


import React, { useState } from "react";
import { postContacto } from "../services/ContactoService";
import "../styles/Contacto.css";

function Contacto() {
  // [Proceso] 1) Estados del formulario y bandera de envío.
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);

  // [Proceso] 2) Validación de email simple con regex.
  function validarEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  // [Proceso] 3) Reglas de habilitado: nombre, email válido y mensaje mínimo 5 chars.
  const formOk =
    nombre.trim() !== "" &&
    validarEmail(email) &&
    mensaje.trim().length >= 5;

  // [Proceso] 4) Enviar el formulario: validar, postear y limpiar campos.
  async function onSubmit(e) {
    e.preventDefault();
    if (!formOk) {
      alert("Revisá los datos del formulario.");
      return;
    }

    setEnviando(true);
    try {
      await postContacto({
        id: Date.now().toString(),
        nombre: nombre.trim(),
        email: email.trim(),
        mensaje: mensaje.trim(),
        fecha: new Date().toISOString(),
      });
      alert("Tu mensaje fue enviado. ¡Gracias!");
      setNombre("");
      setEmail("");
      setMensaje("");
    } catch (err) {
      console.error("Error enviando contacto:", err);
      alert("Ocurrió un error al enviar el mensaje.");
    } finally {
      setEnviando(false);
    }
  }

  // [Proceso] 5) Render del formulario con ayuda visual y placeholders.
  return (
    <div className="page contacto">
      <h1>Contacto</h1>

      <p>
        También podés escribirnos a <strong>bienestar@empresa.com</strong> o
        llamarnos al <strong>(+506) 2222-0000</strong>.
      </p>

      <h3>Formulario de contacto (opcional)</h3>
      <form onSubmit={onSubmit}>
        <div>
          <label>Nombre</label><br />
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </div>

        <div>
          <label>Email</label><br />
          <input
            type="email"
            placeholder="ej: nombre@empresa.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label>Mensaje</label><br />
          <textarea
            rows={4}
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
          />
        </div>

        <button type="submit" disabled={!formOk || enviando}>
          {enviando ? "Enviando..." : "Enviar"}
        </button>
      </form>
    </div>
  );
}

export default Contacto;




