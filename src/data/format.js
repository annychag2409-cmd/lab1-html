const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  dateStyle: "long",
  timeStyle: "short"
});
const priceFormat = new Intl.NumberFormat("ru-RU");

export const formatDate = (date) => dateFormat.format(new Date(date));
export const formatPrice = (price) => `${priceFormat.format(price)} ₽`;
