
// Objetivo: Funciones auxiliares para analizar respuestas y generar recomendaciones.


// [Proceso] 1) Normalizar texto para agrupar respuestas "iguales" (sin acentos).
function normalizarTexto(v) {
  // Convertimos a string, recortamos espacios, bajamos a minúsculas y removemos acentos.
  const s = String(v ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  // Homologamos respuestas comunes.
  if (s === "si") return "Sí";
  if (s === "no") return "No";
  if (s === "frecuente" || s === "frecuentemente") return "Frecuentemente";
  if (s === "aveces" || s === "a veces") return "A veces";
  if (s === "nunca") return "Nunca";
  if (s === "siempre") return "Siempre";

  // Si no coincide con ninguna regla anterior, devolvemos el valor original limpio.
  return String(v ?? "").trim();
}

// [Proceso] 2) Agrupar un arreglo de respuestas por preguntaId.
function agruparPorPregunta(respuestas) {
  const mapa = {};
  for (const r of respuestas) {
    const key = String(r.preguntaId);
    if (!mapa[key]) mapa[key] = [];
    mapa[key].push(r);
  }
  return mapa;
}

// [Proceso] 3) Calcular promedio para preguntas tipo "escala" (1..5).
function promedioNumerico(respuestasDePregunta) {
  const nums = respuestasDePregunta
    .map((r) => Number(r.valor))
    .filter((v) => !isNaN(v));
  if (nums.length === 0) return 0;
  const suma = nums.reduce((acc, n) => acc + n, 0);
  return +(suma / nums.length).toFixed(2);
}

// [Proceso] 4) Contar cantidad de respuestas por etiqueta (opción).
function conteoValores(respuestasDePregunta) {
  const conteo = {};
  for (const r of respuestasDePregunta) {
    const etiqueta = normalizarTexto(r.valor);
    conteo[etiqueta] = (conteo[etiqueta] || 0) + 1;
  }
  return conteo;
}

// [Proceso] 5) Generar frases de recomendación por pregunta según sus resultados.
function generarRecomendaciones(preguntas, respuestas) {
  const mapa = agruparPorPregunta(respuestas);
  let recs = [];

  for (const p of preguntas) {
    const grupo = mapa[String(p.id)] || [];
    if (grupo.length === 0) continue;

    if (p.tipo === "escala") {
      const prom = promedioNumerico(grupo);
      if (prom < 3)
        recs.push(
          `"${p.texto}": promedio ${prom}. Recomendación: plan de mejora (pausas activas, redistribuir carga, 1:1).`
        );
      else if (prom < 4)
        recs.push(`"${p.texto}": promedio ${prom}. Recomendación: seguimiento y microajustes.`);
      else recs.push(`"${p.texto}": promedio ${prom}. Recomendación: mantener buenas prácticas.`);
    } else if (p.tipo === "opcion") {
      const c = conteoValores(grupo);
      const si = c["Sí"] || 0;
      const no = c["No"] || 0;

      if (Array.isArray(p.opciones) && p.opciones.includes("Sí") && p.opciones.includes("No")) {
        if (no > si)
          recs.push(`"${p.texto}": predominan "No". Recomendación: habilitar soporte y remover bloqueos.`);
        else
          recs.push(`"${p.texto}": predominan "Sí". Recomendación: sostener condiciones actuales.`);
      } else {
        const bajo = (c["Nunca"] || 0) + (c["A veces"] || 0);
        const alto = (c["Frecuentemente"] || 0) + (c["Siempre"] || 0);
        if (bajo > alto)
          recs.push(`"${p.texto}": baja frecuencia/percepción. Recomendación: mejorar comunicación .`);
        else if (alto > 0)
          recs.push(`"${p.texto}": buena frecuencia/percepción. Recomendación: documentar y replicar prácticas.`);
      }
    }
    // (Para "texto" no generamos recomendaciones automáticas en este ejemplo.)
  }

  // [Proceso] 6) Quitar duplicados dejando solo frases únicas.
  return Array.from(new Set(recs));
}

export {
  normalizarTexto,
  agruparPorPregunta,
  promedioNumerico,
  conteoValores,
  generarRecomendaciones,
};







