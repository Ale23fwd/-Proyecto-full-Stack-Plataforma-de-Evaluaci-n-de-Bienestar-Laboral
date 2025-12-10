// Objetivo: Chat simple con filtro por área para usuarios y vista global para admin.

import React, { useEffect, useRef, useState } from "react";
// [Proceso] 1) Servicios para chat, áreas y sesión.
import { getMensajes, postMensaje } from "../services/MensajeService";
import { getAreas } from "../services/AreaService";
import { getSession } from "../services/AuthService";
import "../styles/Chat.css";

function Chat() {
  // [Proceso] 2) Leer sesión y derivar si es admin. Guardar área del usuario.
  const sesion = getSession();
  const esAdmin = sesion?.rol === "admin";
  const areaActualId = sesion?.areaId || "";

  // [Proceso] 3) Estados: lista de mensajes, autor, texto, áreas, filtros y banderas.
  const [areas, setAreas] = useState([]);
  const [mensajes, setMensajes] = useState([]);
  const [autor, setAutor] = useState("");
  const [texto, setTexto] = useState("");
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [areaFiltro, setAreaFiltro] = useState(esAdmin ? "" : areaActualId);
  const textareaRef = useRef(null);

  // [Proceso] 4) Autocompletar el autor con nombre+apellido o email de la sesión.
  useEffect(() => {
    if (sesion) {
      const nombre = [sesion.nombre, sesion.apellido]
        .filter(Boolean)
        .join(" ")
        .trim();
      setAutor(nombre || sesion.email || "");
    }
  }, [sesion]);

  // [Proceso] 5) Cargar catálogo de áreas.
  useEffect(() => {
    (async () => {
      try {
        const listaAreas = await getAreas();
        setAreas(listaAreas || []);
      } catch (e) {
        console.error("Error cargando áreas:", e);
      }
    })();
  }, []);

  // [Proceso] 6) Obtener mensajes y filtrar por área según el rol y el filtro.
  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [areaFiltro]);

  async function cargar() {
    try {
      setCargando(true);
      const lista = await getMensajes();
      let datos = lista || [];

      if (esAdmin) {
        if (areaFiltro) {
          datos = datos.filter(
            (m) => String(m.areaId) === String(areaFiltro)
          );
        }
        // si areaFiltro está vacío, muestra todas las áreas
      } else {
        // user/jefe: solo mensajes de su área
        datos = datos.filter(
          (m) => String(m.areaId) === String(areaActualId)
        );
      }
      setMensajes(datos);
    } catch (e) {
      console.error("Error cargando chat:", e);
    } finally {
      setCargando(false);
    }
  }

  // [Proceso] 7) Utilidad para obtener el nombre de un área.
  function nombreArea(id) {
    const a = areas.find((x) => String(x.id) === String(id));
    return a?.nombre || "";
  }

  // [Proceso] 8) Enviar un mensaje: validar, determinar área y postear.
  async function enviar() {
    const a = autor.trim();
    const t = texto.trim();
    if (a === "" || t === "") {
      alert("Complete autor y mensaje.");
      return;
    }

    // user/jefe: su propia área; admin: usa el filtro de área
    const areaParaMensaje = esAdmin ? areaFiltro : areaActualId;
    if (!areaParaMensaje) {
      alert("Seleccioná un área para el mensaje.");
      return;
    }

    setEnviando(true);
    const nuevo = {
      autor: a,
      texto: t,
      fecha: new Date().toISOString(),
      areaId: areaParaMensaje,
    };

    try {
      const guardado = await postMensaje(nuevo);
      // Agregar el mensaje a la lista si coincide con el filtro actual.
      if (
        (!esAdmin && String(guardado.areaId) === String(areaActualId)) ||
        (esAdmin &&
          (!areaFiltro || String(guardado.areaId) === String(areaFiltro)))
      ) {
        setMensajes((prev) => [guardado, ...prev]);
      }
      setTexto("");
      if (textareaRef.current) textareaRef.current.focus();
    } catch (e) {
      console.error("Error enviando mensaje:", e);
      alert("Error al enviar el mensaje");
    } finally {
      setEnviando(false);
    }
  }

  // [Proceso] 9) Enviar con Enter (Shift+Enter hace salto de línea).
  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviar();
    }
  }

  // [Proceso] 10) Render: controles de envío + listado de mensajes.
  return (
    <div className="page chat">
      <h1>Chat</h1>

      {esAdmin ? (
        <p className="muted">
          Como administrador podés ver y escribir en el chat de todas las áreas.
          Usá el filtro para concentrarte en un equipo específico.
        </p>
      ) : (
        <p className="muted">
          Chat del área:{" "}
          <strong>
            {sesion?.areaId ? nombreArea(sesion.areaId) : "—"}
          </strong>
        </p>
      )}

      <div className="panel-envio">
        <div className="chat-top-bar">
          <button onClick={cargar} disabled={cargando}>
            {cargando ? "Actualizando..." : "Actualizar"}
          </button>

          {esAdmin && (
            <div className="chat-filtro-area">
              <label>Área</label><br />
              <select
                value={areaFiltro}
                onChange={(e) => setAreaFiltro(e.target.value)}
              >
                <option value="">(Todas)</option>
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nombre}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div>
          <label>Autor</label><br />
          <input
            value={autor}
            onChange={(e) => setAutor(e.target.value)}
            placeholder="Tu nombre"
          />
        </div>

        <div>
          <label>Mensaje</label><br />
          <textarea
            ref={textareaRef}
            rows={3}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Escribí y presioná Enter para enviar (Shift+Enter para salto de línea)"
          />
        </div>

        <button
          onClick={enviar}
          disabled={
            enviando ||
            autor.trim() === "" ||
            texto.trim() === "" ||
            (esAdmin && !areaFiltro)
          }
        >
          {enviando ? "Enviando..." : "Enviar"}
        </button>
      </div>

      <hr />

      {cargando ? (
        <p>Cargando...</p>
      ) : mensajes.length === 0 ? (
        <p>No hay mensajes.</p>
      ) : (
        <ul className="chat-list">
          {mensajes.map((m) => (
            <li key={m.id} className="chat-item">
              <strong>{m.autor}</strong>{" "}
              <span className="fecha">
                ({new Date(m.fecha).toLocaleString()})
              </span>
              {esAdmin && (
                <span className="chat-area-pill">
                  {nombreArea(m.areaId) || `Área ${m.areaId}`}
                </span>
              )}
              <br />
              {m.texto}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Chat;
