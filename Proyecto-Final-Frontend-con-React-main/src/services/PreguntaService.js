const BASE_URL = "http://localhost:3001/preguntas";

async function getPreguntas() {
  try {
    const res = await fetch(BASE_URL, { headers: { "Content-Type": "application/json" } });
    if (!res.ok) throw new Error("Error HTTP " + res.status);
    const data = await res.json();
    return data || [];
  } catch (error) {
    console.error("Hay un error al obtener las preguntas:", error);
    throw error;
  }
}

async function postPregunta(objPregunta) {
  try {
    const res = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(objPregunta),
    });
    if (!res.ok) throw new Error("Error HTTP " + res.status);
    return await res.json();
  } catch (error) {
    console.error("Hay un error al guardar la pregunta:", error);
    throw error;
  }
}

async function putPregunta(id, objPreguntaActualizada) {
  try {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(objPreguntaActualizada),
    });
    if (!res.ok) throw new Error("Error HTTP " + res.status);
    return await res.json();
  } catch (error) {
    console.error("Hay un error al actualizar la pregunta:", error);
    throw error;
  }
}

async function deletePregunta(id) {
  try {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error("Error HTTP " + res.status);
    return true;
  } catch (error) {
    console.error("Hay un error al eliminar la pregunta:", error);
    throw error;
  }
}

export { getPreguntas, postPregunta, putPregunta, deletePregunta };







