<script setup>
import BaseButton from "../components/BaseButton.vue";
import ItemList from "../components/ItemList.vue";
import PageSection from "../components/PageSection.vue";

defineProps({
  items: { type: Array, required: true },
  loading: { type: Boolean, default: false },
  error: { type: String, default: "" }
});
</script>

<template>
  <p class="content__eyebrow">ПОЕЗДКИ С ХОРОШЕЙ КОМПАНИЕЙ</p>
  <h1 class="content__title">Мои поездки</h1>
  <PageSection aria-labelledby="bookings-title">
    <template #header>
      <h2 class="content__heading" id="bookings-title">Забронированные поездки</h2>
    </template>
    <ItemList v-if="items.length" :items="items" />
    <p v-else-if="!loading && !error" class="content__text">Пока нет забронированных поездок.</p>
    <template #footer>
      <BaseButton href="catalog.html" variant="secondary">Открыть каталог</BaseButton>
    </template>
  </PageSection>
</template>
