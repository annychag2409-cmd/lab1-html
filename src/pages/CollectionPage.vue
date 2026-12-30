<script setup>
import BaseButton from "../components/BaseButton.vue";
import ItemList from "../components/ItemList.vue";
import PageSection from "../components/PageSection.vue";
import { formatPrice } from "../data/format.js";

defineProps({
  items: { type: Array, required: true },
  totalSeats: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
  busy: { type: Boolean, default: false },
  loading: { type: Boolean, default: false }
});
const emit = defineEmits(["cancel-booking"]);
</script>

<template>
  <h1 class="content__title">Мои поездки</h1>
  <PageSection aria-labelledby="bookings-title">
    <template #header>
      <h2 class="content__heading" id="bookings-title">Запланированные поездки</h2>
    </template>
    <p class="content__text">Поездок: {{ items.length }}. Мест: {{ totalSeats }}. Итого: {{ formatPrice(totalPrice) }}.</p>
    <ItemList
      v-if="!loading || items.length"
      :items="items"
      :busy="busy"
      @cancel-booking="emit('cancel-booking', $event)"
    />
    <template #footer>
      <BaseButton href="catalog.html" variant="secondary">Открыть каталог</BaseButton>
    </template>
  </PageSection>
</template>
