<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import AppHeader from "./components/AppHeader.vue";
import BaseButton from "./components/BaseButton.vue";
import ItemList from "./components/ItemList.vue";
import PageSection from "./components/PageSection.vue";
import AppFooter from "./components/AppFooter.vue";
import HomePage from "./pages/HomePage.vue";
import CatalogPage from "./pages/CatalogPage.vue";
import DetailPage from "./pages/DetailPage.vue";
import CollectionPage from "./pages/CollectionPage.vue";
import CheckoutPage from "./pages/CheckoutPage.vue";
import initialTrips from "./data/trips.json";
import routeImage from "./assets/ufa-kazan.png";
import { cancelBooking, createBooking, getBookings, getTrips } from "./api.js";
import { formatPrice } from "./data/format.js";
import { getPassengerId, readPassengerId } from "./data/passenger.js";

const page = location.pathname.split("/").pop()?.replace(/\.html$/, "") || "index";
const tripId = new URLSearchParams(location.search).get("trip") || "";
const trips = ref(initialTrips);
const bookings = ref([]);
const loading = ref(false);
const error = ref("");
const message = ref("");
const busy = ref(false);
const passengerId = ref("");
const bookingTripId = ref("");
const collectionOpen = ref(false);
const checkoutBooked = ref(false);
const storageKey = "po-puti.lab8.bookings";
let retryBooking;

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

const ownBookings = computed(() =>
  bookings.value.filter((booking) => booking.passengerId === passengerId.value)
);
const ownItems = computed(() => items.value
  .map((item) => ({ ...item, bookedSeats: seatTotal(ownBookings.value, item.id) }))
  .filter((item) => item.bookedSeats > 0)
);
const totalSeats = computed(() => ownItems.value.reduce((sum, trip) => sum + trip.bookedSeats, 0));
const totalPrice = computed(() => ownItems.value.reduce((sum, trip) => sum + trip.bookedSeats * trip.pricePerSeat, 0));

watch(ownBookings, (booked) => {
  if (!passengerId.value) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(booked));
  } catch {
    message.value = "Не удалось сохранить копию бронирований в браузере.";
  }
});

const restoreCollection = () => {
  try {
    passengerId.value = readPassengerId() || "";
    if (!passengerId.value) return;
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(saved)) {
      bookings.value = saved.filter((booking) =>
        booking?.passengerId === passengerId.value &&
        typeof booking.id === "string" && typeof booking.tripId === "string" &&
        Number.isInteger(booking.seats) && booking.seats > 0
      );
    }
  } catch {
    message.value = "Не удалось прочитать сохранённые в браузере бронирования.";
  }
};

const updateBookings = async (action) => {
  if (busy.value) return;
  busy.value = true;
  message.value = "";
  try {
    await action();
    error.value = "";
  } catch (failure) {
    message.value = failure instanceof TypeError ? "Сервер недоступен. Повторите попытку." : failure.message;
  } finally {
    busy.value = false;
  }
};

const openBooking = (id) => {
  bookingTripId.value = id;
  message.value = "";
};

const bookTrip = (id, seats) => updateBookings(async () => {
  passengerId.value ||= getPassengerId();
  if (retryBooking?.tripId !== id || retryBooking.seats !== seats) {
    retryBooking = { id: crypto.randomUUID(), tripId: id, passengerId: passengerId.value, seats };
  }
  const saved = await createBooking(retryBooking);
  bookings.value = [...bookings.value.filter((item) => item.id !== saved.id), saved];
  retryBooking = undefined;
  bookingTripId.value = "";
  checkoutBooked.value = page === "checkout";
  message.value = "Бронирование подтверждено.";
});

const cancelTrip = (id) => updateBookings(async () => {
  await cancelBooking(id, passengerId.value);
  bookings.value = bookings.value.filter((booking) =>
    booking.tripId !== id || booking.passengerId !== passengerId.value
  );
  message.value = "Бронирование отменено. Места снова доступны.";
});

const selectedTrip = computed(() => items.value.find((item) => item.id === tripId));
const bookingTrip = computed(() => items.value.find((item) => item.id === bookingTripId.value));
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


const refreshOnReturn = (event) => {
  if (event.persisted) refresh();
};

onMounted(() => {
  restoreCollection();
  refresh();
  window.addEventListener("pageshow", refreshOnReturn);
});
onUnmounted(() => window.removeEventListener("pageshow", refreshOnReturn));
</script>

<template>
  <div class="page" :class="{ page_trip: page === 'detail' }">
    <a class="page__skip-link" href="#main">Перейти к содержимому</a>
    <AppHeader :current="page === 'checkout' && tripId ? '' : page" :planned-trips="ownItems.length" />
    <main class="page__main content" id="main" tabindex="-1">
      <p v-if="page !== 'checkout' && loading" class="request-loader" role="status">Загрузка…</p>
      <p v-if="page !== 'checkout' && error" class="content__text" role="status">{{ error }}</p>
      <p v-if="message" class="content__text" role="status">{{ message }}</p>
      <template v-if="page === 'catalog'">
        <p class="content__eyebrow">ПОЕЗДКИ С ХОРОШЕЙ КОМПАНИЕЙ</p>
        <h1 class="content__title">Каталог поездок</h1>
        <BaseButton
          variant="secondary"
          class="collection-toggle"
          :aria-expanded="collectionOpen"
          aria-controls="quick-collection"
          @click="collectionOpen = !collectionOpen"
        >{{ collectionOpen ? 'Скрыть мои поездки' : 'Показать мои поездки' }}</BaseButton>
        <PageSection id="quick-collection" v-show="collectionOpen" aria-label="Мои поездки">
          <template #header>
            <h2 class="content__heading">Мои поездки</h2>
          </template>
          <p class="content__text">Поездок: {{ ownItems.length }}. Мест: {{ totalSeats }}. Итого: {{ formatPrice(totalPrice) }}.</p>
          <ItemList :items="ownItems" :busy="busy" @cancel-booking="cancelTrip" />
        </PageSection>
        <CatalogPage
          :items="items"
          :selected-trip="bookingTrip"
          :busy="busy || loading"
          @book-seat="openBooking"
          @submit-booking="bookTrip"
          @close-booking="bookingTripId = ''"
        />
      </template>
      <DetailPage v-else-if="page === 'detail'" :seats="detailTrip?.seatsAvailable" />
      <CollectionPage
        v-else-if="page === 'collection'"
        :items="ownItems"
        :total-seats="totalSeats"
        :total-price="totalPrice"
        :loading="loading"
        :busy="busy"
        @cancel-booking="cancelTrip"
      />
      <CheckoutPage
        v-else-if="page === 'checkout'"
        :trip-id="tripId"
        :trip="selectedTrip"
        :loading="loading"
        :error="error"
        :busy="busy"
        :booked="checkoutBooked"
        @submit-booking="bookTrip"
      />
      <HomePage v-else />
    </main>
    <AppFooter />
  </div>
</template>


<style scoped lang="scss">
.collection-toggle {
  margin-bottom: 1rem;
}
</style>
