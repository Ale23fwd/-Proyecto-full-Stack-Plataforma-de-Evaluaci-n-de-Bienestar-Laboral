

// Objetivo: CRUD de preguntas (escala | opcion | texto) para encuestas.



import React, { useEffect, useState } from "react";
// [Proceso] 1) Servicios de preguntas contra JSON-Server (/preguntas).
import {
  getPreguntas,
  postPregunta,
  putPregunta,
  deletePregunta,
} from "../services/PreguntaService";
import "../styles/AdminPreguntas.css";

function AdminPreguntas() {
  // [Proceso] 2) Estados para la lista y el formulario.
  const [preguntas, setPreguntas] = useState([]);
  const [texto, setTexto] = useState("");
  const [tipo, setTipo] = useState("escala"); // escala | opcion | texto
  const [opcionesTexto, setOpcionesTexto] = useState("");
  const [editId, setEditId] = useState("");

  // [Proceso] 3) Cargar al montar.
  useEffect(() => { cargar(); }, []);

  // [Proceso] 4) Obtener preguntas desde el servidor.
  async function cargar() {
    try {
      const lista = await getPreguntas();
      setPreguntas(lista || []);
    } catch (e) {
      console.error("Error cargando preguntas:", e);
    }
  }

  // [Proceso] 5) Validación básica del formulario.
  const valido =
    texto.trim() !== "" &&
    (tipo !== "opcion" ||
      opcionesTexto.split(",").map(s => s.trim()).filter(Boolean).length > 0);

  // [Proceso] 6) Botones de autollenado de opciones.
  function autollenarSiNo() { setOpcionesTexto("Sí, No"); }
  function autollenarFrecuencia() { setOpcionesTexto("Siempre, Frecuentemente, A veces, Nunca"); }
  function autollenarLikert() { setOpcionesTexto("Muy en desacuerdo, En desacuerdo, Ni de acuerdo ni en desacuerdo, De acuerdo, Muy de acuerdo"); }

  // [Proceso] 7) Guardar (crear/editar) según haya editId.
  async function guardar() {
    const t = texto.trim();
    if (!valido) { alert("Complete los campos requeridos."); return; }

    // Evitar duplicar por texto.
    const existe = preguntas.some(
      (p) => (p.texto || "").trim().toLowerCase() === t.toLowerCase() && p.id !== editId
    );
    if (existe) { alert("Ya existe una pregunta con ese texto."); return; }

    // Construir objeto final antes de enviar.
    const obj = { id: editId || Date.now().toString(), texto: t, tipo };
    if (tipo === "opcion") {
      obj.opciones = opcionesTexto.split(",").map((s) => s.trim()).filter(Boolean);
    } else { delete obj.opciones; }

    try {
      if (editId) await putPregunta(editId, obj);
      else await postPregunta(obj);
      // Limpiar y refrescar lista.
      setTexto(""); setTipo("escala"); setOpcionesTexto(""); setEditId(""); cargar();
    } catch (e) {
      console.error("Error guardando pregunta:", e);
      alert("Ocurrió un error al guardar.");
    }
  }

  // [Proceso] 8) Eliminar una pregunta con confirmación.
  async function eliminar(id) {
    if (!window.confirm("¿Eliminar esta pregunta?")) return;
    try {
      await deletePregunta(id);
      cargar();
    } catch (e) {
      console.error("Error eliminando pregunta:", e);
      alert("Ocurrió un error al eliminar.");
    }
  }

  // [Proceso] 9) Pasar a edición llenando el formulario.
  function editar(p) {
    setEditId(p.id);
    setTexto(p.texto || "");
    setTipo(p.tipo || "escala");
    setOpcionesTexto(Array.isArray(p.opciones) ? p.opciones.join(", ") : "");
  }

  // [Proceso] 10) Cancelar edición y limpiar el formulario.
  function cancelarEdicion() {
    setEditId(""); setTexto(""); setTipo("escala"); setOpcionesTexto("");
  }

  // [Proceso] 11) Render: formulario y listado ordenado por texto.
  return (
    <div className="page admin-preguntas">
      <h1>Admin Preguntas</h1>

      {editId && <p>✎ Editando la pregunta: <strong>{editId}</strong></p>}

      <div className="form">
        <div>
          <label>Texto</label><br />
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Escribe la pregunta"
          />
        </div>

        <div>
          <label>Tipo</label><br />
          <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="escala">escala (1..5)</option>
            <option value="opcion">opcion (Sí/No u otras)</option>
            <option value="texto">texto (abierto)</option>
          </select>
        </div>

        {tipo === "opcion" && (
          <div className="autollenado">
            <label>Opciones (separadas por coma)</label><br />
            <input
              value={opcionesTexto}
              onChange={(e) => setOpcionesTexto(e.target.value)}
              placeholder="Sí, No"
            />
            <div>
              <button type="button" onClick={autollenarSiNo}>Autollenar "Sí/No"</button>{" "}
              <button type="button" onClick={autollenarFrecuencia}>Autollenar "Siempre/Frecuente/A veces/Nunca"</button>{" "}
              <button type="button" onClick={autollenarLikert}>Autollenar Likert (5 puntos)</button>
            </div>
          </div>
        )}

        <div style={{ marginTop: 10 }}>
          <button onClick={guardar} disabled={!valido}>{editId ? "Actualizar" : "Crear"}</button>{" "}
          {editId && <button onClick={cancelarEdicion}>Cancelar</button>}
        </div>
      </div>

      <h3>Listado</h3>
      {preguntas.length === 0 ? (
        <p>No hay preguntas.</p>
      ) : (
        <ul className="listado">
          {[...preguntas]
            .sort((a, b) => (a.texto || "").localeCompare(b.texto || ""))
            .map((p) => (
              <li key={p.id}>
                [{p.tipo}] {p.texto}{" "}
                {Array.isArray(p.opciones) && p.opciones.length > 0 && <em>({p.opciones.join(", ")})</em>}{" "}
                <button onClick={() => editar(p)}>Editar</button>{" "}
                <button onClick={() => eliminar(p.id)}>Eliminar</button>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}

export default AdminPreguntas;








