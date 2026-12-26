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
  color: var(--glass-ink, inherit);
  background: var(--glass-surface, rgb(255 255 255 / 72%));
  border: 1px solid var(--glass-highlight, var(--glass-border, rgb(255 255 255 / 65%)));
  border-radius: var(--glass-radius-md, 18px);
  box-shadow: var(--glass-shadow-soft);
  -webkit-backdrop-filter: blur(var(--glass-blur, 20px)) saturate(1.4);
  backdrop-filter: blur(var(--glass-blur, 20px)) saturate(1.4);
}
.glass-card--level-1 { box-shadow: var(--glass-shadow-soft); }
.glass-card--level-2 { box-shadow: var(--glass-shadow); }
.glass-card--level-3 { box-shadow: var(--glass-shadow-floating); }
.glass-card--interactive { transition: transform 180ms ease, box-shadow 180ms ease; }
.glass-card--interactive:hover { transform: translateY(-2px); }
@media (prefers-reduced-motion: reduce) {
  .glass-card--interactive { transition: none; }
  .glass-card--interactive:hover { transform: none; }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass-card { background: var(--glass-surface-strong, rgb(255 255 255 / 94%)); }
}
</style>
