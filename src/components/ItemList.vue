<script setup>
import TripCard from "./TripCard.vue";

defineProps({
  items: { type: Array, required: true }
});
</script>

<template>
  <div class="route-list">
    <TripCard v-for="item in items" :key="item.id" v-bind="item" />
  </div>
</template>
