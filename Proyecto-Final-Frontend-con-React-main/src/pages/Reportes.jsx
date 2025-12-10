
// Objetivo: Ver resultados por pregunta para un área (user: su área; admin: elige).


import React, { useEffect, useMemo, useState } from "react";
// [Proceso] 1) Traer datos base.
import { getPreguntas } from "../services/PreguntaService";
import { getRespuestas } from "../services/RespuestaService";
import { getAreas } from "../services/AreaService";
// [Proceso] 2) Sesión para decidir si es admin o user.
import { getSession } from "../services/AuthService";
// [Proceso] 3) Utilidades de agregación para mostrar métricas.
import {
  agruparPorPregunta,
  promedioNumerico,
  conteoValores,
} from "../services/RecomendacionService";
import "../styles/Reportes.css";

function Reportes() {
  // [Proceso] 4) Estados: catálogos y filtros.
  const [preguntas, setPreguntas] = useState([]);
  const [respuestas, setRespuestas] = useState([]);
  const [areas, setAreas] = useState([]);
  const [areaFiltro, setAreaFiltro] = useState("");

  const sesion = getSession();
  const esAdmin = sesion?.rol === "admin";

  // [Proceso] 5) Cargar datos al montar y fijar filtro para user.
  useEffect(() => { cargar(); }, []);
  useEffect(() => { if (!esAdmin && sesion?.areaId) setAreaFiltro(String(sesion.areaId)); }, [esAdmin, sesion]);

  // [Proceso] 6) Peticiones en paralelo.
  async function cargar() {
    try {
      const [p, r, a] = await Promise.all([getPreguntas(), getRespuestas(), getAreas()]);
      setPreguntas(p || []); setRespuestas(r || []); setAreas(a || []);
    } catch (e) {
      console.error("Error cargando reportes:", e);
    }
  }

  // [Proceso] 7) Filtrar por área (si admin no eligió, mostramos aviso).
  const respuestasFiltradas = useMemo(() => {
    if (esAdmin && !areaFiltro) return [];
    return respuestas.filter((x) => String(x.areaId) === String(areaFiltro));
  }, [respuestas, areaFiltro, esAdmin]);

  // [Proceso] 8) Agrupar por pregunta para facilitar el render.
  const mapa = agruparPorPregunta(respuestasFiltradas);

  // [Proceso] 9) Obtener nombre de un área por id.
  function nombreArea(id) {
    const a = areas.find((x) => String(x.id) === String(id));
    return a?.nombre || "";
  }

  // [Proceso] 10) ADVERTENCIA: detectar respuestas con preguntaId inexistente.
  useEffect(() => {
    const idsPreg = new Set(preguntas.map((p) => String(p.id)));
    const h = respuestasFiltradas.filter((r) => !idsPreg.has(String(r.preguntaId)));
    if (h.length) console.warn("Respuestas con preguntaId inexistente:", h);
  }, [preguntas, respuestasFiltradas]);

  // [Proceso] 11) Render: filtros para admin y bloques por pregunta según tipo.
  return (
    <div className="page reportes">
      <h1>Reportes</h1>

      {esAdmin ? (
        <div className="filtros">
          <div>
            <label>Área</label><br />
            <select value={areaFiltro} onChange={(e) => setAreaFiltro(e.target.value)}>
              <option value="" disabled>— Seleccione un área —</option>
              {areas.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
            </select>
          </div>
          <div>
            <button onClick={cargar}>Actualizar</button>
          </div>
          {!areaFiltro && <p className="muted">Elegí un área para ver sus resultados.</p>}
        </div>
      ) : (
        <p>Mostrando resultados de tu área: <b>{nombreArea(sesion?.areaId)}</b></p>
      )}

      {areaFiltro &&
        preguntas.map((p) => {
          const grupo = mapa[String(p.id)] || [];
          const prom = p.tipo === "escala" && grupo.length ? Math.round(Number(promedioNumerico(grupo))) : 0;
          const barraClase = prom ? `p${prom}` : "";
          return (
            <div key={p.id} className="bloque">
              <h3>{p.texto}</h3>

              {grupo.length === 0 ? (
                <p>No hay respuestas.</p>
              ) : p.tipo === "escala" ? (
                <>
                  <p>Promedio: {promedioNumerico(grupo)} (n={grupo.length})</p>
                  <div className={`barra ${barraClase}`}><span></span></div>
                </>
              ) : p.tipo === "opcion" ? (
                <ul>
                  {Object.entries(conteoValores(grupo)).map(([k, v]) => (
                    <li key={k}>{k}: {v}</li>
                  ))}
                </ul>
              ) : (
                <div>
                  <p>Respuestas de texto: {grupo.length}</p>
                  <ul>
                    {grupo
                      .slice()
                      .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
                      .slice(0, 5)
                      .map((r) => <li key={r.id}>“{String(r.valor).trim()}”</li>)}
                  </ul>
                  {grupo.length > 5 && <small>Mostrando 5 de {grupo.length} respuestas.</small>}
                </div>
              )}
            </div>
          );
        })}
    </div>
  );
}

export default Reportes;














