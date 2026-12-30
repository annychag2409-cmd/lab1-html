const baseUrl = "/api";

const request = async (path, options = {}) => {
  const response = await fetch(`${baseUrl}${path}`, { cache: "no-store", ...options });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.message || `Сервер вернул ошибку HTTP ${response.status}.`);
  }
  return response.json();
};

const post = (path, data) => request(path, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data)
});

export const getTrips = () => request("/trips");
export const getBookings = () => request("/bookings");
export const createTrip = (trip) => post("/trips", trip);
export const createBooking = (booking) => post("/bookings", booking);
export const cancelBooking = (tripId, passengerId) =>
  request(`/trips/${encodeURIComponent(tripId)}/bookings`, {
    method: "DELETE",
    headers: { "X-Passenger-Id": passengerId }
  });
export const replaceBooking = (tripId, passengerId, data) =>
  request(`/trips/${encodeURIComponent(tripId)}/bookings`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", "X-Passenger-Id": passengerId },
    body: JSON.stringify(data)
  });

export const clearBookings = (passengerId) =>
  request("/bookings", {
    method: "DELETE",
    headers: { "X-Passenger-Id": passengerId }
  });
