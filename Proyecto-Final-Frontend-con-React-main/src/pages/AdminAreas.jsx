

// Objetivo: CRUD simple de Áreas contra JSON-Server (/areas).



import React, { useEffect, useState, useRef } from "react";
// [Proceso] 1) Importar funciones del servicio de áreas (GET/POST/PUT/DELETE).
import { getAreas, postArea, putArea, deleteArea } from "../services/AreaService";
import "../styles/AdminAreas.css";

function AdminAreas() {
  // [Proceso] 2) Estados: lista, nombre en el input, id en edición, y referencia al input.
  const [areas, setAreas] = useState([]);
  const [nombre, setNombre] = useState("");
  const [editId, setEditId] = useState("");
  const inputRef = useRef(null);

  // [Proceso] 3) Al montar el componente, cargar la lista desde el servidor.
  useEffect(() => { cargar(); }, []);

  // [Proceso] 4) Función que trae las áreas desde la API.
  async function cargar() {
    try {
      const lista = await getAreas();
      setAreas(lista || []);
    } catch (e) {
      console.error("Error al cargar áreas:", e);
    }
  }

  // [Proceso] 5) Validación básica: el nombre no puede venir vacío.
  const valido = nombre.trim() !== "";

  // [Proceso] 6) Guardar (crear o actualizar) según exista editId.
  async function guardar() {
    const n = nombre.trim();
    if (!valido) { alert("Ingrese nombre de área"); return; }

    // [Proceso] 6.1) Evitar duplicados por nombre (case-insensitive).
    const existe = areas.some(
      (a) => a.nombre?.trim().toLowerCase() === n.toLowerCase() && a.id !== editId
    );
    if (existe) { alert("Ya existe un área con ese nombre."); return; }

    try {
      if (editId) {
        // [Proceso] 6.2) EDITAR: PUT /areas/:id
        await putArea(editId, { id: editId, nombre: n });
      } else {
        // [Proceso] 6.3) CREAR: POST /areas
        const id = Date.now().toString();
        await postArea({ id, nombre: n });
      }
      // [Proceso] 6.4) Limpiar formulario y recargar.
      setNombre("");
      setEditId("");
      await cargar();
      if (inputRef.current) inputRef.current.focus();
    } catch (e) {
      console.error("Error al guardar área:", e);
      alert("Ocurrió un error al guardar.");
    }
  }

  // [Proceso] 7) Guardar con Enter desde el input.
  function onKeyDown(e) {
    if (e.key === "Enter") guardar();
  }

  // [Proceso] 8) Eliminar un área con confirmación.
  async function eliminar(id) {
    if (!window.confirm("¿Eliminar esta área?")) return;
    try {
      await deleteArea(id);
      cargar();
    } catch (e) {
      console.error("Error al eliminar área:", e);
      alert("Ocurrió un error al eliminar.");
    }
  }

  // [Proceso] 9) Pasar a modo edición: llenar el input y enfocar.
  function editar(a) {
    setEditId(a.id);
    setNombre(a.nombre || "");
    if (inputRef.current) inputRef.current.focus();
  }

  // [Proceso] 10) Cancelar edición y limpiar.
  function cancelar() {
    setEditId("");
    setNombre("");
    if (inputRef.current) inputRef.current.focus();
  }

  // [Proceso] 11) Render: formulario y listado ordenado alfabéticamente.
  return (
    <div className="page admin-areas">
      <h1>Admin Áreas</h1>

      {editId && <p>✎ Editando área: <strong>{editId}</strong></p>}

      <div className="form">
        <label>Nombre del Área</label><br />
        <input
          ref={inputRef}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ej: Ventas"
        />
        <div style={{ marginTop: 8 }}>
          <button onClick={guardar} disabled={!valido}>
            {editId ? "Actualizar" : "Crear"}
          </button>{" "}
          {editId && <button onClick={cancelar}>Cancelar</button>}
        </div>
      </div>

      <h3>Listado (Total: {areas.length})</h3>
      {areas.length === 0 ? (
        <p>No hay áreas.</p>
      ) : (
        <ul className="listado">
          {[...areas]
            .sort((a, b) => (a.nombre || "").localeCompare(b.nombre || ""))
            .map((a) => (
              <li key={a.id}>
                {a.nombre}{" "}
                <button onClick={() => editar(a)}>Editar</button>{" "}
                <button onClick={() => eliminar(a.id)}>Eliminar</button>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}

export default AdminAreas;






