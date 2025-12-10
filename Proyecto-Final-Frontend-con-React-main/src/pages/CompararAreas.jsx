
// Objetivo: Comparar resultados por área para cada pregunta (solo admin).


import React, { useEffect, useMemo, useState } from "react";
// [Proceso] 1) Traemos datos base: preguntas, respuestas y áreas.
import { getPreguntas } from "../services/PreguntaService";
import { getRespuestas } from "../services/RespuestaService";
import { getAreas } from "../services/AreaService";
// [Proceso] 2) Utilidades de recomendación para cálculos.
import {
  agruparPorPregunta,
  promedioNumerico,
  conteoValores,
} from "../services/RecomendacionService";
// [Proceso] 3) Sesión para restringir a admin.
import { getSession } from "../services/AuthService";
import "../styles/CompararAreas.css";

function CompararAreas() {
  // [Proceso] 4) Estados para los datos y filtros de fecha.
  const [preguntas, setPreguntas] = useState([]);
  const [respuestas, setRespuestas] = useState([]);
  const [areas, setAreas] = useState([]);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  // [Proceso] 5) Solo admin puede ver esta pantalla.
  const esAdmin = getSession()?.rol === "admin";

  // [Proceso] 6) Cargar datos al montar.
  useEffect(() => { cargar(); }, []);

  // [Proceso] 7) Peticiones en paralelo.
  async function cargar() {
    try {
      const [p, r, a] = await Promise.all([getPreguntas(), getRespuestas(), getAreas()]);
      setPreguntas(p || []); setRespuestas(r || []); setAreas(a || []);
    } catch (e) {
      console.error("Error cargando comparar áreas:", e);
    }
  }

  // [Proceso] 8) Filtrar respuestas por rango de fecha y que tengan área.
  const respuestasFiltradas = useMemo(() => {
    let lista = respuestas.filter((x) => x.areaId != null && x.areaId !== "");
    if (desde) lista = lista.filter((x) => new Date(x.fecha) >= new Date(desde + "T00:00:00"));
    if (hasta) lista = lista.filter((x) => new Date(x.fecha) <= new Date(hasta + "T23:59:59"));
    return lista;
  }, [respuestas, desde, hasta]);

  // [Proceso] 9) Seguridad: si no es admin, mensaje y salida.
  if (!esAdmin) {
    return (
      <div className="page comparar">
        <h1>Comparar Áreas</h1>
        <p>Esta sección es solo para administradores.</p>
      </div>
    );
  }

  // [Proceso] 10) Utilidad para obtener el nombre de un área por id.
  function nombreArea(id) {
    const a = areas.find((x) => String(x.id) === String(id));
    return a?.nombre || "";
  }

  // [Proceso] 11) Agrupar respuestas por pregunta y por área para facilitar el render.
  const porPreguntaYArea = useMemo(() => {
    const resultado = {};
    for (const resp of respuestasFiltradas) {
      const pid = String(resp.preguntaId);
      const aid = String(resp.areaId);
      if (!resultado[pid]) resultado[pid] = {};
      if (!resultado[pid][aid]) resultado[pid][aid] = [];
      resultado[pid][aid].push(resp);
    }
    return resultado;
  }, [respuestasFiltradas]);

  // [Proceso] 12) Mantener la lista de áreas ordenada para imprimir por columnas.
  const areaIdsOrdenadas = useMemo(() => areas.map((a) => String(a.id)), [areas]);

  // [Proceso] 13) Render: filtros y bloques por pregunta con métricas por área.
  return (
    <div className="page comparar">
      <h1>Comparar Áreas</h1>

      <div className="filtros">
        <div>
          <label>Desde</label><br />
          <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
        </div>
        <div>
          <label>Hasta</label><br />
          <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} />
        </div>
        <div>
          <button onClick={cargar}>Aplicar</button>
        </div>
      </div>

      {preguntas.map((p) => {
        const porArea = porPreguntaYArea[String(p.id)] || {};
        return (
          <div key={p.id} className="bloque">
            <h3>{p.texto}</h3>

            {p.tipo === "escala" ? (
              <ul>
                {areaIdsOrdenadas.map((aid) => {
                  const grupo = porArea[aid] || [];
                  const label = nombreArea(aid) || aid;
                  return grupo.length === 0 ? (
                    <li key={aid}>{label}: sin datos</li>
                  ) : (
                    <li key={aid}>{label}: promedio {promedioNumerico(grupo)} (n={grupo.length})</li>
                  );
                })}
              </ul>
            ) : p.tipo === "opcion" ? (
              <ul>
                {areaIdsOrdenadas.map((aid) => {
                  const grupo = porArea[aid] || [];
                  const label = nombreArea(aid) || aid;
                  if (grupo.length === 0) return <li key={aid}>{label}: sin datos</li>;
                  const conteo = conteoValores(grupo);
                  const texto = Object.entries(conteo).map(([k, v]) => `${k}: ${v}`).join(", ");
                  return <li key={aid}>{label}: {texto}</li>;
                })}
              </ul>
            ) : (
              <ul>
                {areaIdsOrdenadas.map((aid) => {
                  const grupo = porArea[aid] || [];
                  const label = nombreArea(aid) || aid;
                  return grupo.length === 0 ? (
                    <li key={aid}>{label}: sin datos</li>
                  ) : (
                    <li key={aid}>{label}: {grupo.length} respuestas abiertas</li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default CompararAreas;












