<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import BaseButton from "./BaseButton.vue";
import { formatPrice } from "../data/format.js";

const props = defineProps({
  trip: { type: Object, required: true },
  busy: { type: Boolean, default: false },
  closable: { type: Boolean, default: false }
});

const emit = defineEmits(["submit-booking", "close"]);
const heading = ref(null);
onMounted(() => {
  if (props.closable) heading.value?.focus();
});
const form = reactive({ seats: 1, touched: false });
const seatError = computed(() => {
  if (!Number.isInteger(form.seats) || form.seats < 1) return "Введите целое число от 1.";
  if (form.seats > props.trip.seatsAvailable) return "Свободных мест меньше, чем запрошено.";
  return "";
});
const total = computed(() => seatError.value ? null : form.seats * props.trip.pricePerSeat);

const submit = () => {
  form.touched = true;
  if (!seatError.value && !props.busy) emit("submit-booking", props.trip.id, form.seats);
};
</script>

<template>
  <form class="content__section booking-form" novalidate @submit.prevent="submit">
    <h2 ref="heading" class="content__heading" tabindex="-1">{{ trip.fromCity }} — {{ trip.toCity }}</h2>
    <p class="content__text">Свободных мест: {{ trip.seatsAvailable }}. Цена за место: {{ formatPrice(trip.pricePerSeat) }}.</p>
    <p class="booking-form__field">
      <label class="booking-form__label" for="passenger-count">Количество пассажиров</label>
      <input
        id="passenger-count"
        v-model.number="form.seats"
        class="booking-form__control"
        type="number"
        min="1"
        step="1"
        :max="trip.seatsAvailable"
        :aria-invalid="form.touched && Boolean(seatError)"
        :aria-describedby="form.touched && seatError ? 'seat-error' : undefined"
        required
        @blur="form.touched = true"
      >
    </p>
    <p v-if="form.touched && seatError" class="content__text" id="seat-error" role="alert">{{ seatError }}</p>
    <p v-if="total !== null" class="content__text"><strong>Итого: {{ formatPrice(total) }}</strong></p>
    <div class="booking-actions">
      <BaseButton type="submit" :disabled="busy">Подтвердить бронь</BaseButton>
      <BaseButton v-if="closable" variant="secondary" :disabled="busy" @click="emit('close')">Закрыть форму</BaseButton>
    </div>
  </form>
</template>

<style scoped lang="scss">
.booking-actions {
  display: flex;
  gap: .75rem;
  flex-wrap: wrap;
}
</style>
