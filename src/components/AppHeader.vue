<script setup>
import { storeToRefs } from "pinia";
import { useCollectionStore } from "../stores/collection.js";

const { plannedTrips } = storeToRefs(useCollectionStore());
const links = [
  { name: "home", to: "/", label: "Главная" },
  { name: "catalog", to: "/catalog", label: "Поездки" },
  { name: "detail", to: "/trip/1", label: "Детали поездки" },
  { name: "collection", to: "/collection", label: "Мои поездки" },
  { name: "checkout", to: "/checkout", label: "Добавить поездку" }
];
</script>

<template>
  <header class="page__header header">
    <p class="header__brand">
      <RouterLink class="header__logo" to="/">По пути <span aria-hidden="true">↗</span></RouterLink>
    </p>
    <nav aria-label="Основная навигация" class="header__nav nav">
      <ul class="nav__list">
        <li v-for="link in links" :key="link.name" class="nav__item">
          <RouterLink
            :to="link.to"
            :class="{ nav__link_active: $route.name === link.name }"
            class="nav__link"
          >{{ link.label }}<template v-if="link.name === 'collection'"> ({{ plannedTrips }})</template></RouterLink>
        </li>
      </ul>
    </nav>
  </header>
</template>

<style scoped lang="scss">
@use "../assets/scss/variables" as v;

.header {
  border-bottom: 1px solid v.$color-border;
  background-color: v.$color-surface;
  &__brand {
    margin: 0 0 20px;
  }
  &__logo {
    display: inline-block;
    color: v.$color-ink;
    text-decoration: none;
    font-size: 30px;
    font-weight: 800;
    letter-spacing: -1px;
    transition: color 0.2s ease;
    &:hover {
      color: v.$color-accent;
    }
    &:focus-visible {
      outline: 3px solid v.$color-accent;
      outline-offset: 4px;
    }
  }
  &__tagline {
    display: inline-block;
    margin-left: 24px;
    color: v.$color-muted;
    font-size: 14px;
  }
}
.nav {
  &__list {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  &__item {
    display: inline-block;
    margin: 4px 8px 4px 0;
  }
  &__link {
    display: inline-block;
    padding: 9px 16px;
    border-radius: 24px;
    color: v.$color-muted;
    text-decoration: none;
    font-size: 14px;
    font-weight: 600;
    transition:
      background-color 0.2s ease,
      color 0.2s ease;
    &:hover {
      background-color: v.$color-soft;
      color: v.$color-ink;
    }
    &:focus-visible {
      outline: 3px solid v.$color-accent;
      outline-offset: 3px;
    }
    &_active {
      background-color: v.$color-ink;
      color: white;
      &:hover {
        background-color: v.$color-accent;
        color: white;
      }
    }
  }
}
@media (max-width: 640px) {
  .nav__item { margin-right: 2px; }
  .nav__link { padding: 8px 11px; font-size: 13px; }
}
</style>
