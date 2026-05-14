const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

async function parseResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }
  return data;
}

export async function getStudents(search = "") {
  const response = await fetch(
    `${API_BASE_URL}/students?search=${encodeURIComponent(search)}`
  );
  return parseResponse(response);
}

export async function getStudentById(id) {
  const response = await fetch(`${API_BASE_URL}/students/${id}`);
  return parseResponse(response);
}

export async function addStudent(payload) {
  const response = await fetch(`${API_BASE_URL}/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse(response);
}

export async function updateStudent(id, payload) {
  const response = await fetch(`${API_BASE_URL}/students/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse(response);
}
