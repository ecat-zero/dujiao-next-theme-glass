<script setup lang="ts">
import { computed } from 'vue'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

const props = withDefaults(defineProps<{
  variant?: ButtonVariant
  size?: ButtonSize
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
}>(), {
  variant: 'primary',
  size: 'md',
  type: 'button',
  disabled: false,
  loading: false,
})

const classes = computed(() => [
  'glass-button',
  `glass-button--${props.variant}`,
  `glass-button--${props.size}`,
  {
    'glass-button--disabled': props.disabled || props.loading,
  },
])
</script>

<template>
  <button
    :type="type"
    :class="classes"
    :disabled="disabled || loading"
    :aria-busy="loading"
  >
    <span v-if="loading" class="glass-button__spinner" aria-hidden="true"></span>
    <slot />
  </button>
</template>

<style scoped>
.glass-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  overflow: hidden;
  border: 1px solid rgb(255 255 255 / 52%);
  border-radius: 9999px;
  color: var(--glass-button-text, #20242c);
  background: rgb(255 255 255 / 38%);
  box-shadow:
    0 8px 24px rgb(15 23 42 / 8%),
    inset 0 1px 0 rgb(255 255 255 / 55%);
  -webkit-backdrop-filter: blur(18px) saturate(150%);
  backdrop-filter: blur(18px) saturate(150%);
  font: inherit;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  transition:
    transform 180ms ease,
    background-color 180ms ease,
    border-color 180ms ease,
    box-shadow 180ms ease,
    opacity 180ms ease;
}

.glass-button::before {
  position: absolute;
  inset: 0;
  pointer-events: none;
  content: '';
  background: linear-gradient(135deg, rgb(255 255 255 / 30%), transparent 58%);
  opacity: 0.8;
}

.glass-button > * {
  position: relative;
}

.glass-button:hover:not(:disabled) {
  transform: translateY(-1px);
  border-color: rgb(255 255 255 / 78%);
  background: rgb(255 255 255 / 56%);
  box-shadow:
    0 12px 30px rgb(15 23 42 / 12%),
    inset 0 1px 0 rgb(255 255 255 / 70%);
}

.glass-button:active:not(:disabled) {
  transform: translateY(0) scale(0.985);
}

.glass-button:focus-visible {
  outline: 2px solid var(--glass-button-focus, #8298c8);
  outline-offset: 3px;
}

.glass-button--primary {
  --glass-button-text: #20242c;
  min-height: 3rem;
  padding: 0.75rem 1.5rem;
}

.glass-button--secondary {
  --glass-button-text: #303744;
  min-height: 2.75rem;
  padding: 0.625rem 1.125rem;
  background: rgb(255 255 255 / 25%);
}

.glass-button--ghost {
  --glass-button-text: inherit;
  min-height: 2.5rem;
  padding: 0.5rem 1rem;
  border-color: transparent;
  background: rgb(255 255 255 / 12%);
  box-shadow: none;
}

.glass-button--sm {
  min-height: 2.25rem;
  padding: 0.5rem 0.875rem;
  font-size: 0.8125rem;
}

.glass-button--md {
  font-size: 0.875rem;
}

.glass-button--lg {
  min-height: 3.25rem;
  padding: 0.875rem 1.75rem;
  font-size: 1rem;
}

.glass-button--disabled,
.glass-button:disabled {
  cursor: not-allowed;
  opacity: 0.48;
  transform: none;
  box-shadow: none;
}

.glass-button__spinner {
  width: 1rem;
  height: 1rem;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: glass-button-spin 700ms linear infinite;
}

@keyframes glass-button-spin {
  to {
    transform: rotate(360deg);
  }
}

:global(.dark) .glass-button {
  --glass-button-text: #f3f4f6;
  border-color: rgb(255 255 255 / 17%);
  background: rgb(255 255 255 / 9%);
  box-shadow:
    0 8px 24px rgb(0 0 0 / 18%),
    inset 0 1px 0 rgb(255 255 255 / 10%);
}

:global(.dark) .glass-button:hover:not(:disabled) {
  border-color: rgb(255 255 255 / 28%);
  background: rgb(255 255 255 / 15%);
  box-shadow:
    0 12px 30px rgb(0 0 0 / 24%),
    inset 0 1px 0 rgb(255 255 255 / 15%);
}

:global(.dark) .glass-button--secondary {
  --glass-button-text: #f3f4f6;
}

@media (prefers-reduced-motion: reduce) {
  .glass-button,
  .glass-button__spinner {
    animation: none;
    transition: none;
  }
}
</style>
