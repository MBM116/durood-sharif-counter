const BASE = "/api";

async function request(url, options = {}) {
  const res = await fetch(BASE + url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new Error(payload.error || `Request failed (${res.status})`);
  return payload;
}

export const api = {
  years: () => request("/years"),
  addYear: (year) =>
    request("/years", { method: "POST", body: JSON.stringify({ year }) }),
  year: (year) => request(`/years/${year}`),
  counters: () => request("/counters"),
  addCounter: (name) =>
    request("/counters", { method: "POST", body: JSON.stringify({ name }) }),
  renameCounter: (id, name) =>
    request(`/counters/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ name }),
    }),
  deleteCounter: (id) => request(`/counters/${id}`, { method: "DELETE" }),
  setCount: (year, counterId, month, day, count) =>
    request(`/years/${year}/count`, {
      method: "PUT",
      body: JSON.stringify({ counterId, month, day, count }),
    }),
  clearCounterYear: (year, counterId) =>
    request(`/years/${year}/counters/${counterId}`, { method: "DELETE" }),
};
