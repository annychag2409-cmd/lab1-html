<script setup>
import BaseButton from "../components/BaseButton.vue";
import { computed, reactive, ref } from "vue";
import CheckoutForm from "../components/CheckoutForm.vue";
import { createTrip } from "../api.js";

const props = defineProps({
  tripId: { type: String, default: "" },
  trip: { type: Object, default: undefined },
  loading: { type: Boolean, default: false },
  error: { type: String, default: "" },
  busy: { type: Boolean, default: false },
  booked: { type: Boolean, default: false }
});

const saving = ref(false);
const emit = defineEmits(["submit-booking"]);
const defaults = () => ({ from: "", to: "", driver: "", car: "", date: "", seats: 1, price: "", luggage: false });
const draft = reactive(defaults());
const message = ref("");
const problem = computed(() => {
  if (props.error) return props.error;
  if (!props.tripId || props.loading || props.booked) return "";
  if (!props.trip) return "Поездка не найдена. Выберите поездку в каталоге.";
  if (!props.trip.seatsAvailable) return "В этой поездке нет свободных мест.";
  return "";
});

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

const publish = () => {
  const { from, to, driver, car, date, seats, price, luggage } = draft;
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
      date,
      seats,
      price,
      acceptsLuggage: luggage
    });
    Object.assign(draft, defaults());
    message.value = "Поездка добавлена и доступна в каталоге.";
  });
};
</script>

<template>
  <p class="content__eyebrow">ПОЕЗДКИ С ХОРОШЕЙ КОМПАНИЕЙ</p>
  <h1 class="content__title">{{ tripId ? "Бронирование поездки" : "Добавить поездку" }}</h1>
  <CheckoutForm
    v-if="tripId && trip?.seatsAvailable > 0 && !booked"
    :trip="trip"
    :busy="busy || loading"
    @submit-booking="(id, seats) => emit('submit-booking', id, seats)"
  />
  <form class="content__section booking-form" id="trip-form" v-if="!tripId" @submit.prevent="publish">
    <fieldset class="booking-form__fieldset">
      <legend class="booking-form__legend">Данные поездки</legend>
      <p class="booking-form__field">
        <label class="booking-form__label" for="from">Город отправления</label>
        <input class="booking-form__control" id="from" v-model.trim="draft.from" type="text" maxlength="70" required>
      </p>
      <p class="booking-form__field">
        <label class="booking-form__label" for="to">Город прибытия</label>
        <input class="booking-form__control" id="to" v-model.trim="draft.to" type="text" maxlength="70" required>
      </p>
      <p class="booking-form__field">
        <label class="booking-form__label" for="driver">Имя водителя</label>
        <input class="booking-form__control" id="driver" v-model.trim="draft.driver" type="text" maxlength="70" autocomplete="name" required>
      </p>
      <p class="booking-form__field">
        <label class="booking-form__label" for="car">Автомобиль</label>
        <input class="booking-form__control" id="car" v-model.trim="draft.car" type="text" maxlength="70" required>
      </p>
      <p class="booking-form__field">
        <label class="booking-form__label" for="date">Дата и время отправления</label>
        <input class="booking-form__control" id="date" v-model="draft.date" type="datetime-local" required>
      </p>
      <p class="booking-form__field">
        <label class="booking-form__label" for="price">Цена за место, ₽</label>
        <input class="booking-form__control" id="price" v-model.number="draft.price" type="number" min="1" max="1000000" step="1" required>
      </p>
      <p class="booking-form__field">
        <label class="booking-form__label" for="seats">Количество свободных мест</label>
        <input class="booking-form__control" id="seats" v-model.number="draft.seats" type="number" min="1" max="8" step="1" required>
      </p>
      <p class="booking-form__field booking-form__field_inline">
        <input class="booking-form__checkbox" id="luggage" v-model="draft.luggage" type="checkbox">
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
