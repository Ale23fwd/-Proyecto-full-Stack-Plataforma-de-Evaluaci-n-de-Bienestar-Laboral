const BASE_URL = "http://localhost:3001/contactos";


async function getContactos() {
  const res = await fetch(BASE_URL, { headers: { "Content-Type": "application/json" } });
  if (!res.ok) throw new Error("Error HTTP " + res.status);
  return await res.json();
}

async function postContacto(obj) {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(obj),
  });
  if (!res.ok) throw new Error("Error HTTP " + res.status);
  return await res.json();
}

export { getContactos, postContacto };
