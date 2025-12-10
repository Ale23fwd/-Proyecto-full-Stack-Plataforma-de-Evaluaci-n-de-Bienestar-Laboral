const BASE_URL = "http://localhost:3001/mensajes";

async function getMensajes() {
  try {
    const res = await fetch(`${BASE_URL}?_sort=fecha&_order=desc`, {
      headers: { "Content-Type": "application/json" }
    });
    if (!res.ok) throw new Error("Error HTTP " + res.status);
    const data = await res.json();
    return data || [];
  } catch (error) {
    console.error("Hay un error al obtener los mensajes:", error);
    throw error;
  }
}

async function postMensaje(objMensaje) {
  try {
    const res = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(objMensaje),
    });
    if (!res.ok) throw new Error("Error HTTP " + res.status);
    return await res.json();
  } catch (error) {
    console.error("Hay un error al guardar el mensaje:", error);
    throw error;
  }
}

export { getMensajes, postMensaje };









