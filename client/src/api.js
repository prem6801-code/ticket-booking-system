const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
async function request(path, options = {}) {
  const response = await fetch(BASE + path, { headers: { "Content-Type": "application/json" }, ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}
export const api = {
  events: () => request("/events"),
  seats: (id) => request(`/events/${id}/seats`),
  create: (body) => request("/bookings", { method: "POST", body: JSON.stringify(body) }),
  confirm: (id, userId) => request(`/bookings/${id}/confirm`, { method: "POST", body: JSON.stringify({ userId }) }),
  booking: (id, userId) => request(`/bookings/${id}?userId=${encodeURIComponent(userId)}`)
};