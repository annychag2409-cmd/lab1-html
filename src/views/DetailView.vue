<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { storeToRefs } from "pinia";
import BaseButton from "../components/BaseButton.vue";
import PageSection from "../components/PageSection.vue";
import { formatDate, formatPrice } from "../data/format.js";
import { useCatalogStore } from "../stores/catalog.js";

const route = useRoute();
const catalog = useCatalogStore();
const { isLoading } = storeToRefs(catalog);
const trip = computed(() => catalog.getById(route.params.id));
const contact = ref(null);
const contactOpen = ref(false);
watch(() => route.params.id, () => { contactOpen.value = false; });
const showContact = () => {
  contactOpen.value = true;
  contact.value?.scrollIntoView({ block: "center" });
};
</script>

<template>
  <template v-if="trip">
    <p class="content__eyebrow">ПОЕЗДКИ С ХОРОШЕЙ КОМПАНИЕЙ</p>
    <h1 class="content__title">Поездка {{ trip.fromCity }} — {{ trip.toCity }}</h1>
    <PageSection>
      <template #header>
        <h2 class="content__heading">Маршрут и условия</h2>
      </template>
      <p class="content__text">Отправление: <time :datetime="trip.departureDate">{{ formatDate(trip.departureDate) }}</time></p>
      <figure v-if="trip.imageUrl" class="trip__figure route-map">
        <img :src="trip.imageUrl" :alt="`Схема маршрута ${trip.fromCity} — ${trip.toCity}`" class="route-map__image" width="2614" height="1266">
        <figcaption class="route-map__caption">Схема маршрута {{ trip.fromCity }} — {{ trip.toCity }}</figcaption>
      </figure>
      <h3 class="content__subheading">Точки маршрута</h3>
      <ol class="content__list">
        <li v-for="(point, index) in trip.waypoints" :key="index" class="content__list-item">{{ point }}</li>
      </ol>
      <p v-if="trip.waypoints.length === 2" class="content__text">Промежуточные остановки согласуются с водителем.</p>
    </PageSection>
    <section class="content__section driver" aria-labelledby="driver-title">
      <div class="driver__avatar">
        <svg class="driver__portrait" role="img" :aria-label="`Аватар водителя ${trip.driverName}`" viewBox="0 0 80 80">
          <rect fill="#dce9d8" height="80" rx="40" width="80"></rect>
          <circle cx="40" cy="30" fill="#52765b" r="14"></circle>
          <path d="M14 80v-9a26 26 0 0 1 52 0v9" fill="#52765b"></path>
        </svg>
      </div>
      <h2 class="driver__name" id="driver-title">{{ trip.driverName }}</h2>
      <p class="driver__description">Водитель</p>
      <dl class="specs">
        <dt class="specs__term">Автомобиль</dt>
        <dd class="specs__value">{{ trip.car }}</dd>
        <dt class="specs__term">Стоимость места</dt>
        <dd class="specs__value">{{ formatPrice(trip.pricePerSeat) }}</dd>
        <dt class="specs__term">Свободные места</dt>
        <dd class="specs__value" id="detail-seats">{{ trip.seatsAvailable }}</dd>
        <dt class="specs__term">Крупногабаритный багаж</dt>
        <dd class="specs__value">{{ trip.acceptsLuggage ? "По согласованию с водителем" : "Требуется уточнить условия" }}</dd>
      </dl>
      <details class="driver__contact" id="driver-contact" ref="contact" :open="contactOpen">
        <summary class="driver__contact-toggle">Как связаться с водителем</summary>
        <p class="driver__description">Проверьте наличие свободных мест и забронируйте поездку.</p>
      </details>
      <p class="content__text">
        <BaseButton :to="{ name: 'checkout', query: { trip: trip.id } }" :disabled="isLoading || !trip.seatsAvailable">
          {{ trip.seatsAvailable ? "Забронировать место" : "Нет свободных мест" }}
        </BaseButton>
      </p>
    </section>
    <div class="page__contact-bar contact-bar">
      <BaseButton class="contact-bar__button" @click="showContact">Связаться с водителем</BaseButton>
    </div>
  </template>
  <template v-else-if="!isLoading">
    <h1 class="content__title">Поездка не найдена</h1>
    <BaseButton to="/catalog">Вернуться в каталог</BaseButton>
  </template>
</template>
