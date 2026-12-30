<script setup>
import { computed, reactive, ref } from "vue";
import { storeToRefs } from "pinia";
import { useCatalogStore } from "../stores/catalog.js";
import { useTripsStore } from "../stores/collection.js";
import { formatPrice } from "../data/format.js";
import BaseButton from "../components/BaseButton.vue";
import CheckoutForm from "../components/CheckoutForm.vue";
import FilterBar from "../components/FilterBar.vue";
import ItemList from "../components/ItemList.vue";
import PageSection from "../components/PageSection.vue";

const catalog = useCatalogStore();
const collection = useTripsStore();
const { items, isLoading } = storeToRefs(catalog);
const { items: ownItems, totalSeats, totalPrice, busy } = storeToRefs(collection);
const bookingTripId = ref("");
const collectionOpen = ref(false);
const selectedTrip = computed(() => catalog.getById(bookingTripId.value));
const openBooking = (id) => {
  bookingTripId.value = id;
  collection.message = "";
};
const submitBooking = async (id, seats) => {
  if (await collection.bookSeats(id, seats)) bookingTripId.value = "";
};

const defaultFilters = () => ({
  query: "", minSeats: 0, availability: "all", sort: "original", luggage: false
});
const filters = reactive(defaultFilters());
const resetFilters = () => Object.assign(filters, defaultFilters());

const normalize = (value) => value.toLocaleLowerCase("ru-RU");
const filteredAndSortedItems = computed(() => {
  const words = normalize(filters.query).split(/[\s—–]+/).filter(Boolean);
  const minSeats = Math.max(0, Number(filters.minSeats) || 0);
  const matching = items.value.filter((trip) => {
    const route = normalize(`${trip.fromCity} ${trip.toCity}`);
    const matchesAvailability =
      filters.availability === "all" || (filters.availability === "available"
        ? trip.seatsAvailable > 0
        : trip.seatsAvailable === 0);
    return words.every((word) => route.includes(word)) &&
      trip.seatsAvailable >= minSeats && matchesAvailability &&
      (!filters.luggage || trip.acceptsLuggage);
  });
  if (filters.sort === "original") return matching;
  const direction = filters.sort === "asc" ? 1 : -1;
  return matching.sort((a, b) => direction * (a.pricePerSeat - b.pricePerSeat));
});
</script>

<template>
  <p class="content__eyebrow">ПОЕЗДКИ С ХОРОШЕЙ КОМПАНИЕЙ</p>
  <h1 class="content__title">Каталог поездок</h1>
  <BaseButton variant="secondary" class="filter-reset" :aria-expanded="collectionOpen"
    aria-controls="quick-collection" @click="collectionOpen = !collectionOpen">
    {{ collectionOpen ? "Скрыть мои поездки" : "Показать мои поездки" }}
  </BaseButton>
  <PageSection v-show="collectionOpen" id="quick-collection" aria-label="Мои поездки">
    <template #header>
      <h2 class="content__heading">Мои поездки</h2>
    </template>
    <p class="content__text">Поездок: {{ ownItems.length }}. Мест: {{ totalSeats }}. Итого: {{ formatPrice(totalPrice) }}.</p>
    <ItemList :items="ownItems" :busy="busy || isLoading" @cancel-booking="collection.cancelTrip" @change-seats="collection.changeSeats" />
  </PageSection>
  <PageSection v-if="selectedTrip" aria-label="Бронирование поездки">
    <CheckoutForm
      :key="selectedTrip.id"
      :trip="selectedTrip"
      :busy="busy || isLoading"
      closable
      @submit-booking="submitBooking"
      @close="bookingTripId = ''"
    />
  </PageSection>
  <PageSection aria-labelledby="routes-title">
    <template #header>
      <h2 class="content__heading" id="routes-title">Доступные маршруты</h2>
    </template>
    <FilterBar
      v-model:query="filters.query"
      v-model:min-seats="filters.minSeats"
      v-model:availability="filters.availability"
      v-model:sort="filters.sort"
      v-model:luggage="filters.luggage"
    />
    <BaseButton v-if="filteredAndSortedItems.length" variant="secondary" class="filter-reset" @click="resetFilters">Сбросить фильтры</BaseButton>
    <ItemList
      :items="filteredAndSortedItems"
      :busy="busy || isLoading"
      filtered
      @book-seat="openBooking"
      @reset="resetFilters"
    />
  </PageSection>
</template>

<style scoped lang="scss">
.filter-reset {
  margin-bottom: 1rem;
}
</style>
