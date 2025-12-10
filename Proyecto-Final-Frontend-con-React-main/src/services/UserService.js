const BASE_URL = "http://localhost:3001/usuarios";

async function getUsuarios() {
  const res = await fetch(BASE_URL, { headers: { "Content-Type": "application/json" } });
  if (!res.ok) throw new Error("Error HTTP " + res.status);
  return await res.json();
}

async function postUsuario(usuario) {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(usuario),
  });
  if (!res.ok) throw new Error("Error HTTP " + res.status);
  return await res.json();
}

async function putUsuario(id, usuarioActualizado) {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(usuarioActualizado),
  });
  if (!res.ok) throw new Error("Error HTTP " + res.status);
  return await res.json();
}

async function deleteUsuario(id) {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) throw new Error("Error HTTP " + res.status);
  return true;
}

export { getUsuarios, postUsuario, putUsuario, deleteUsuario };


