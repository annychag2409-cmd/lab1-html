<script setup>
import BaseButton from "./BaseButton.vue";
import TripCard from "./TripCard.vue";

defineProps({
  items: { type: Array, required: true },
  busy: { type: Boolean, default: false },
  filtered: { type: Boolean, default: false }
});

const emit = defineEmits(["book-seat", "cancel-booking", "change-seats", "reset"]);
</script>

<template>
  <div v-if="items.length" class="route-list">
    <TripCard
      v-for="item in items"
      :key="item.id"
      v-bind="item"
      :busy="busy"
      @book-seat="emit('book-seat', $event)"
      @cancel-booking="emit('cancel-booking', $event)"
      @change-seats="(id, seats) => emit('change-seats', id, seats)"
    />
  </div>
  <div v-else-if="filtered">
    <p class="content__text" role="status">По вашему запросу ничего не найдено.</p>
    <BaseButton variant="secondary" @click="emit('reset')">Сбросить фильтры</BaseButton>
  </div>
  <p v-else class="content__text">Пока нет забронированных поездок.</p>
</template>
