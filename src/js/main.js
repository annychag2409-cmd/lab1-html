"use strict";

const tripData = [
  {
    id: 1, route: { from: "Уфа", to: "Казань" }, driver: "Алексей",
    date: "2026-11-20T08:00", seats: 3, price: 1500, car: "Lada Vesta",
    acceptsLuggage: true, detailsUrl: "detail.html"
  },
  {
    id: 2, route: { from: "Уфа", to: "Самара" }, driver: "Мария",
    date: "2026-11-21T09:30", seats: 2, price: 1800, car: "Kia Rio",
    acceptsLuggage: false
  },
  {
    id: 3, route: { from: "Уфа", to: "Челябинск" }, driver: "Игорь",
    date: "2026-11-22T07:00", seats: 3, price: 1300, car: "Skoda Octavia",
    acceptsLuggage: true
  },
  {
    id: 4, route: { from: "Уфа", to: "Казань" }, driver: "Елена",
    date: "2026-11-24T10:15", seats: 2, price: 1600, car: "Hyundai Solaris",
    acceptsLuggage: false
  },
  {
    id: 5, route: { from: "Уфа", to: "Оренбург" }, driver: "Павел",
    date: "2026-11-24T12:00", seats: 1, price: 1200, car: "Renault Logan",
    acceptsLuggage: false
  },
  {
    id: 6, route: { from: "Уфа", to: "Пермь" }, driver: "Дмитрий",
    date: "2026-11-25T07:30", seats: 4, price: 1900, car: "Lada Largus",
    acceptsLuggage: true
  },
  {
    id: 7, route: { from: "Уфа", to: "Казань" }, driver: "Наталья",
    date: "2026-11-25T16:00", seats: 1, price: 1700, car: "Toyota Corolla",
    acceptsLuggage: true
  },
  {
    id: 8, route: { from: "Уфа", to: "Стерлитамак" }, driver: "Рустам",
    date: "2026-11-25T18:20", seats: 2, price: 450, car: "Lada Granta",
    acceptsLuggage: false
  },
  {
    id: 9, route: { from: "Уфа", to: "Ижевск" }, driver: "Ольга",
    date: "2026-11-26T08:30", seats: 3, price: 1550, car: "Volkswagen Polo",
    acceptsLuggage: true
  },
  {
    id: 10, route: { from: "Уфа", to: "Магнитогорск" }, driver: "Сергей",
    date: "2026-11-26T13:00", seats: 1, price: 1100, car: "Nissan Almera",
    acceptsLuggage: false
  },
  {
    id: 11, route: { from: "Уфа", to: "Набережные Челны" }, driver: "Айгуль",
    date: "2026-11-27T09:45", seats: 2, price: 1250, car: "Ford Focus",
    acceptsLuggage: true
  },
  {
    id: 12, route: { from: "Уфа", to: "Екатеринбург" }, driver: "Андрей",
    date: "2026-11-27T10:30", seats: 3, price: 1750, car: "Toyota Camry",
    acceptsLuggage: true
  },
  {
    id: 13, route: { from: "Уфа", to: "Салават" }, driver: "Виктория",
    date: "2026-11-28T11:00", seats: 0, price: 550, car: "Kia Ceed",
    acceptsLuggage: false
  },
  {
    id: 14, route: { from: "Уфа", to: "Сибай" }, driver: "Денис",
    date: "2026-11-28T14:30", seats: 2, price: 1450, car: "Renault Duster",
    acceptsLuggage: true
  },
  {
    id: 15, route: { from: "Уфа", to: "Ульяновск" }, driver: "Светлана",
    date: "2026-11-29T08:00", seats: 1, price: 1800, car: "Skoda Rapid",
    acceptsLuggage: false
  }
];

const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  dateStyle: "long",
  timeStyle: "short"
});
const priceFormat = new Intl.NumberFormat("ru-RU");

const createElement = (tag, className, text = "") => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
};

class Trip {
  constructor({ id, route, driver, date, seats, price, car, acceptsLuggage, detailsUrl }) {
    this.id = id;
    this.route = route;
    this.driver = driver;
    this.date = date;
    this.seats = seats;
    this.price = price;
    this.car = car;
    this.acceptsLuggage = acceptsLuggage;
    this.detailsUrl = detailsUrl;
  }

  get routeName() {
    return `${this.route.from} — ${this.route.to}`;
  }

  render({ bookedSeats = 0 } = {}) {
    const card = createElement("article", "trip-card");
    card.dataset.id = this.id;
    card.id = `trip-${this.id}`;

    const title = createElement("h3", "trip-card__route");
    const line = createElement("span", "trip-card__line");
    line.setAttribute("aria-hidden", "true");
    title.append(
      createElement("span", "trip-card__city", this.route.from),
      line,
      createElement("span", "trip-card__separator", " — "),
      createElement("span", "trip-card__city", this.route.to)
    );

    const departure = createElement("p", "content__text", "Отправление: ");
    const time = createElement("time", "", dateFormat.format(new Date(this.date)));
    time.setAttribute("datetime", this.date);
    departure.append(time);

    const driver = createElement("p", "content__text",
      `Водитель: ${this.driver}. Автомобиль: ${this.car}.`);
    const price = createElement("p", "content__text", "Стоимость одного места: ");
    price.append(createElement("strong", "content__price", `${priceFormat.format(this.price)} ₽`));

    card.append(title, departure, driver, price);
    if (this.acceptsLuggage) {
      card.append(createElement("p", "content__text", "Можно взять крупногабаритный багаж."));
    }
    if (bookedSeats) {
      card.append(
        createElement("p", "content__text", `Забронировано мест: ${bookedSeats}.`),
        createElement("p", "content__text", `Итого: ${priceFormat.format(this.price * bookedSeats)} ₽.`)
      );
      return card;
    }

    card.append(createElement("p", "content__text", `Свободных мест: ${this.seats}.`));

    const actions = createElement("div", "trip-card__actions");
    const button = createElement("button", "button button_primary",
      this.seats > 0 ? "Забронировать место" : "Нет свободных мест");
    button.type = "button";
    button.dataset.action = "book";
    button.disabled = this.seats === 0;
    button.setAttribute("aria-label", `${button.textContent} · ${this.routeName} · ${time.textContent}`);
    actions.append(button);

    if (this.detailsUrl) {
      const link = createElement("a", "button button_secondary", `Подробнее о поездке ${this.routeName}`);
      link.href = this.detailsUrl;
      actions.append(link);
    }
    card.append(actions);
    return card;
  }
}

const storageKey = "po-puti.lab5";
const catalog = document.querySelector("#catalog-container");
const collection = document.querySelector("#collection-container");
const form = document.querySelector("#trip-form");
const detailSeats = document.querySelector("#detail-seats");
const search = document.querySelector("#route-search");
const catalogStatus = document.querySelector("#catalog-status");
const collectionStatus = document.querySelector("#collection-status");
const formStatus = document.querySelector("#form-status");

const readState = () => {
  const saved = localStorage.getItem(storageKey);
  if (saved === null) return { trips: tripData, bookings: [] };

  const state = JSON.parse(saved);
  if (!Array.isArray(state?.trips) || !Array.isArray(state.bookings)) {
    throw new Error("Некорректный формат данных");
  }
  return state;
};

const saveState = (state) => {
  localStorage.setItem(storageKey, JSON.stringify(state));
};

const showStorageError = (element) => {
  element.textContent = "Не удалось получить доступ к сохранённым данным. Откройте сайт через локальный сервер и проверьте настройки браузера.";
};

const normalize = (value) => value.trim().toLocaleLowerCase("ru-RU");

const renderCatalog = (state) => {
  const query = normalize(search.value);
  const trips = state.trips.map((data) => new Trip(data)).filter((trip) =>
    query.split(/\s+/).every((part) => normalize(trip.routeName).includes(part)));
  catalog.replaceChildren(...trips.map((trip) => trip.render()));
  if (!trips.length) {
    catalog.append(createElement("p", "content__text", "По этому маршруту поездок нет."));
  }
};

const renderCollection = (state) => {
  const cards = state.bookings.map(({ tripId, seats }) => {
    const data = state.trips.find((trip) => trip.id === tripId);
    return data ? new Trip(data).render({ bookedSeats: seats }) : null;
  }).filter(Boolean);
  collection.replaceChildren(...cards);
  collectionStatus.textContent = cards.length ? "" : "Пока нет забронированных поездок.";
};

const bookTrip = (state, id) => {
  const trip = state.trips.find((item) => item.id === id);
  if (!trip || trip.seats < 1) return null;

  const booking = state.bookings.find((item) => item.tripId === id);
  return {
    trips: state.trips.map((item) => item.id === id ? { ...item, seats: item.seats - 1 } : item),
    bookings: booking
      ? state.bookings.map((item) => item === booking ? { ...item, seats: item.seats + 1 } : item)
      : [...state.bookings, { tripId: id, seats: 1 }]
  };
};

const onBookingClick = (event) => {
  const button = event.target.closest("button[data-action='book']");
  if (!button || !catalog.contains(button)) return;
  const id = Number(button.closest("[data-id]").dataset.id);

  try {
    const state = readState();
    const updated = bookTrip(state, id);
    if (updated) saveState(updated);
    renderCatalog(updated ?? state);
    catalogStatus.textContent = updated
      ? "Место забронировано. Поездка добавлена в «Мои поездки»."
      : "Свободных мест больше нет.";
    const card = document.getElementById(`trip-${id}`);
    const nextButton = card?.querySelector("button");
    if (nextButton?.disabled) {
      const title = card.querySelector("h3");
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    } else {
      nextButton?.focus({ preventScroll: true });
    }
  } catch {
    showStorageError(catalogStatus);
  }
};

const onTripSubmit = (event) => {
  event.preventDefault();
  const fields = new FormData(form);
  const from = fields.get("from").trim();
  const to = fields.get("to").trim();
  const driver = fields.get("driver").trim();
  const car = fields.get("car").trim();

  if (!from || !to || !driver || !car || normalize(from) === normalize(to)) {
    formStatus.textContent = "Укажите два разных города, имя водителя и автомобиль.";
    return;
  }

  try {
    const state = readState();
    const trip = {
      id: state.trips.reduce((max, item) => Math.max(max, item.id), 0) + 1,
      route: { from, to },
      driver,
      car,
      date: fields.get("date"),
      seats: Number(fields.get("seats")),
      price: Number(fields.get("price")),
      acceptsLuggage: fields.has("luggage")
    };
    saveState({ ...state, trips: [...state.trips, trip] });
    form.reset();
    formStatus.textContent = "Поездка добавлена и доступна в каталоге.";
  } catch {
    showStorageError(formStatus);
  }
};

const refreshPages = () => {
  try {
    if (catalog) renderCatalog(readState());
    if (collection) renderCollection(readState());
    if (detailSeats) {
      const trip = readState().trips.find((item) => item.id === Number(detailSeats.dataset.tripId));
      if (trip) detailSeats.textContent = trip.seats;
    }
  } catch {
    const status = catalogStatus ?? collectionStatus;
    if (status) showStorageError(status);
    if (detailSeats) detailSeats.textContent = "Нет данных";
  }
};

if (catalog || collection || detailSeats) {
  refreshPages();
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) refreshPages();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) refreshPages();
  });
}
if (catalog) {
  catalog.addEventListener("click", onBookingClick);
  search.addEventListener("input", refreshPages);
  const requestedTrip = document.getElementById(location.hash.slice(1));
  requestedTrip?.scrollIntoView();
}
if (form) form.addEventListener("submit", onTripSubmit);
