"use strict";

const path = require("node:path");
const jsonServer = require("json-server");

const server = jsonServer.create();
const router = jsonServer.router(process.env.TRIP_DB || path.join(__dirname, "db.json"));
const db = router.db;

server.use(jsonServer.defaults({ logger: false }));
server.use(jsonServer.bodyParser);

server.post("/bookings", (req, res) => {
  const { id, tripId, passengerId, seats } = req.body ?? {};
  if (
    typeof id !== "string" || !id || typeof tripId !== "string" ||
    typeof passengerId !== "string" || !passengerId || !Number.isInteger(seats) || seats < 1
  ) {
    return res.status(400).json({ message: "Проверьте данные бронирования." });
  }

  db.read();
  const existing = db.get("bookings").find({ id }).value();
  if (existing) {
    if (existing.tripId === tripId && existing.passengerId === passengerId && existing.seats === seats) {
      return res.status(200).json(existing);
    }
    return res.status(409).json({ message: "Такое бронирование уже существует." });
  }

  const trip = db.get("trips").find({ id: tripId }).value();
  if (!trip) return res.status(404).json({ message: "Поездка не найдена." });

  const booked = db.get("bookings").filter({ tripId }).sumBy("seats").value();
  if (seats > trip.seats - booked) {
    return res.status(409).json({ message: "Свободных мест меньше, чем запрошено. Обновите страницу для проверки наличия." });
  }

  const booking = { id, tripId, passengerId, seats };
  db.get("bookings").push(booking).write();
  return res.status(201).json(booking);
});

server.delete("/trips/:id/bookings", (req, res) => {
  const passengerId = req.get("X-Passenger-Id");
  if (!passengerId) return res.status(400).json({ message: "Укажите пассажира." });

  db.read();
  const removed = db.get("bookings").remove({ tripId: req.params.id, passengerId }).write();
  return res.json({ removed: removed.map((booking) => booking.id) });
});

server.use(router);
server.listen(3008, "127.0.0.1", () => {
  console.log("API: http://127.0.0.1:3008");
});
