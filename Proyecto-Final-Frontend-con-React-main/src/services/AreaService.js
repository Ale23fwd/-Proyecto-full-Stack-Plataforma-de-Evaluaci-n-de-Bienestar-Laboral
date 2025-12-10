
// Objetivo: Capa de acceso a datos para /areas en JSON-Server.


const BASE_URL = "http://localhost:3001/areas";

// [Proceso] 1) Obtener todas las áreas (GET /areas).
async function getAreas() {
  try {
    const res = await fetch(BASE_URL, { headers: { "Content-Type": "application/json" } });
    if (!res.ok) throw new Error("Error HTTP " + res.status);
    const data = await res.json();
    return data || [];
  } catch (error) {
    console.error("Hay un error al obtener las áreas:", error);
    throw error;
  }
}

// [Proceso] 2) Crear un área (POST /areas).
async function postArea(objArea) {
  try {
    const res = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(objArea),
    });
    if (!res.ok) throw new Error("Error HTTP " + res.status);
    return await res.json();
  } catch (error) {
    console.error("Hay un error al guardar el área:", error);
    throw error;
  }
}

// [Proceso] 3) Actualizar un área (PUT /areas/:id).
async function putArea(id, objArea) {
  try {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(objArea),
    });
    if (!res.ok) throw new Error("Error HTTP " + res.status);
    return await res.json();
  } catch (error) {
    console.error("Hay un error al actualizar el área:", error);
    throw error;
  }
}

// [Proceso] 4) Eliminar un área (DELETE /areas/:id).
async function deleteArea(id) {
  try {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error("Error HTTP " + res.status);
    return true;
  } catch (error) {
    console.error("Hay un error al eliminar el área:", error);
    throw error;
  }
}

export { getAreas, postArea, putArea, deleteArea };






