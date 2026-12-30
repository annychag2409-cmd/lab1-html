import "./scss/style.scss";
import { createBooking, createTrip, getBookings, getTrips } from "./api.js";
import { createElement, priceFormat, Trip } from "./ui.js";

const catalog = document.querySelector("#catalog-container");
const collection = document.querySelector("#collection-container");
const detail = document.querySelector("#detail-seats");
const tripForm = document.querySelector("#trip-form");
const reservationForm = document.querySelector("#reservation-form");
const search = document.querySelector("#route-search");
const status = document.querySelector("#catalog-status, #collection-status, #form-status");
const tripId = new URLSearchParams(location.search).get("trip");
const passengerKey = "po-puti.lab6.passenger";
let reservationId;
let catalogTrips = [];

const loader = createElement("p", "request-loader", "Загрузка…");
loader.hidden = true;
loader.setAttribute("role", "status");
if (status) {
  status.before(loader);
} else {
  detail?.after(loader);
}

const passengerId = () => {
  const existing = localStorage.getItem(passengerKey);
  if (existing) return existing;
  const id = crypto.randomUUID();
  localStorage.setItem(passengerKey, id);
  return id;
};

const runRequest = async (task, submit) => {
  loader.hidden = false;
  if (status) status.textContent = "";
  if (submit) submit.disabled = true;

  try {
    await task();
  } catch (error) {
    const message = error instanceof TypeError
      ? "Сервер недоступен. Проверьте подключение и повторите попытку."
      : error.message;
    if (status) status.textContent = message;
    if (detail) detail.textContent = message;
    console.error("Ошибка запроса", error);
  } finally {
    loader.hidden = true;
    if (submit) submit.disabled = false;
  }
};

const bookedSeats = (bookings, id) => bookings
  .filter((booking) => booking.tripId === id)
  .reduce((total, booking) => total + booking.seats, 0);

const availableTrip = (trip, bookings) => new Trip({
  ...trip, seats: Math.max(0, trip.seats - bookedSeats(bookings, trip.id))
});

const normalize = (value) => value.trim().toLocaleLowerCase("ru-RU");

const renderCatalog = () => {
  const parts = normalize(search.value).split(/\s+/);
  const filtered = catalogTrips.filter((trip) =>
    parts.every((part) => normalize(trip.routeName).includes(part)));
  catalog.replaceChildren(...filtered.map((trip) => trip.render()));
  if (!filtered.length) catalog.append(createElement("p", "content__text", "По этому маршруту поездок нет."));
};

const showCollection = (trips, bookings) => {
  const ownBookings = bookings.filter((booking) => booking.passengerId === localStorage.getItem(passengerKey));
  const cards = trips.flatMap((data) => {
    const seats = bookedSeats(ownBookings, data.id);
    return seats ? [new Trip(data).render({ bookedSeats: seats })] : [];
  });
  collection.replaceChildren(...cards);
  if (!cards.length) status.textContent = "Пока нет забронированных поездок.";
};

const setupReservation = (trips, bookings) => {
  const data = trips.find((trip) => trip.id === tripId);
  if (!data) throw new Error("Поездка не найдена. Выберите другую поездку в каталоге.");
  const trip = availableTrip(data, bookings);
  if (!trip.seats) throw new Error("В этой поездке нет свободных мест.");

  reservationForm.querySelector("#reservation-trip").textContent =
    `${trip.routeName}. Свободных мест: ${trip.seats}. Цена за место: ${priceFormat.format(trip.price)} ₽.`;
  reservationForm.elements.seats.max = trip.seats;
  reservationForm.hidden = false;
};

const loadPage = () => runRequest(async () => {
  const [trips, bookings] = await Promise.all([getTrips(), getBookings()]);
  if (catalog) {
    catalogTrips = trips.map((trip) => availableTrip(trip, bookings));
    search.disabled = false;
    renderCatalog();
  }
  if (collection) showCollection(trips, bookings);
  if (detail) {
    const trip = trips.find((item) => item.id === detail.dataset.tripId);
    detail.textContent = trip ? availableTrip(trip, bookings).seats : "Нет данных";
  }
  if (tripId && reservationForm) setupReservation(trips, bookings);
});

const onBookingSubmit = (event) => {
  event.preventDefault();
  const seats = Number(new FormData(reservationForm).get("seats"));
  if (reservationId?.seats !== seats) {
    reservationId = { id: crypto.randomUUID(), seats };
  }

  runRequest(async () => {
    await createBooking({ ...reservationId, tripId, passengerId: passengerId() });
    reservationForm.hidden = true;
    const link = createElement("a", "", "Мои поездки");
    link.href = "collection.html";
    status.replaceChildren("Место забронировано. ", link);
  }, event.submitter);
};

const onTripSubmit = (event) => {
  event.preventDefault();
  const fields = new FormData(tripForm);
  const from = fields.get("from").trim();
  const to = fields.get("to").trim();
  const driver = fields.get("driver").trim();
  const car = fields.get("car").trim();

  if (!from || !to || !driver || !car || normalize(from) === normalize(to)) {
    status.textContent = "Укажите два разных города, имя водителя и автомобиль.";
    return;
  }

  runRequest(async () => {
    await createTrip({
      id: crypto.randomUUID(),
      route: { from, to },
      driver,
      car,
      date: fields.get("date"),
      seats: Number(fields.get("seats")),
      price: Number(fields.get("price")),
      acceptsLuggage: fields.has("luggage")
    });
    tripForm.reset();
    status.textContent = "Поездка добавлена и доступна в каталоге.";
  }, event.submitter);
};

if (tripForm && tripId) {
  document.querySelector("h1").textContent = "Бронирование поездки";
  document.title = "Бронирование поездки | По пути";
  const addTripLink = document.querySelector(".nav__link_active");
  addTripLink?.removeAttribute("aria-current");
  addTripLink?.classList.remove("nav__link_active");
  reservationForm.addEventListener("submit", onBookingSubmit);
} else if (tripForm) {
  tripForm.hidden = false;
  tripForm.addEventListener("submit", onTripSubmit);
}

if (catalog || collection || detail || (reservationForm && tripId)) {
  loadPage();
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) loadPage();
  });
}

if (search) search.addEventListener("input", renderCatalog);
if (detail) import("./js/contact.js");
