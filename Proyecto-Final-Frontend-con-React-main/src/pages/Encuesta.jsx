
// Objetivo: Mostrar preguntas y enviar respuestas por área (user/admin).


import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
// [Proceso] 1) Servicios para traer áreas, preguntas y enviar respuestas.
import { getAreas } from "../services/AreaService";
import { getPreguntas } from "../services/PreguntaService";
import { postRespuesta } from "../services/RespuestaService";
// [Proceso] 2) Sesión para bloquear área si es user.
import { getSession } from "../services/AuthService";
import "../styles/Encuesta.css";

function Encuesta() {
  // [Proceso] 3) Leer sesión y derivar si es admin.
  const sesion = getSession();
  const isAdmin = sesion?.rol === "admin";

  // [Proceso] 4) Estados: datos base, formulario y banderas de UI.
  const [areas, setAreas] = useState([]);
  const [preguntas, setPreguntas] = useState([]);
  const [areaId, setAreaId] = useState("");
  const [resps, setResps] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const preguntaRefs = useRef({});
  const navigate = useNavigate();

  // [Proceso] 5) Cargar áreas y preguntas al montar. Fijar área para user.
  useEffect(() => {
    (async () => {
      try {
        setCargando(true);
        const [a, p] = await Promise.all([getAreas(), getPreguntas()]);
        setAreas(a || []);
        setPreguntas(p || []);
        if (!isAdmin && sesion?.areaId) setAreaId(String(sesion.areaId));
      } catch (e) {
        console.error("Error cargando encuesta:", e);
      } finally {
        setCargando(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // [Proceso] 6) Guardar la respuesta de una pregunta en el estado.
  const onChange = (id, valor) => setResps((prev) => ({ ...prev, [id]: valor }));

  // [Proceso] 7) Cálculo de progreso: cuántas contestadas vs total.
  const total = preguntas.length;
  const respondidas = preguntas.reduce((acc, p) => {
    const v = resps[p.id];
    const ok = p.tipo === "texto" ? typeof v === "string" && v.trim() !== "" : v !== undefined && v !== "";
    return acc + (ok ? 1 : 0);
  }, 0);
  const todasContestadas = respondidas === total && total > 0;

  // [Proceso] 8) Limpiar respuestas y área (si es admin).
  const limpiar = () => {
    setResps({});
    if (isAdmin) setAreaId("");
  };

  // [Proceso] 9) Scroll a la primera pregunta faltante cuando falte completar.
  const scrollToPrimeraFaltante = () => {
    for (const p of preguntas) {
      const v = resps[p.id];
      const ok = p.tipo === "texto" ? typeof v === "string" && v.trim() !== "" : v !== undefined && v !== "";
      if (!ok) {
        const el = preguntaRefs.current[p.id];
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center" });
        break;
      }
    }
  };

  // [Proceso] 10) Enviar: validar área y completar todas; POST una por una.
  async function onSubmit(e) {
    e.preventDefault();
    if (!areaId) { alert("Seleccioná un área"); return; }
    if (!todasContestadas) { alert("Responda todas las preguntas"); scrollToPrimeraFaltante(); return; }

    setEnviando(true);
    try {
      const fecha = new Date().toISOString();
      const payloads = Object.entries(resps).map(([preguntaId, valor]) =>
        postRespuesta({ preguntaId: String(preguntaId).trim(), areaId: String(areaId).trim(), valor: String(valor).trim(), fecha })
      );
      await Promise.all(payloads);
      alert("¡Encuesta enviada!");
      limpiar();
      navigate("/Reportes");
    } catch (err) {
      console.error("Error guardando respuestas:", err);
      alert("Error al enviar la encuesta");
    } finally {
      setEnviando(false);
    }
  }

  // [Proceso] 11) Vista de carga.
  if (cargando) {
    return (
      <div className="page encuesta">
        <h1>Encuesta de Bienestar Laboral</h1>
        <p>Cargando…</p>
      </div>
    );
  }

  // [Proceso] 12) Para user, mostrar el nombre del área fijada.
  const areaFijaNombre = areas.find(a => String(a.id) === String(areaId))?.nombre || "";

  // [Proceso] 13) Render: selector de área, progreso y preguntas con entradas por tipo.
  return (
    <div className="page encuesta">
      <h1>Encuesta de Bienestar Laboral</h1>

      <form onSubmit={onSubmit}>
        <div>
          <label>Seleccioná tu Área</label><br />
          <select
            value={areaId}
            onChange={(e) => setAreaId(e.target.value)}
            disabled={!isAdmin && !!sesion?.areaId}
          >
            <option value="">— Elegí un área —</option>
            {areas.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
          </select>
          {!isAdmin && sesion?.areaId && (
            <div className="muted">Área fijada por tu perfil: <strong>{areaFijaNombre}</strong></div>
          )}
        </div>

        <p className="progreso">Progreso: {respondidas}/{total} preguntas contestadas</p>

        {preguntas.map((p) => (
          <div key={p.id} ref={(el) => (preguntaRefs.current[p.id] = el)} className="pregunta">
            <strong>{p.texto}</strong><br />

            {p.tipo === "escala" && (
              <div className="opciones">
                {[1,2,3,4,5].map((n) => (
                  <label key={n}>
                    <input
                      type="radio"
                      name={`p_${p.id}`}
                      checked={resps[p.id] === String(n)}
                      onChange={() => onChange(p.id, String(n))}
                    /> {n}{" "}
                  </label>
                ))}
              </div>
            )}

            {p.tipo === "opcion" && Array.isArray(p.opciones) && p.opciones.length > 0 && (
              <div className="opciones">
                {p.opciones.map((op) => (
                  <label key={op}>
                    <input
                      type="radio"
                      name={`p_${p.id}`}
                      checked={resps[p.id] === op}
                      onChange={() => onChange(p.id, op)}
                    /> {op}{" "}
                  </label>
                ))}
              </div>
            )}

            {p.tipo === "texto" && (
              <div>
                <input
                  type="text"
                  value={resps[p.id] || ""}
                  onChange={(e) => onChange(p.id, e.target.value)}
                  placeholder="Escribí tu respuesta"
                />
              </div>
            )}
          </div>
        ))}

        <div className="acciones">
          <button type="submit" className="primary" disabled={!areaId || !todasContestadas || enviando}>
            {enviando ? "Enviando..." : "Enviar encuesta"}
          </button>
          <button type="button" onClick={limpiar} disabled={enviando}>Limpiar</button>
        </div>
      </form>
    </div>
  );
}

export default Encuesta;












