<script setup>
import { computed, reactive } from "vue";
import BaseButton from "../components/BaseButton.vue";
import CheckoutForm from "../components/CheckoutForm.vue";
import FilterBar from "../components/FilterBar.vue";
import ItemList from "../components/ItemList.vue";
import PageSection from "../components/PageSection.vue";

const props = defineProps({
  items: { type: Array, required: true },
  selectedTrip: { type: Object, default: undefined },
  busy: { type: Boolean, default: false }
});
const emit = defineEmits(["book-seat", "submit-booking", "close-booking"]);

const defaultFilters = () => ({
  query: "", minSeats: 0, availability: "all", sort: "original", luggage: false
});
const filters = reactive(defaultFilters());
const resetFilters = () => Object.assign(filters, defaultFilters());

const normalize = (value) => value.toLocaleLowerCase("ru-RU");
const filteredAndSortedItems = computed(() => {
  const words = normalize(filters.query).split(/[\s—–]+/).filter(Boolean);
  const minSeats = Math.max(0, Number(filters.minSeats) || 0);
  const matching = props.items.filter((trip) => {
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
  <PageSection v-if="selectedTrip" aria-label="Бронирование поездки">
    <CheckoutForm
      :key="selectedTrip.id"
      :trip="selectedTrip"
      :busy="busy"
      closable
      @submit-booking="(id, seats) => emit('submit-booking', id, seats)"
      @close="emit('close-booking')"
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
      :busy="busy"
      filtered
      @book-seat="emit('book-seat', $event)"
      @reset="resetFilters"
    />
  </PageSection>
</template>

<style scoped lang="scss">
.filter-reset {
  margin-bottom: 1rem;
}
</style>
