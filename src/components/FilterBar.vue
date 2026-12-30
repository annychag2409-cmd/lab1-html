<script setup>
const query = defineModel("query", { type: String, required: true });
const minSeats = defineModel("minSeats", { type: [Number, String], required: true });
const availability = defineModel("availability", { type: String, required: true });
const sort = defineModel("sort", { type: String, required: true });
const luggage = defineModel("luggage", { type: Boolean, required: true });
</script>

<template>
  <div class="filters">
    <label class="filters__field">
      Маршрут
      <input v-model.trim="query" class="booking-form__control" type="search" placeholder="Город отправления или прибытия">
    </label>
    <label class="filters__field">
      Минимум свободных мест
      <input v-model.number="minSeats" class="booking-form__control" type="number" min="0" step="1">
    </label>
    <label class="filters__field">
      Наличие мест
      <select v-model="availability" class="booking-form__control">
        <option value="all">Все поездки</option>
        <option value="available">Есть свободные места</option>
        <option value="sold-out">Нет свободных мест</option>
      </select>
    </label>
    <label class="filters__field">
      Сортировка
      <select v-model="sort" class="booking-form__control">
        <option value="original">По умолчанию</option>
        <option value="asc">Сначала дешевле</option>
        <option value="desc">Сначала дороже</option>
      </select>
    </label>
    <label class="filters__check">
      <input v-model="luggage" class="booking-form__checkbox" type="checkbox">
      Можно с багажом
    </label>
  </div>
</template>

<style scoped lang="scss">
.filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  gap: 1rem;
  margin-bottom: 1.25rem;

  &__field {
    display: grid;
    gap: .25rem;
  }

  &__check {
    display: flex;
    align-items: center;
    gap: .5rem;
    grid-column: 1 / -1;
  }

  &__check input {
    margin: 0;
  }
}
</style>
