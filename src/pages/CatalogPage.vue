<script setup>
import { computed, ref } from "vue";
import ItemList from "../components/ItemList.vue";
import PageSection from "../components/PageSection.vue";

const props = defineProps({
  items: { type: Array, required: true }
});

const query = ref("");
const normalize = (value) => value.trim().toLocaleLowerCase("ru-RU");
const visibleItems = computed(() => {
  const parts = normalize(query.value).split(/\s+/);
  return props.items.filter((item) =>
    parts.every((part) => normalize(`${item.fromCity} — ${item.toCity}`).includes(part))
  );
});
</script>

<template>
  <p class="content__eyebrow">ПОЕЗДКИ С ХОРОШЕЙ КОМПАНИЕЙ</p>
  <h1 class="content__title">Каталог поездок</h1>
  <PageSection aria-labelledby="routes-title">
    <template #header>
      <h2 class="content__heading" id="routes-title">Доступные маршруты</h2>
    </template>
    <p class="booking-form__field">
      <label class="booking-form__label" for="route-search">Поиск по маршруту</label>
      <input v-model="query" class="booking-form__control" type="search" id="route-search" maxlength="160" />
    </p>
    <ItemList v-if="visibleItems.length" :items="visibleItems" />
    <p v-else class="content__text" role="status">По этому маршруту поездок нет.</p>
  </PageSection>
</template>
