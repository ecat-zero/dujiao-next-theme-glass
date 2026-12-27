<template>
  <!-- Glass Apple-style bottom dock: always exactly three destinations -->
  <nav class="glass-bottom-nav" :aria-label="t('bottomNav.home')">
    <RouterLink
      v-for="item in navItems"
      :key="item.path"
      :to="item.path"
      class="glass-bottom-nav__item"
      :class="{ 'is-active': isActive(item.path) }"
      :aria-current="isActive(item.path) ? 'page' : undefined"
    >
      <span class="glass-bottom-nav__icon-wrap">
        <Home v-if="item.icon === 'home'" class="glass-bottom-nav__icon" />
        <span v-else-if="item.icon === 'cart'" class="glass-bottom-nav__cart-icon">
          <ShoppingCart class="glass-bottom-nav__icon" />
          <span v-if="cartCount > 0" class="glass-bottom-nav__badge">
            {{ cartCount > 99 ? '99+' : cartCount }}
          </span>
        </span>
        <UserRound v-else class="glass-bottom-nav__icon" />
      </span>
      <span class="glass-bottom-nav__label">{{ t(item.label) }}</span>
    </RouterLink>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Home, ShoppingCart, UserRound } from 'lucide-vue-next'
import { useCartStore } from '../../../stores/cart'
import { useUserAuthStore } from '../../../stores/userAuth'

const route = useRoute()
const { t } = useI18n()
const cartStore = useCartStore()
const userAuthStore = useUserAuthStore()

const cartCount = computed(() => cartStore.totalItems)
const navItems = computed(() => [
  { path: '/', icon: 'home', label: 'bottomNav.home' },
  { path: '/cart', icon: 'cart', label: 'bottomNav.cart' },
  { path: userAuthStore.isAuthenticated ? '/me' : '/auth/login', icon: 'me', label: 'bottomNav.me' },
])

const isActive = (path: string) => {
  if (path === '/') return route.path === '/'
  if (path === '/auth/login') return route.path.startsWith('/auth') || route.path === '/me'
  return route.path.startsWith(path)
}
</script>
