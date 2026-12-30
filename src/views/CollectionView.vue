<script setup>
import { storeToRefs } from "pinia";
import BaseButton from "../components/BaseButton.vue";
import ItemList from "../components/ItemList.vue";
import PageSection from "../components/PageSection.vue";
import { formatPrice } from "../data/format.js";
import { useTripsStore } from "../stores/collection.js";
import { useCatalogStore } from "../stores/catalog.js";

const collection = useTripsStore();
const { items, plannedTrips, totalSeats, totalPrice, busy } = storeToRefs(collection);
const { isLoading } = storeToRefs(useCatalogStore());
</script>

<template>
  <h1 class="content__title">Мои поездки</h1>
  <PageSection aria-labelledby="bookings-title">
    <template #header>
      <h2 class="content__heading" id="bookings-title">Запланированные поездки</h2>
    </template>
    <p class="content__text">Поездок: {{ plannedTrips }}. Мест: {{ totalSeats }}. Итого: {{ formatPrice(totalPrice) }}.</p>
    <ItemList
      v-if="!isLoading || items.length"
      :items="items"
      :busy="busy || isLoading"
      @cancel-booking="collection.cancelTrip"
      @change-seats="collection.changeSeats"
    />
    <template #footer>
      <div class="collection-actions">
        <BaseButton to="/catalog" variant="secondary">Открыть каталог</BaseButton>
        <BaseButton v-if="items.length" variant="secondary" :disabled="busy || isLoading" @click="collection.clear()">
          Отменить все бронирования
        </BaseButton>
      </div>
    </template>
  </PageSection>
</template>

<style scoped>
.collection-actions {
  display: flex;
  flex-wrap: wrap;
  gap: .75rem;
}
</style>
