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

  render() {
    const card = createElement("article", "trip-card");
    card.dataset.id = this.id;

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
      `Водитель: ${this.driver}. Автомобиль: ${this.car}. Свободных мест: ${this.seats}.`);
    const price = createElement("p", "content__text", "Стоимость одного места: ");
    price.append(createElement("strong", "content__price", `${priceFormat.format(this.price)} ₽`));

    card.append(title, departure, driver, price);
    if (this.acceptsLuggage) {
      card.append(createElement("p", "content__text", "Можно взять крупногабаритный багаж."));
    }
    if (this.detailsUrl) {
      const actions = createElement("p", "content__text");
      const link = createElement("a", "button button_primary", `Подробнее о поездке ${this.routeName}`);
      link.setAttribute("href", this.detailsUrl);
      actions.append(link);
      card.append(actions);
    }
    return card;
  }
}

const findTripsWithSeats = (trips, minSeats) =>
  trips.filter((trip) => trip.seats >= minSeats);

const getRouteTotal = (trips, route) => trips
  .filter((trip) => trip.route.from === route.from && trip.route.to === route.to)
  .reduce((total, trip) => total + trip.seats * trip.price, 0);

const renderCatalog = (container, trips) => {
  const cards = document.createDocumentFragment();
  trips.map((trip) => trip.render()).forEach((card) => cards.append(card));
  container.append(cards);
};

const catalog = document.querySelector("#catalog-container");
if (catalog) {
  const trips = tripData.map((data) => new Trip(data));
  renderCatalog(catalog, trips);

  const availableTrips = findTripsWithSeats(trips, 2);
  console.log(`Поездки с двумя и более свободными местами: ${availableTrips.length}`);
  console.table(availableTrips.map((trip) => ({
    ID: trip.id,
    Маршрут: trip.routeName,
    Водитель: trip.driver,
    "Свободных мест": trip.seats,
    "Цена за место, ₽": trip.price
  })));

  const selectedRoute = { from: "Уфа", to: "Казань" };
  const total = getRouteTotal(trips, selectedRoute);
  console.log(`Полная загрузка маршрута ${selectedRoute.from} — ${selectedRoute.to}: ${priceFormat.format(total)} ₽`);
}
