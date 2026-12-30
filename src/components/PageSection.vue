<template>
  <section class="content__section panel">
    <header v-if="$slots.header">
      <slot name="header" />
    </header>
    <slot name="default" />
    <footer v-if="$slots.footer" class="panel__footer">
      <slot name="footer" />
    </footer>
  </section>
</template>

<style scoped lang="scss">
.panel__footer {
  margin-top: 1rem;
}
</style>
