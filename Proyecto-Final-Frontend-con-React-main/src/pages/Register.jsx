
// Objetivo: Registro de usuario (rol user) con validaciones y POST a /usuarios.


import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
// [Proceso] 1) Traer usuarios para validar email único y áreas para el select.
import { getUsuarios, postUsuario } from "../services/UserService";
import { getAreas } from "../services/AreaService";
import "../styles/Register.css";

function Register() {
  // [Proceso] 2) Para redirigir luego de registro.
  const navigate = useNavigate();

  // [Proceso] 3) Estados del formulario y catálogo de áreas.
  const [areas, setAreas] = useState([]);
  const [areaId, setAreaId] = useState("");

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [sexo, setSexo] = useState("");
  const [fechaNac, setFechaNac] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [mostrarPass, setMostrarPass] = useState(false);
  const [mostrarConf, setMostrarConf] = useState(false);
  const [enviando, setEnviando] = useState(false);

  // [Proceso] 4) Traer áreas al montar para llenar el select.
  useEffect(() => {
    (async () => {
      try {
        const a = await getAreas();
        setAreas(a || []);
      } catch (e) {
        console.error("Error cargando áreas:", e);
      }
    })();
  }, []);

  // [Proceso] 5) Validadores auxiliares (email y edad mínima).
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

  // [Proceso] 6) Reglas para habilitar el botón Registarse.
  const formOk =
    nombre.trim() !== "" &&
    apellido.trim() !== "" &&
    (sexo === "M" || sexo === "F") &&
    validarEmail(email) &&
    edadMinimaOk(fechaNac) &&
    password.length >= 4 &&
    password === confirm &&
    areaId !== "";

  // [Proceso] 7) Enviar: validar, chequear email único, construir objeto y crear.
  async function onSubmit(e) {
    e.preventDefault();
    if (!formOk) {
      alert("Revisá los datos del formulario.");
      return;
    }

    setEnviando(true);
    try {
      const lista = await getUsuarios();
      const yaExiste = (lista || []).some(
        (u) => String(u.email).toLowerCase() === email.toLowerCase()
      );
      if (yaExiste) {
        alert("Ya existe un usuario con ese email.");
        return;
      }

      const nuevo = {
        id: Date.now().toString(),
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        sexo,
        fechaNacimiento: fechaNac,
        email: email.trim(),
        password,
        rol: "user",
        areaId,
      };

      await postUsuario(nuevo);
      alert("¡Registro exitoso! Ahora iniciá sesión.");
      navigate("/Login");
    } catch (err) {
      console.error("Error registrando usuario:", err);
      alert("Ocurrió un error al registrarte.");
    } finally {
      setEnviando(false);
    }
  }

  // [Proceso] 8) Render del formulario de registro.
  return (
    <div className="page auth">
      <h1>Registro</h1>

      <form onSubmit={onSubmit}>
        <div className="form-grid form-grid-2">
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
            <input type="date" value={fechaNac} onChange={(e) => setFechaNac(e.target.value)} />
            {!edadMinimaOk(fechaNac) && fechaNac && <small> Debe ser mayor de 16.</small>}
          </div>

          <div>
            <label>Email</label><br />
            <input
              type="email"
              placeholder="ej: nombre@empresa.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {!validarEmail(email) && email && <small> Formato inválido.</small>}
          </div>

          <div>
            <label>Contraseña</label><br />
            <input
              type={mostrarPass ? "text" : "password"}
              placeholder="mínimo 4 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div>
              <label>
                <input type="checkbox" checked={mostrarPass} onChange={() => setMostrarPass(v => !v)} />
                {" "}Mostrar contraseña
              </label>
            </div>
          </div>

          <div>
            <label>Confirmar contraseña</label><br />
            <input
              type={mostrarConf ? "text" : "password"}
              placeholder="repita la contraseña"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
            <div>
              <label>
                <input type="checkbox" checked={mostrarConf} onChange={() => setMostrarConf(v => !v)} />
                {" "}Mostrar confirmación
              </label>
            </div>
            {confirm && password !== confirm && <small> No coincide con la contraseña.</small>}
          </div>

          <div>
            <label>Área</label><br />
            <select value={areaId} onChange={(e) => setAreaId(e.target.value)}>
              <option value="">— Seleccione —</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>{a.nombre}</option>
              ))}
            </select>
            {areas.length === 0 && <small> Primero un admin debe crear áreas.</small>}
          </div>
        </div>

        <button type="submit" disabled={!formOk || enviando}>
          {enviando ? "Registrando..." : "Registrarse"}
        </button>
      </form>

      <p>¿Ya tenés cuenta? <Link to="/Login">Iniciá sesión</Link></p>
    </div>
  );
}

export default Register;













