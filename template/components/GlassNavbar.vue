<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';

export interface GlassMenuItem {
  label: string;
  to?: string;
  href?: string;
  action?: () => void;
}

withDefaults(defineProps<{
  brandName?: string;
  brandIcon?: string;
  orderQueryTo?: string;
  orderQueryLabel?: string;
  menuItems?: GlassMenuItem[];
}>(), {
  brandName: 'Store',
  brandIcon: '',
  orderQueryTo: '/guest/orders',
  orderQueryLabel: '查询订单',
  menuItems: () => [],
});

const menuOpen = ref(false);
const root = ref<HTMLElement | null>(null);

function closeMenu() {
  menuOpen.value = false;
}

function onPointerDown(event: PointerEvent) {
  if (!root.value?.contains(event.target as Node)) closeMenu();
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeMenu();
}

function runItem(item: GlassMenuItem) {
  item.action?.();
  closeMenu();
}

onMounted(() => {
  document.addEventListener('pointerdown', onPointerDown);
  document.addEventListener('keydown', onKeyDown);
});

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDown);
  document.removeEventListener('keydown', onKeyDown);
});
</script>

<template>
  <header ref="root" class="glass-nav glass-motion">
    <div class="glass-nav__inner">
      <RouterLink class="glass-nav__brand" to="/" :aria-label="brandName">
        <img v-if="brandIcon" class="glass-nav__logo" :src="brandIcon" alt="" />
        <span class="glass-nav__brand-name">{{ brandName }}</span>
      </RouterLink>

      <nav class="glass-nav__actions" aria-label="Primary actions">
        <RouterLink class="glass-nav__order" :to="orderQueryTo">
          {{ orderQueryLabel }}
        </RouterLink>
        <button
          class="glass-nav__more"
          type="button"
          :aria-expanded="menuOpen"
          aria-haspopup="menu"
          aria-label="更多菜单"
          @click="menuOpen = !menuOpen"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </nav>

      <Transition name="glass-pop">
        <div v-if="menuOpen" class="glass-nav__menu glass-surface" role="menu">
          <template v-for="(item, index) in menuItems" :key="index">
            <RouterLink
              v-if="item.to"
              class="glass-nav__menu-item"
              :to="item.to"
              role="menuitem"
              @click="closeMenu"
            >
              {{ item.label }}
            </RouterLink>
            <a
              v-else-if="item.href"
              class="glass-nav__menu-item"
              :href="item.href"
              role="menuitem"
              @click="closeMenu"
            >
              {{ item.label }}
            </a>
            <button
              v-else
              class="glass-nav__menu-item"
              type="button"
              role="menuitem"
              @click="runItem(item)"
            >
              {{ item.label }}
            </button>
          </template>
          <slot name="menu" :close="closeMenu" />
        </div>
      </Transition>
    </div>
  </header>
</template>

<style scoped>
.glass-nav {
  position: sticky;
  z-index: 50;
  top: 0;
  width: 100%;
  color: var(--glass-ink, #171923);
  background: var(--glass-surface, rgb(255 255 255 / 68%));
  border-bottom: 1px solid var(--glass-border, rgb(255 255 255 / 70%));
  -webkit-backdrop-filter: blur(var(--glass-blur, 22px)) saturate(1.5);
  backdrop-filter: blur(var(--glass-blur, 22px)) saturate(1.5);
}
.glass-nav__inner {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: min(100% - 32px, 1200px);
  height: var(--glass-nav-height, 56px);
  margin-inline: auto;
}
.glass-nav__brand, .glass-nav__actions { display: inline-flex; align-items: center; }
.glass-nav__brand { gap: 9px; min-width: 0; color: inherit; text-decoration: none; }
.glass-nav__logo { width: 28px; height: 28px; border-radius: 9px; object-fit: cover; }
.glass-nav__brand-name { overflow: hidden; font-size: 15px; font-weight: 650; text-overflow: ellipsis; white-space: nowrap; }
.glass-nav__actions { gap: 8px; }
.glass-nav__order {
  display: inline-flex; align-items: center; justify-content: center;
  min-height: 36px; padding: 0 13px; border-radius: 999px;
  color: var(--glass-ink, #171923); background: var(--glass-surface, rgb(255 255 255 / 58%));
  border: 1px solid var(--glass-border, rgb(255 255 255 / 78%));
  box-shadow: var(--glass-shadow-soft, 0 8px 22px rgb(40 55 95 / 8%));
  font-size: 13px; font-weight: 600; text-decoration: none;
}
.glass-nav__more {
  display: grid; width: 36px; height: 36px; place-items: center;
  padding: 0; color: inherit; background: transparent;
  border: 1px solid var(--glass-border, rgb(120 130 150 / 24%)); border-radius: 13px; cursor: pointer;
}
.glass-nav__more svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; }
.glass-nav__menu {
  position: absolute; top: calc(100% + 8px); right: 0;
  display: grid; min-width: 190px; gap: 3px; padding: 7px;
  border-radius: 16px;
}
.glass-nav__menu-item {
  display: flex; align-items: center; width: 100%; min-height: 40px;
  padding: 0 11px; color: inherit; background: transparent;
  border: 0; border-radius: 10px; font: inherit; font-size: 13px;
  text-align: left; text-decoration: none; cursor: pointer;
}
.glass-nav__menu-item:hover { background: rgb(127 139 160 / 13%); }
.glass-pop-enter-active, .glass-pop-leave-active { transition: opacity 140ms ease, transform 140ms ease; }
.glass-pop-enter-from, .glass-pop-leave-to { opacity: 0; transform: translateY(-4px) scale(.98); }
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass-nav { background: var(--glass-surface-strong, #fff); }
}
@media (prefers-reduced-motion: reduce) {
  .glass-pop-enter-active, .glass-pop-leave-active { transition: none; }
}
</style>
