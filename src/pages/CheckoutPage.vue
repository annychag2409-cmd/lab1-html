<script setup>
import BaseButton from "../components/BaseButton.vue";
import { computed, ref } from "vue";
import { createBooking, createTrip } from "../api.js";
import { formatPrice } from "../data/format.js";
import { getPassengerId } from "../data/passenger.js";

const props = defineProps({
  tripId: { type: String, default: "" },
  trip: { type: Object, default: undefined },
  loading: { type: Boolean, default: false },
  error: { type: String, default: "" }
});

const saving = ref(false);
const booked = ref(false);
const message = ref("");
const problem = computed(() => {
  if (props.error) return props.error;
  if (!props.tripId || props.loading) return "";
  if (!props.trip) return "Поездка не найдена. Выберите поездку в каталоге.";
  if (!props.trip.seatsAvailable) return "В этой поездке нет свободных мест.";
  return "";
});

let reservation;
const save = async (action) => {
  if (saving.value) return;
  saving.value = true;
  message.value = "";
  try {
    await action();
  } catch (error) {
    message.value = error instanceof TypeError ? "Сервер недоступен. Повторите попытку." : error.message;
  } finally {
    saving.value = false;
  }
};

const reserve = (event) => {
  const seats = Number(new FormData(event.currentTarget).get("seats"));
  if (reservation?.seats !== seats) reservation = { id: crypto.randomUUID(), seats };
  return save(async () => {
    await createBooking({ ...reservation, tripId: props.tripId, passengerId: getPassengerId() });
    booked.value = true;
    message.value = "Место забронировано.";
  });
};

const publish = (event) => {
  const form = event.currentTarget;
  const fields = new FormData(form);
  const from = fields.get("from").trim();
  const to = fields.get("to").trim();
  const driver = fields.get("driver").trim();
  const car = fields.get("car").trim();

  if (!from || !to || !driver || !car || from.toLowerCase() === to.toLowerCase()) {
    message.value = "Укажите два разных города, имя водителя и автомобиль.";
    return;
  }

  return save(async () => {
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
    form.reset();
    message.value = "Поездка добавлена и доступна в каталоге.";
  });
};
</script>

<template>
  <p class="content__eyebrow">ПОЕЗДКИ С ХОРОШЕЙ КОМПАНИЕЙ</p>
  <h1 class="content__title">{{ tripId ? "Бронирование поездки" : "Добавить поездку" }}</h1>
  <form class="content__section booking-form" id="reservation-form" v-if="tripId && trip?.seatsAvailable > 0 && !booked" @submit.prevent="reserve">
    <p class="content__text" id="reservation-trip">
      {{ trip.fromCity }} — {{ trip.toCity }}. Свободных мест: {{ trip.seatsAvailable }}.
      Цена за место: {{ formatPrice(trip.pricePerSeat) }}.
    </p>
    <p class="booking-form__field">
      <label class="booking-form__label" for="reservation-seats">Количество мест</label>
      <input class="booking-form__control" id="reservation-seats" name="seats" type="number" min="1" step="1" value="1" :max="trip.seatsAvailable" required>
    </p>
    <BaseButton type="submit" :disabled="saving">Забронировать</BaseButton>
  </form>
  <form class="content__section booking-form" id="trip-form" v-if="!tripId" @submit.prevent="publish">
    <fieldset class="booking-form__fieldset">
      <legend class="booking-form__legend">Данные поездки</legend>
      <p class="booking-form__field">
        <label class="booking-form__label" for="from">Город отправления</label>
        <input class="booking-form__control" id="from" name="from" type="text" maxlength="70" required>
      </p>
      <p class="booking-form__field">
        <label class="booking-form__label" for="to">Город прибытия</label>
        <input class="booking-form__control" id="to" name="to" type="text" maxlength="70" required>
      </p>
      <p class="booking-form__field">
        <label class="booking-form__label" for="driver">Имя водителя</label>
        <input class="booking-form__control" id="driver" name="driver" type="text" maxlength="70" autocomplete="name" required>
      </p>
      <p class="booking-form__field">
        <label class="booking-form__label" for="car">Автомобиль</label>
        <input class="booking-form__control" id="car" name="car" type="text" maxlength="70" required>
      </p>
      <p class="booking-form__field">
        <label class="booking-form__label" for="date">Дата и время отправления</label>
        <input class="booking-form__control" id="date" name="date" type="datetime-local" required>
      </p>
      <p class="booking-form__field">
        <label class="booking-form__label" for="price">Цена за место, ₽</label>
        <input class="booking-form__control" id="price" name="price" type="number" min="1" max="1000000" step="1" required>
      </p>
      <p class="booking-form__field">
        <label class="booking-form__label" for="seats">Количество свободных мест</label>
        <input class="booking-form__control" id="seats" name="seats" type="number" min="1" max="8" step="1" required>
      </p>
      <p class="booking-form__field booking-form__field_inline">
        <input class="booking-form__checkbox" id="luggage" name="luggage" type="checkbox">
        <label for="luggage">Можно взять крупногабаритный багаж</label>
      </p>
    </fieldset>
    <BaseButton type="submit" :disabled="saving">Добавить поездку</BaseButton>
  </form>
  <p v-if="loading || saving" class="request-loader" role="status">Загрузка…</p>
  <p class="content__text" id="form-status" role="status">{{ message || problem }}</p>
  <BaseButton v-if="booked" href="collection.html">Мои поездки</BaseButton>
  <BaseButton variant="secondary" href="catalog.html">Перейти в каталог</BaseButton>
</template>
