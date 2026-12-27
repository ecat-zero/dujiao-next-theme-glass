<script setup lang="ts">
withDefaults(defineProps<{
  as?: string;
  level?: 1 | 2 | 3;
  interactive?: boolean;
}>(), {
  as: 'div',
  level: 1,
  interactive: false,
});
</script>

<template>
  <component
    :is="as"
    class="glass-card"
    :class="[`glass-card--level-${level}`, { 'glass-card--interactive': interactive }]"
  >
    <slot />
  </component>
</template>

<style scoped>
.glass-card {
  position: relative;
  isolation: isolate;
  color: var(--glass-ink, inherit);
  background: var(--glass-surface, rgb(255 255 255 / 42%));
  border: 1px solid var(--glass-border, rgb(255 255 255 / 58%));
  border-radius: var(--glass-radius-md, 18px);
  box-shadow: var(--glass-shadow-soft);
  -webkit-backdrop-filter:
    blur(var(--glass-blur, 28px))
    saturate(var(--glass-saturate, 1.8))
    brightness(var(--glass-brightness, 1.08));
  backdrop-filter:
    blur(var(--glass-blur, 28px))
    saturate(var(--glass-saturate, 1.8))
    brightness(var(--glass-brightness, 1.08));
}
.glass-card::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  border-radius: inherit;
  background: linear-gradient(
    145deg,
    rgb(255 255 255 / 30%),
    transparent 34%,
    transparent 72%,
    rgb(255 255 255 / 5%)
  );
  opacity: .8;
}
.glass-card > :deep(*) {
  position: relative;
  z-index: 1;
}
.glass-card--level-1 { box-shadow: var(--glass-shadow-soft); }
.glass-card--level-2 { box-shadow: var(--glass-shadow); }
.glass-card--level-3 { box-shadow: var(--glass-shadow-floating); }
.glass-card--interactive {
  transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
}
.glass-card--interactive:hover {
  transform: translateY(-2px);
  border-color: var(--glass-highlight);
}
.dark .glass-card {
  border-color: var(--glass-rim, var(--glass-border));
}
.dark .glass-card::before {
  background: linear-gradient(
    135deg,
    rgb(255 255 255 / 18%),
    transparent 36%,
    transparent 70%,
    rgb(129 140 248 / 8%)
  );
  opacity: .95;
}
@media (prefers-reduced-motion: reduce) {
  .glass-card--interactive { transition: none; }
  .glass-card--interactive:hover { transform: none; }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass-card { background: var(--glass-surface-strong, rgb(255 255 255 / 94%)); }
}
</style>
