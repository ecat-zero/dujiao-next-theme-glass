<template>
  <div class="glass-not-found">
    <div class="glass-not-found__container">
      <section class="glass-not-found__panel">
        <p class="glass-not-found__code">404</p>
        <h1 class="glass-not-found__title">{{ t('notFoundPage.title') }}</h1>
        <p class="glass-not-found__description">
          {{ t('notFoundPage.description', { site: brandSiteName }) }}
        </p>

        <div class="glass-not-found__links">
          <p class="glass-not-found__links-title">{{ t('notFoundPage.quickLinksTitle') }}</p>
          <div class="glass-not-found__link-list">
            <RouterLink to="/products" class="glass-not-found__button glass-not-found__button--secondary">
              <ShoppingBag aria-hidden="true" />
              {{ t('nav.products') }}
            </RouterLink>
            <RouterLink to="/notice" class="glass-not-found__button glass-not-found__button--secondary">
              <Bell aria-hidden="true" />
              {{ t('nav.notice') }}
            </RouterLink>
            <RouterLink to="/blog" class="glass-not-found__button glass-not-found__button--secondary">
              <BookOpen aria-hidden="true" />
              {{ t('nav.blog') }}
            </RouterLink>
          </div>
        </div>

        <div class="glass-not-found__actions">
          <RouterLink to="/" class="glass-not-found__button glass-not-found__button--primary">
            <Home aria-hidden="true" />
            {{ t('notFoundPage.backHome') }}
          </RouterLink>
          <button
            type="button"
            class="glass-not-found__button glass-not-found__button--secondary"
            @click="goBack"
          >
            <ArrowLeft aria-hidden="true" />
            {{ t('notFoundPage.backPrevious') }}
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ArrowLeft, Bell, BookOpen, Home, ShoppingBag } from 'lucide-vue-next'
import { useNotFound } from '../composables/useNotFound'

const { t } = useI18n()
const { brandSiteName, goBack } = useNotFound()
</script>

<style scoped>
.glass-not-found {
  min-height: 100vh;
  padding: 6rem 1rem 4rem;
  color: var(--glass-text, hsl(var(--foreground)));
  background: transparent;
}

.glass-not-found__container {
  width: 100%;
  max-width: 48rem;
  margin: 0 auto;
}

.glass-not-found__panel {
  padding: clamp(1.5rem, 5vw, 3rem);
  text-align: center;
  border: 1px solid var(--glass-border, rgba(255, 255, 255, 0.48));
  border-radius: 1.75rem;
  background: var(--glass-surface, rgba(255, 255, 255, 0.58));
  box-shadow: 0 18px 55px rgba(31, 38, 50, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.62);
  backdrop-filter: blur(22px) saturate(160%);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
}

.glass-not-found__code {
  margin: 0;
  font-size: clamp(4.5rem, 13vw, 7rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.075em;
  font-variant-numeric: tabular-nums;
}

.glass-not-found__title {
  margin: 1rem 0 0;
  font-size: clamp(1.5rem, 4vw, 1.875rem);
  font-weight: 700;
  letter-spacing: -0.035em;
}

.glass-not-found__description {
  margin: 0.75rem auto 0;
  max-width: 36rem;
  color: var(--glass-muted, hsl(var(--muted-foreground)));
  font-size: 0.9375rem;
  line-height: 1.7;
}

.glass-not-found__links {
  margin-top: 2rem;
  padding: 1rem;
  text-align: left;
  border: 1px solid var(--glass-border, rgba(255, 255, 255, 0.36));
  border-radius: 1rem;
  background: rgba(127, 127, 127, 0.07);
}

.glass-not-found__links-title {
  margin: 0 0 0.75rem;
  color: var(--glass-muted, hsl(var(--muted-foreground)));
  font-size: 0.75rem;
  font-weight: 600;
}

.glass-not-found__link-list,
.glass-not-found__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.glass-not-found__actions {
  justify-content: center;
  margin-top: 2rem;
}

.glass-not-found__button {
  display: inline-flex;
  min-height: 2.5rem;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  border: 1px solid var(--glass-border, rgba(255, 255, 255, 0.58));
  border-radius: 999px;
  color: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.42);
  box-shadow: 0 5px 18px rgba(31, 38, 50, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.55);
  backdrop-filter: blur(14px) saturate(150%);
  -webkit-backdrop-filter: blur(14px) saturate(150%);
  transition: transform 180ms ease, background 180ms ease, box-shadow 180ms ease;
}

.glass-not-found__button svg {
  width: 1rem;
  height: 1rem;
  flex: none;
  opacity: 0.78;
}

.glass-not-found__button:hover {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.64);
  box-shadow: 0 9px 24px rgba(31, 38, 50, 0.11), inset 0 1px 0 rgba(255, 255, 255, 0.7);
}

.glass-not-found__button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}

.glass-not-found__button--primary {
  min-width: 11.25rem;
  min-height: 3rem;
  color: var(--glass-primary-foreground, #fff);
  border-color: transparent;
  background: var(--glass-primary, rgba(35, 39, 47, 0.88));
}

.glass-not-found__button--primary:hover {
  background: var(--glass-primary-hover, rgba(35, 39, 47, 0.98));
}

.glass-not-found__button--secondary {
  background: rgba(127, 127, 127, 0.09);
}

@media (max-width: 520px) {
  .glass-not-found {
    padding-top: 4rem;
  }

  .glass-not-found__link-list,
  .glass-not-found__actions {
    flex-direction: column;
    align-items: stretch;
  }

  .glass-not-found__button {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .glass-not-found__button {
    transition: none;
  }
}

:global(.dark) .glass-not-found__panel,
:global([data-theme='dark']) .glass-not-found__panel {
  --glass-surface: rgba(24, 27, 34, 0.66);
  --glass-border: rgba(255, 255, 255, 0.12);
  --glass-muted: rgba(226, 232, 240, 0.66);
  box-shadow: 0 18px 55px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

:global(.dark) .glass-not-found__button,
:global([data-theme='dark']) .glass-not-found__button {
  color: rgba(245, 247, 250, 0.94);
  border-color: rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.07);
  box-shadow: 0 5px 18px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

:global(.dark) .glass-not-found__button--primary,
:global([data-theme='dark']) .glass-not-found__button--primary {
  color: #17191e;
  background: rgba(245, 247, 250, 0.9);
}
</style>
