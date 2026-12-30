<script setup>
import { onMounted } from "vue";
import { storeToRefs } from "pinia";
import AppHeader from "./components/AppHeader.vue";
import AppFooter from "./components/AppFooter.vue";
import { useCatalogStore } from "./stores/catalog.js";
import { persistCollection, useCollectionStore } from "./stores/collection.js";

const catalog = useCatalogStore();
const collection = useCollectionStore();
const { isLoading, error } = storeToRefs(catalog);
const { message } = storeToRefs(collection);

onMounted(async () => {
  collection.restore();
  persistCollection(collection);
  if (await catalog.load()) collection.syncFromCatalog();
});
</script>

<template>
  <div class="page" :class="{ page_trip: $route.name === 'detail' }">
    <a class="page__skip-link" href="#main">Перейти к содержимому</a>
    <AppHeader />
    <main class="page__main content" id="main" tabindex="-1">
      <p v-if="isLoading" class="request-loader" role="status">Загрузка…</p>
      <p v-if="error" class="content__text" role="status">{{ error }}</p>
      <p v-if="message" class="content__text" role="status">{{ message }}</p>
      <RouterView />
    </main>
    <AppFooter />
  </div>
</template>
