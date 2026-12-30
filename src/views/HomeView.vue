<script setup>
import { computed } from "vue";
import { storeToRefs } from "pinia";
import { useCatalogStore } from "../stores/catalog.js";
import ItemList from "../components/ItemList.vue";
import { useRouter } from "vue-router";
import BaseButton from "../components/BaseButton.vue";
import PageSection from "../components/PageSection.vue";
const router = useRouter();
const { items, isLoading } = storeToRefs(useCatalogStore());
const popular = computed(() => items.value.filter((trip) => trip.seatsAvailable > 0).slice(0, 3));
</script>

<template>
  <p class="content__eyebrow">ПОЕЗДКИ С ХОРОШЕЙ КОМПАНИЕЙ</p>
  <h1 class="content__title">Найдите попутчиков для своей поездки</h1>
  <PageSection class="panel_intro">
    <template #header>
      <h2 class="content__heading">О сервисе</h2>
    </template>
    <p class="content__text">
      «По пути» помогает выбрать междугороднюю поездку, узнать условия водителя и забронировать
      место.
    </p>
    <p class="content__text">Планируйте поездки из Уфы в Казань, Самару и Челябинск.</p>
    <template #footer>
      <BaseButton to="/catalog">Посмотреть доступные поездки</BaseButton>
    </template>
  </PageSection>
  <section class="content__section panel">
    <h2 class="content__heading">Возможности сервиса</h2>
    <ul class="content__list">
      <li class="content__list-item">Просмотр маршрутов и стоимости места.</li>
      <li class="content__list-item">Список запланированных поездок.</li>
      <li class="content__list-item">Выбор количества мест и условий поездки.</li>
    </ul>
  </section>
  <PageSection aria-labelledby="popular-title">
    <template #header>
      <h2 class="content__heading" id="popular-title">Популярные поездки</h2>
    </template>
    <ItemList :items="popular" :busy="isLoading" @book-seat="id => router.push({ name: 'checkout', query: { trip: id } })" />
  </PageSection>
  <aside aria-labelledby="advice-title" class="content__section advice">
    <h2 class="content__heading" id="advice-title">Перед поездкой</h2>
    <p class="content__text">
      Уточните у водителя место встречи, время отправления и условия провоза багажа.
    </p>
  </aside>
</template>
