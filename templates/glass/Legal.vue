<template>
  <div class="glass-legal">
    <!-- Navbar is provided by the global Glass layout. -->
    <main class="glass-legal__container">
      <div v-if="loading" class="glass-legal__loading" role="status" aria-live="polite">
        <Loader2 class="glass-legal__spinner" aria-hidden="true" />
      </div>

      <article v-else class="glass-legal__panel">
        <h1 class="glass-legal__title">{{ title }}</h1>

        <div
          v-if="content"
          class="glass-legal__content"
          v-html="content"
        ></div>

        <div v-else class="glass-legal__empty">
          <FileText class="glass-legal__empty-icon" :stroke-width="1.5" aria-hidden="true" />
          <p>{{ t('common.noContent') }}</p>
        </div>
      </article>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { FileText, Loader2 } from 'lucide-vue-next'
import { useLegal } from '../composables/useLegal'

const { t } = useI18n()

const props = defineProps<{
  type: 'terms' | 'privacy'
}>()

const { loading, title, content } = useLegal(() => props.type)
</script>

<style scoped>
.glass-legal {
  display: flex;
  min-height: 100vh;
  flex-direction: column;
  color: var(--glass-text, hsl(var(--foreground)));
  background: transparent;
}

.glass-legal__container {
  width: 100%;
  max-width: 56rem;
  flex: 1;
  margin: 0 auto;
  padding: 6rem 1rem 4rem;
}

.glass-legal__loading {
  display: flex;
  min-height: 18rem;
  align-items: center;
  justify-content: center;
  color: var(--glass-muted, hsl(var(--muted-foreground)));
}

.glass-legal__spinner {
  width: 2rem;
  height: 2rem;
  animation: glass-legal-spin 1s linear infinite;
}

.glass-legal__panel {
  padding: clamp(1.25rem, 4vw, 2.5rem);
  border: 1px solid var(--glass-border, rgba(255, 255, 255, 0.48));
  border-radius: 1.75rem;
  background: var(--glass-surface, rgba(255, 255, 255, 0.6));
  box-shadow: 0 18px 55px rgba(31, 38, 50, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.62);
  backdrop-filter: blur(22px) saturate(160%);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
}

.glass-legal__title {
  margin: 0 0 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--glass-border, rgba(127, 127, 127, 0.2));
  font-size: clamp(1.75rem, 5vw, 2.5rem);
  font-weight: 750;
  line-height: 1.2;
  letter-spacing: -0.04em;
}

.glass-legal__content {
  max-width: none;
  color: inherit;
  font-size: 1rem;
  line-height: 1.8;
  overflow-wrap: anywhere;
}

.glass-legal__content :deep(h1),
.glass-legal__content :deep(h2),
.glass-legal__content :deep(h3),
.glass-legal__content :deep(h4) {
  margin: 1.8em 0 0.7em;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.025em;
}

.glass-legal__content :deep(p),
.glass-legal__content :deep(ul),
.glass-legal__content :deep(ol),
.glass-legal__content :deep(blockquote) {
  margin: 0 0 1em;
}

.glass-legal__content :deep(ul),
.glass-legal__content :deep(ol) {
  padding-left: 1.5em;
}

.glass-legal__content :deep(a) {
  color: var(--glass-link, #4778c7);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.glass-legal__content :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 0.875rem;
}

.glass-legal__content :deep(table) {
  display: block;
  max-width: 100%;
  overflow-x: auto;
  border-collapse: collapse;
}

.glass-legal__content :deep(th),
.glass-legal__content :deep(td) {
  padding: 0.65rem 0.85rem;
  border: 1px solid var(--glass-border, rgba(127, 127, 127, 0.25));
}

.glass-legal__content :deep(blockquote) {
  padding: 0.75rem 1rem;
  border-left: 3px solid var(--glass-border, rgba(127, 127, 127, 0.4));
  border-radius: 0 0.75rem 0.75rem 0;
  background: rgba(127, 127, 127, 0.07);
}

.glass-legal__empty {
  display: flex;
  min-height: 14rem;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  color: var(--glass-muted, hsl(var(--muted-foreground)));
  text-align: center;
}

.glass-legal__empty p {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}

.glass-legal__empty-icon {
  width: 3rem;
  height: 3rem;
  opacity: 0.65;
}

@keyframes glass-legal-spin {
  to { transform: rotate(360deg); }
}

:global(.dark) .glass-legal__panel,
:global([data-theme='dark']) .glass-legal__panel {
  --glass-surface: rgba(24, 27, 34, 0.66);
  --glass-border: rgba(255, 255, 255, 0.12);
  --glass-muted: rgba(226, 232, 240, 0.66);
  --glass-link: #91b9ff;
  box-shadow: 0 18px 55px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

@media (max-width: 640px) {
  .glass-legal__container {
    padding-top: 4rem;
  }

  .glass-legal__panel {
    border-radius: 1.25rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .glass-legal__spinner {
    animation-duration: 2.5s;
  }
}
</style>
