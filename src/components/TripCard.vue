<script setup>
import { ref, watch } from "vue";
import BaseButton from "./BaseButton.vue";
import { formatDate, formatPrice } from "../data/format.js";

const props = defineProps({
  id: { type: String, required: true },
  fromCity: { type: String, required: true },
  toCity: { type: String, required: true },
  driverName: { type: String, required: true },
  departureDate: { type: String, required: true },
  seatsAvailable: { type: Number, required: true },
  pricePerSeat: { type: Number, required: true },
  car: { type: String, default: "" },
  acceptsLuggage: { type: Boolean, default: false },
  imageUrl: { type: String, default: "" },
  waypoints: { type: Array, default: () => [] },
  bookedSeats: { type: Number, default: 0 },
  busy: { type: Boolean, default: false }
});

const emit = defineEmits(["book-seat", "cancel-booking", "change-seats"]);
const desiredSeats = ref(props.bookedSeats);
watch(() => props.bookedSeats, (seats) => { desiredSeats.value = seats; });
</script>

<template>
  <article
    :id="`${bookedSeats ? 'booked-trip' : 'trip'}-${id}`"
    :data-id="id"
    class="trip-card"
    :class="{ 'trip-card_last-seat': seatsAvailable === 1 }"
  >
    <h3 class="trip-card__route">
      <span class="trip-card__city">{{ fromCity }}</span>
      <span class="trip-card__line" aria-hidden="true"></span>
      <span class="trip-card__separator"> — </span>
      <span class="trip-card__city">{{ toCity }}</span>
    </h3>
    <img
      v-if="imageUrl && !bookedSeats"
      :src="imageUrl"
      :alt="`Схема маршрута ${fromCity} — ${toCity}`"
      class="trip-card__image"
      width="2614"
      height="1266"
    />
    <p class="content__text">
      Отправление: <time :datetime="departureDate">{{ formatDate(departureDate) }}</time>
    </p>
    <p class="content__text">Водитель: {{ driverName }}. Автомобиль: {{ car }}.</p>
    <p class="content__text">
      Стоимость места: <strong class="content__price">{{ formatPrice(pricePerSeat) }}</strong>
    </p>
    <p v-if="acceptsLuggage" class="content__text">Можно взять крупногабаритный багаж.</p>
    <template v-if="bookedSeats">
      <p class="content__text">Забронировано мест: {{ bookedSeats }}.</p>
      <p class="content__text">Итого: {{ formatPrice(pricePerSeat * bookedSeats) }}.</p>
      <form class="trip-card__actions" @submit.prevent="emit('change-seats', id, desiredSeats)">
        <label class="seat-field">
          Количество мест
          <input v-model.number="desiredSeats" class="booking-form__control" type="number" min="1" :max="seatsAvailable + bookedSeats" required>
        </label>
        <BaseButton type="submit" variant="secondary" :disabled="busy || desiredSeats === bookedSeats">Изменить</BaseButton>
      </form>
      <div class="trip-card__actions">
        <BaseButton variant="secondary" :disabled="busy" @click="emit('cancel-booking', id)">
          Отменить бронирование
        </BaseButton>
      </div>
    </template>
    <template v-else>
      <p class="content__text" :class="{ 'trip-card__seats_last': seatsAvailable === 1 }">
        {{ seatsAvailable === 1 ? 'Осталось одно место' : `Свободных мест: ${seatsAvailable}` }}
      </p>
      <div class="trip-card__actions">
        <BaseButton :disabled="busy || seatsAvailable === 0" @click="emit('book-seat', id)">
          {{ seatsAvailable === 0 ? 'Нет свободных мест' : 'Забронировать место' }}
        </BaseButton>
        <BaseButton :to="{ name: 'detail', params: { id } }" variant="secondary">
          Подробнее о поездке
        </BaseButton>
      </div>
    </template>
  </article>
</template>

<style scoped lang="scss">
@use "../assets/scss/variables" as v;

.trip-card {
  scroll-margin-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: .625rem;
  padding: 28px;
  background-color: v.$color-background;
  > .content__text {
    margin: 0;
  }
  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: .75rem;
  }
  &__route {
    display: flex;
    align-items: center;
    gap: .5rem;
    margin: 0 0 .375rem;
    font-size: clamp(1rem, 3vw, 1.375rem);
  }
  &__city {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  &__line {
    display: flex;
    flex: 1 0 1rem;
    align-items: center;
    justify-content: space-between;
    max-width: 9rem;
    height: .5rem;
    color: v.$color-accent;
    background: linear-gradient(currentColor, currentColor) center / 100% 2px no-repeat;
    &::before,
    &::after {
      content: "";
      width: .5rem;
      height: .5rem;
      border: 2px solid currentColor;
      border-radius: 50%;
      background: v.$color-background;
    }
  }
  &__separator {
    position: absolute;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
    overflow: hidden;
    white-space: nowrap;
  }
  border: 1px solid v.$color-border;
  border-radius: 16px;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
  &:hover {
    border-color: #91a98e;
    box-shadow: v.$shadow;
    transform: translateY(-3px);
  }
}
.trip-card_last-seat {
  border-color: v.$color-accent;
  background: v.$color-soft;
}

.trip-card__seats_last {
  color: v.$color-accent;
  font-weight: 700;
}

.trip-card__image {
  display: block;
  width: min(100%, 30rem);
  height: auto;
  border-radius: .75rem;
}

@media (max-width: 640px) {
  .trip-card { padding: 22px 18px; }
}
.seat-field {
  display: grid;
  gap: .25rem;
  max-width: 10rem;
}
</style>
