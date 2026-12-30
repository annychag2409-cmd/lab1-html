<script setup>
import BaseButton from "../components/BaseButton.vue";
import PageSection from "../components/PageSection.vue";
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
      <BaseButton href="catalog.html">Посмотреть доступные поездки</BaseButton>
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
  <aside aria-labelledby="advice-title" class="content__section advice">
    <h2 class="content__heading" id="advice-title">Перед поездкой</h2>
    <p class="content__text">
      Уточните у водителя место встречи, время отправления и условия провоза багажа.
    </p>
  </aside>
</template>
