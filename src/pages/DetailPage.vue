<script setup>
import BaseButton from "../components/BaseButton.vue";
import { ref } from "vue";
import routeImage from "../assets/ufa-kazan.png";

defineProps({
  seats: { type: Number, default: undefined }
});

const contact = ref(null);
const openedFromLink = location.hash === "#driver-contact";

const focusContact = () => {
  contact.value.open = true;
  contact.value.scrollIntoView({ block: "center" });
};
</script>

<template>
  <p class="content__eyebrow">ПОЕЗДКИ С ХОРОШЕЙ КОМПАНИЕЙ</p>
  <h1 class="content__title">Поездка Уфа — Казань</h1>
  <article class="content__section trip">
    <h2 class="content__heading">Маршрут и условия</h2>
    <section aria-labelledby="driver-title" class="trip__section driver">
      <div class="driver__avatar">
        <svg
          aria-label="Аватар водителя Алексея"
          class="driver__portrait"
          role="img"
          viewBox="0 0 80 80"
        >
          <rect fill="#dce9d8" height="80" rx="40" width="80"></rect>
          <circle cx="40" cy="30" fill="#52765b" r="14"></circle>
          <path d="M14 80v-9a26 26 0 0 1 52 0v9" fill="#52765b"></path>
        </svg>
        <span aria-label="Водитель онлайн" class="driver__status" role="img"></span>
      </div>
      <h2 class="driver__name" id="driver-title">Алексей</h2>
      <p class="driver__description">Водитель · сейчас онлайн</p>
      <details class="driver__contact" id="driver-contact" ref="contact" :open="openedFromLink">
        <summary class="driver__contact-toggle">Как связаться с водителем</summary>
        <p class="driver__description">
          Проверьте наличие свободных мест и забронируйте поездку в каталоге.
        </p>
        <BaseButton href="checkout.html?trip=1">К бронированию</BaseButton>
      </details>
    </section>
    <p class="content__text">
      Отправление из Уфы:
      <time class="content__time" datetime="2026-11-20T08:00">20 ноября 2026 в 08:00</time>
      .
    </p>
    <p class="content__text">
      Встреча у центрального входа на Южный автовокзал Уфы. Прибытие в Казань — к автовокзалу
      «Центральный». Предусмотрена одна остановка для отдыха.
    </p>
    <figure class="trip__figure route-map">
      <img
        alt="Схема маршрута из Уфы в Казань"
        class="route-map__image"
        height="300"
        :src="routeImage"
        width="560"
      />
      <figcaption class="route-map__caption">Схема маршрута Уфа — Казань.</figcaption>
    </figure>
    <section class="trip__section panel">
      <h3 class="content__subheading">Характеристики поездки</h3>
      <dl class="trip__specs specs">
        <dt class="specs__term">Водитель</dt>
        <dd class="specs__value">Алексей</dd>
        <dt class="specs__term">Автомобиль</dt>
        <dd class="specs__value">Lada Vesta, серый цвет</dd>
        <dt class="specs__term">Продолжительность</dt>
        <dd class="specs__value">Около 7 часов</dd>
        <dt class="specs__term">Стоимость места</dt>
        <dd class="specs__value">1 500 ₽</dd>
        <dt class="specs__term">Свободные места</dt>
        <dd class="specs__value">{{ seats ?? "—" }}</dd>
      </dl>
    </section>
    <section class="trip__section panel">
      <h3 class="content__subheading">Правила в салоне</h3>
      <ul class="content__list">
        <li class="content__list-item">Курение в автомобиле запрещено.</li>
        <li class="content__list-item">Крупногабаритный багаж согласовывается заранее.</li>
        <li class="content__list-item">Музыка выбирается с учетом пожеланий пассажиров.</li>
      </ul>
    </section>
    <p class="content__text">
      <BaseButton href="checkout.html?trip=1">
        Перейти к бронированию этой поездки
      </BaseButton>
    </p>
  </article>
  <div class="page__contact-bar contact-bar">
    <BaseButton href="#driver-contact" class="contact-bar__button" @click="focusContact">
      Связаться с водителем
    </BaseButton>
  </div>
</template>
