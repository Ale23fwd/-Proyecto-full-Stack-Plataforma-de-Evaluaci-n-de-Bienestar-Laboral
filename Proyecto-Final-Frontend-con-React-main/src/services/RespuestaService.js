const BASE_URL = "http://localhost:3001/respuestas";

async function getRespuestas() {
  try {
    const res = await fetch(BASE_URL, { headers: { "Content-Type": "application/json" } });
    if (!res.ok) throw new Error("Error HTTP " + res.status);
    const data = await res.json();
    return data || [];
  } catch (error) {
    console.error("Hay un error al obtener las respuestas:", error);
    throw error;
  }
}

async function postRespuesta(objRespuesta) {
  try {
    const res = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(objRespuesta),
    });
    if (!res.ok) throw new Error("Error HTTP " + res.status);
    return await res.json();
  } catch (error) {
    console.error("Hay un error al guardar la respuesta:", error);
    throw error;
  }
}

export { getRespuestas, postRespuesta };



