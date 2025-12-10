
// Objetivo: Generar recomendaciones a partir de respuestas filtradas por área/fecha.


import React, { useEffect, useMemo, useState } from "react";
// [Proceso] 1) Traer preguntas, respuestas y áreas.
import { getPreguntas } from "../services/PreguntaService";
import { getRespuestas } from "../services/RespuestaService";
import { getAreas } from "../services/AreaService";
// [Proceso] 2) Sesión para distinguir admin vs user.
import { getSession } from "../services/AuthService";
// [Proceso] 3) Función que produce recomendaciones en texto.
import { generarRecomendaciones } from "../services/RecomendacionService";
import "../styles/Recomendaciones.css";

function Recomendaciones() {
  // [Proceso] 4) Sesión y bandera admin.
  const sesion = getSession();
  const esAdmin = sesion?.rol === "admin";

  // [Proceso] 5) Estados base (datos) y filtros.
  const [preguntas, setPreguntas] = useState([]);
  const [respuestas, setRespuestas] = useState([]);
  const [areas, setAreas] = useState([]);
  const [areaFiltro, setAreaFiltro] = useState(esAdmin ? "" : (sesion?.areaId ?? ""));
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  // [Proceso] 6) Cargar datos al montar.
  useEffect(() => { cargar(); }, []);

  // [Proceso] 7) Peticiones en paralelo.
  async function cargar() {
    try {
      const [p, r, a] = await Promise.all([getPreguntas(), getRespuestas(), getAreas()]);
      setPreguntas(p || []);
      setRespuestas(r || []);
      setAreas(a || []);
    } catch (e) {
      console.error("Error cargando recomendaciones:", e);
    }
  }

  // [Proceso] 8) Obtener nombre del área seleccionada (para mostrar al user).
  const areaNombre = useMemo(() => {
    const found = areas.find(x => String(x.id) === String(areaFiltro));
    return found?.nombre || "";
  }, [areas, areaFiltro]);

  // [Proceso] 9) Filtrar respuestas por área y rango de fecha.
  const respuestasFiltradas = useMemo(() => {
    let base = respuestas;
    const areaTarget = esAdmin ? areaFiltro : (sesion?.areaId ?? "");
    if (areaTarget) base = base.filter(x => String(x.areaId) === String(areaTarget));
    if (desde) base = base.filter(x => new Date(x.fecha) >= new Date(desde));
    if (hasta) {
      const h = new Date(hasta); h.setHours(23,59,59,999);
      base = base.filter(x => new Date(x.fecha) <= h);
    }
    return base;
  }, [respuestas, areaFiltro, esAdmin, sesion, desde, hasta]);

  // [Proceso] 10) Generar recomendaciones a partir de los datos filtrados.
  const recs = useMemo(() => generarRecomendaciones(preguntas, respuestasFiltradas), [preguntas, respuestasFiltradas]);

  // [Proceso] 11) Limpiar filtros. (Admin puede limpiar área)
  function limpiar() {
    setDesde("");
    setHasta("");
    if (esAdmin) setAreaFiltro("");
  }

  // [Proceso] 12) Render: filtros y listado de recomendaciones o mensaje vacío.
  return (
    <div className="page recomendaciones">
      <h1>Recomendaciones</h1>

      <div className="filtros">
        {esAdmin ? (
          <div>
            <label>Área</label><br />
            <select value={areaFiltro} onChange={(e) => setAreaFiltro(e.target.value)}>
              <option value="">(Todas)</option>
              {areas.map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
            </select>
          </div>
        ) : (
          <p className="muted">Recomendaciones para tu área: {areaNombre || "—"}</p>
        )}

        <div>
          <label>Desde</label><br />
          <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
        </div>
        <div>
          <label>Hasta</label><br />
          <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} />
        </div>

        <div>
          <button onClick={cargar}>Actualizar</button>{" "}
          <button onClick={limpiar}>Limpiar filtros</button>
        </div>
      </div>

      <p className="muted">Respuestas consideradas: {respuestasFiltradas.length}</p>

      {recs.length === 0 ? (
        <p>No hay recomendaciones generadas.</p>
      ) : (
        <ul>
          {recs.map((r, i) => <li key={i}>{r}</li>)}
        </ul>
      )}
    </div>
  );
}

export default Recomendaciones;



















