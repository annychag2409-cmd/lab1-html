<template>
  <footer class="page__footer footer">
    <p class="footer__text">Сервис поиска попутчиков «По пути».</p>
  </footer>
</template>

<style scoped lang="scss">
@use "../assets/scss/variables" as v;

.footer {
  border-top: 1px solid v.$color-border;
  color: v.$color-muted;
  &__text {
    margin: 0;
    font-size: 13px;
  }
}
</style>
