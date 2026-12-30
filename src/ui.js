const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  dateStyle: "long",
  timeStyle: "short"
});
export const priceFormat = new Intl.NumberFormat("ru-RU");

export const createElement = (tag, className, text = "") => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
};

export class Trip {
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
    if (this.seats > 0) {
      const link = createElement("a", "button button_primary", "Забронировать место");
      link.href = `checkout.html?trip=${encodeURIComponent(this.id)}`;
      link.setAttribute("aria-label", `Забронировать место · ${this.routeName} · ${time.textContent}`);
      actions.append(link);
    } else {
      actions.append(createElement("p", "content__text", "Нет свободных мест"));
    }

    if (this.detailsUrl) {
      const link = createElement("a", "button button_secondary", `Подробнее о поездке ${this.routeName}`);
      link.href = this.detailsUrl;
      actions.append(link);
    }
    card.append(actions);
    return card;
  }
}
