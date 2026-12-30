<script setup>
import { RouterLink } from "vue-router";
defineProps({
  to: { type: [String, Object], default: "" },
  variant: {
    type: String,
    default: "primary",
    validator: (value) => ["primary", "secondary"].includes(value)
  },
  type: { type: String, default: "button" },
  disabled: { type: Boolean, default: false }
});
</script>

<template>
  <component
    :is="to && !disabled ? RouterLink : 'button'"
    :to="to && !disabled ? to : undefined"
    :type="to && !disabled ? undefined : type"
    :disabled="to && !disabled ? undefined : disabled"
    class="button"
    :class="`button_${variant}`"
  >
    <slot />
  </component>
</template>

<style scoped lang="scss">
@use "../assets/scss/variables" as v;

.button {
  display: inline-block;
  max-width: 100%;
  padding: 12px 22px;
  border: 1px solid transparent;
  border-radius: 12px;
  font-family: v.$font-main;
  font-size: 15px;
  line-height: 1.5;
  font-weight: 650;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s ease;
  &:hover {
    transform: translateY(-2px);
  }
  &:focus-visible {
    outline: 3px solid v.$color-accent;
    outline-offset: 4px;
  }
  &_primary {
    background-color: v.$color-accent;
    color: white;
    &:hover {
      background-color: v.$color-accent-hover;
    }
  }
  &_secondary {
    background-color: v.$color-surface;
    color: v.$color-ink;
    border-color: v.$color-border;
    &:hover {
      background-color: v.$color-soft;
      border-color: v.$color-accent;
    }
  }
}
.button:disabled {
  opacity: .7;
  cursor: default;
  transform: none;
}
</style>
