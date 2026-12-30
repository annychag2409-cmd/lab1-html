<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import AppHeader from "./components/AppHeader.vue";
import AppFooter from "./components/AppFooter.vue";
import HomePage from "./pages/HomePage.vue";
import CatalogPage from "./pages/CatalogPage.vue";
import DetailPage from "./pages/DetailPage.vue";
import CollectionPage from "./pages/CollectionPage.vue";
import CheckoutPage from "./pages/CheckoutPage.vue";
import initialTrips from "./data/trips.json";
import routeImage from "./assets/ufa-kazan.png";
import { getBookings, getTrips } from "./api.js";
import { readPassengerId } from "./data/passenger.js";

const page = location.pathname.split("/").pop()?.replace(/\.html$/, "") || "index";
const tripId = new URLSearchParams(location.search).get("trip") || "";
const trips = ref(initialTrips);
const bookings = ref([]);
const loading = ref(false);
const error = ref("");

const seatTotal = (list, id) => list
  .filter((booking) => booking.tripId === id)
  .reduce((sum, booking) => sum + booking.seats, 0);

const items = computed(() => trips.value.map((trip) => ({
  id: trip.id,
  fromCity: trip.route.from,
  toCity: trip.route.to,
  driverName: trip.driver,
  departureDate: trip.date,
  seatsAvailable: Math.max(0, trip.seats - seatTotal(bookings.value, trip.id)),
  pricePerSeat: trip.price,
  car: trip.car,
  acceptsLuggage: trip.acceptsLuggage,
  detailsUrl: trip.detailsUrl,
  imageUrl: trip.detailsUrl ? routeImage : undefined
})));

const ownItems = computed(() => {
  const ownBookings = bookings.value.filter((booking) => booking.passengerId === readPassengerId());
  return items.value
    .map((item) => ({ ...item, bookedSeats: seatTotal(ownBookings, item.id) }))
    .filter((item) => item.bookedSeats > 0);
});

const selectedTrip = computed(() => items.value.find((item) => item.id === tripId));
const detailTrip = computed(() => items.value.find((item) => item.id === "1"));

const refresh = async () => {
  loading.value = true;
  error.value = "";
  try {
    const [remoteTrips, remoteBookings] = await Promise.all([getTrips(), getBookings()]);
    trips.value = remoteTrips;
    bookings.value = remoteBookings;
  } catch {
    error.value = "Сервер поездок недоступен.";
  } finally {
    loading.value = false;
  }
};

const needsApi = ["catalog", "detail", "collection"].includes(page) || (page === "checkout" && tripId);
const refreshOnReturn = (event) => {
  if (event.persisted) refresh();
};

onMounted(() => {
  if (!needsApi) return;
  refresh();
  window.addEventListener("pageshow", refreshOnReturn);
});
onUnmounted(() => window.removeEventListener("pageshow", refreshOnReturn));
</script>

<template>
  <div class="page" :class="{ page_trip: page === 'detail' }">
    <a class="page__skip-link" href="#main">Перейти к содержимому</a>
    <AppHeader :current="page === 'checkout' && tripId ? '' : page" />
    <main class="page__main content" id="main" tabindex="-1">
      <p v-if="page !== 'checkout' && loading" class="request-loader" role="status">Загрузка…</p>
      <p v-if="page !== 'checkout' && error" class="content__text" role="status">{{ error }}</p>
      <CatalogPage v-if="page === 'catalog'" :items="items" />
      <DetailPage v-else-if="page === 'detail'" :seats="detailTrip?.seatsAvailable" />
      <CollectionPage v-else-if="page === 'collection'" :items="ownItems" :loading="loading" :error="error" />
      <CheckoutPage
        v-else-if="page === 'checkout'"
        :trip-id="tripId"
        :trip="selectedTrip"
        :loading="loading"
        :error="error"
      />
      <HomePage v-else />
    </main>
    <AppFooter />
  </div>
</template>
