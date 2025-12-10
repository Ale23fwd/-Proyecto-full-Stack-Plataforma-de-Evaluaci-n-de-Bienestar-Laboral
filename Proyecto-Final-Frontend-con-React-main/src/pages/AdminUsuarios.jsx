// Objetivo: CRUD de usuarios con validaciones (edad, email, rol, área).

import React, { useEffect, useState } from "react";
// [Proceso] 1) Servicios necesarios: usuarios y áreas.
import { getUsuarios, postUsuario, putUsuario, deleteUsuario } from "../services/UserService";
import { getAreas } from "../services/AreaService";
import "../styles/AdminUsuarios.css";

function AdminUsuarios() {
  // [Proceso] 2) Estados: listas, formulario, edición y estado de carga.
  const [usuarios, setUsuarios] = useState([]);
  const [areas, setAreas] = useState([]);

  const [editId, setEditId] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [sexo, setSexo] = useState("");
  const [fechaNac, setFechaNac] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("user");     // user | jefe | admin
  const [areaId, setAreaId] = useState("");
  const [cargando, setCargando] = useState(true);

  // [Proceso] 3) Cargar datos al iniciar.
  useEffect(() => { cargar(); }, []);

  // [Proceso] 4) Traer usuarios y áreas en paralelo.
  async function cargar() {
    try {
      setCargando(true);
      const [lista, listaAreas] = await Promise.all([getUsuarios(), getAreas()]);
      setUsuarios(lista || []);
      setAreas(listaAreas || []);
    } catch (e) {
      console.error("Error cargando usuarios:", e);
    } finally {
      setCargando(false);
    }
  }

  // [Proceso] 5) Limpiar formulario y salir de modo edición.
  function limpiarForm() {
    setEditId("");
    setNombre("");
    setApellido("");
    setSexo("");
    setFechaNac("");
    setEmail("");
    setPassword("");
    setRol("user");
    setAreaId("");
  }

  // [Proceso] 6) Validaciones auxiliares: email y edad mínima.
  function validarEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  function edadMinimaOk(iso) {
    if (!iso) return false;
    const hoy = new Date();
    const cumple = new Date(iso);
    let edad = hoy.getFullYear() - cumple.getFullYear();
    const m = hoy.getMonth() - cumple.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < cumple.getDate())) edad--;
    return edad >= 16;
  }

  // [Proceso] 7) Crear/Actualizar según exista editId; con restricciones de admin.
  async function guardar() {
    const n = nombre.trim();
    const a = apellido.trim();
    const em = email.trim();

    // [Proceso] 7.1) Validaciones de campos requeridos.
    if (!n || !a) { alert("Nombre y apellido son requeridos"); return; }
    if (!(sexo === "M" || sexo === "F")) { alert("Seleccione sexo"); return; }
    if (!edadMinimaOk(fechaNac)) { alert("Debe ser mayor de 16 años"); return; }
    if (!validarEmail(em)) { alert("Email inválido"); return; }
    if (!editId && password.length < 4) { alert("Contraseña mínima de 4 caracteres"); return; }

    // user y jefe SIEMPRE deben tener área asociada
    if ((rol === "user" || rol === "jefe") && !areaId) {
      alert("Seleccione un área para el usuario.");
      return;
    }

    // [Proceso] 7.2) Email único.
    const yaExiste = usuarios.some(
      (u) => u.email.toLowerCase() === em.toLowerCase() && u.id !== editId
    );
    if (yaExiste) { alert("Ya existe un usuario con ese email"); return; }

    // [Proceso] 7.3) Construir objeto a enviar.
    const obj = {
      id: editId || Date.now().toString(),
      nombre: n,
      apellido: a,
      sexo,
      fechaNacimiento: fechaNac,
      email: em,
      password: editId
        ? (password || usuarios.find(u => u.id === editId)?.password || "")
        : password,
      rol,                             // user | jefe | admin
      areaId: rol === "admin" ? "" : String(areaId || ""),
    };

    // [Proceso] 7.4) Regla: no dejar el sistema sin admins.
    if (editId) {
      const eraAdmin = usuarios.find(u => u.id === editId)?.rol === "admin";
      const admins = usuarios.filter(u => u.rol === "admin").length;
      if (eraAdmin && rol !== "admin" && admins === 1) {
        alert("No se puede quitar el único admin del sistema.");
        return;
      }
      await putUsuario(editId, obj);
    } else {
      await postUsuario(obj);
    }

    // [Proceso] 7.5) Limpiar y recargar.
    limpiarForm();
    cargar();
  }

  // [Proceso] 8) Eliminar con confirmación y control de admins.
  async function eliminar(id) {
    const u = usuarios.find(x => x.id === id);
    if (!u) return;

    if (u.rol === "admin") {
      const admins = usuarios.filter(x => x.rol === "admin").length;
      if (admins === 1) {
        alert("No se puede eliminar el único admin del sistema.");
        return;
      }
    }

    if (!window.confirm(`¿Eliminar usuario ${u.email}?`)) return;

    await deleteUsuario(id);
    if (editId === id) limpiarForm();
    cargar();
  }

  // [Proceso] 9) Cargar en el formulario los datos del usuario a editar.
  function editar(u) {
    setEditId(u.id);
    setNombre(u.nombre || "");
    setApellido(u.apellido || "");
    setSexo(u.sexo || "");
    setFechaNac(u.fechaNacimiento || "");
    setEmail(u.email || "");
    setPassword("");
    setRol(u.rol || "user");
    setAreaId(u.areaId || "");
  }

  // [Proceso] 10) Obtener el nombre de un área por id.
  function nombreArea(id) {
    return areas.find(a => String(a.id) === String(id))?.nombre || "-";
  }

  // [Proceso] 11) Render: formulario + listado. Muestra "Cargando..." mientras trae datos.
  return (
    <div className="page admin-usuarios">
      <h1>Admin Usuarios</h1>

      <div className="form">
        <div className="grid-2">
          <div>
            <label>Nombre</label><br />
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>

          <div>
            <label>Apellido</label><br />
            <input value={apellido} onChange={(e) => setApellido(e.target.value)} />
          </div>

          <div>
            <label>Sexo</label><br />
            <select value={sexo} onChange={(e) => setSexo(e.target.value)}>
              <option value="">— Seleccione —</option>
              <option value="M">Hombre</option>
              <option value="F">Mujer</option>
            </select>
          </div>

          <div>
            <label>Fecha de nacimiento</label><br />
            <input
              type="date"
              value={fechaNac}
              onChange={(e) => setFechaNac(e.target.value)}
            />
          </div>

          <div>
            <label>Email</label><br />
            <input value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div>
            <label>Contraseña {editId && "(dejar vacío para no cambiar)"}</label><br />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div>
            <label>Rol</label><br />
            <select value={rol} onChange={(e) => setRol(e.target.value)}>
              <option value="user">user</option>
              <option value="jefe">jefe</option>
              <option value="admin">admin</option>
            </select>
          </div>

          <div>
            <label>Área</label><br />
            <select
              value={areaId}
              onChange={(e) => setAreaId(e.target.value)}
              disabled={rol === "admin"}
            >
              <option value="">— Seleccione —</option>
              {areas.map(a => (
                <option key={a.id} value={a.id}>{a.nombre}</option>
              ))}
            </select>
            {rol === "admin" && (
              <small> (los administradores no requieren área)</small>
            )}
          </div>
        </div>

        <div>
          <button onClick={guardar}>{editId ? "Actualizar" : "Crear"}</button>{" "}
          {editId && <button onClick={limpiarForm}>Cancelar</button>}
        </div>
      </div>

      <h3>Listado</h3>
      {cargando ? (
        <p>Cargando...</p>
      ) : usuarios.length === 0 ? (
        <p>No hay usuarios.</p>
      ) : (
        <ul className="listado">
          {usuarios.map((u) => (
            <li key={u.id}>
              {u.email} — {u.nombre} {u.apellido} —{" "}
              <strong>{u.rol}</strong>{" "}
              {u.rol !== "admin" && (
                <>
                  — Área: <em>{nombreArea(u.areaId)}</em>
                </>
              )}
              {" "}
              <button onClick={() => editar(u)}>Editar</button>{" "}
              <button onClick={() => eliminar(u.id)}>Eliminar</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default AdminUsuarios;
