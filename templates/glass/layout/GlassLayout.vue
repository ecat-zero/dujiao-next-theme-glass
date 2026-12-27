<template>
  <div class="glass-layout" :data-theme="theme">
    <!-- 顶部导航：品牌标识、游客查单、主题切换和菜单入口 -->
    <header class="site-header">
      <a class="brand" href="/" :aria-label="t('nav.home')">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 40 40" role="img">
            <path d="M20 3 36 12.5 31 31 20 37 9 31 4 12.5 20 3Z" />
            <path d="m20 3 0 34M4 12.5l32 0M9 31l22 0M4 12.5 20 37l16-24.5" />
          </svg>
        </span>
        <span class="brand-name">{{ t('common.siteName') }}</span>
      </a>

      <div class="header-actions">
        <a class="order-link" href="/order-query">{{ t('navbar.guestOrders') }}</a>
        <button
          type="button"
          class="grid h-8 w-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          :aria-label="t('resellerConsole.common.toggleTheme')"
          @click="toggleTheme"
        >
          <Sun v-if="theme === 'dark'" class="h-4 w-4" />
          <Moon v-else class="h-4 w-4" />
        </button>
        <button
          class="icon-button menu-button"
          type="button"
          :aria-label="t('navbar.more')"
          :aria-expanded="drawerOpen"
          @click="drawerOpen = true"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </div>
    </header>

    <!-- 侧滑菜单：点击右上角菜单按钮后展开 -->
    <Transition name="drawer">
      <div v-if="drawerOpen" class="drawer-backdrop" @click.self="drawerOpen = false">
        <nav class="side-drawer" :aria-label="t('navbar.more')">
          <!-- 菜单标题 -->
          <div class="drawer-heading">
            <span>{{ t('navbar.more') }}</span>
            <button class="icon-button" type="button" :aria-label="t('common.cancel')" @click="drawerOpen = false">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <!-- 游客查单入口 -->
          <a class="drawer-link" href="/guest/orders" @click="drawerOpen = false">
            <ClipboardList class="drawer-link-icon" />
            {{ t('navbar.guestOrders') }}
          </a>

          <!-- 语言选择区域 -->
          <div class="drawer-language">
            <div class="language-heading">{{ t('navbar.selectLanguage') }}</div>
            <button
              v-for="lang in languages"
              :key="lang.code"
              class="language-option"
              type="button"
              :class="{ 'is-active': appStore.locale === lang.code }"
              @click="changeLanguage(lang.code)"
            >
              <span>{{ lang.name }}</span>
              <span v-if="appStore.locale === lang.code" class="language-check" aria-hidden="true"></span>
            </button>
          </div>
        </nav>
      </div>
    </Transition>

    <!-- 页面主体：子页面内容通过 slot 注入 -->
    <main class="main-content">
      <slot />
    </main>

    <!-- 页脚：品牌简介、快速链接和版权信息 -->
    <footer class="site-footer">
      <div class="footer-inner">
        <section class="footer-brand">
          <a class="brand footer-logo" href="/">
            <span class="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 40 40">
                <path d="M20 3 36 12.5 31 31 20 37 9 31 4 12.5 20 3Z" />
                <path d="m20 3 0 34M4 12.5l32 0M9 31l22 0M4 12.5 20 37l16-24.5" />
              </svg>
            </span>
            <span class="brand-name">{{ t('common.siteName') }}</span>
          </a>
          <p>{{ t('footer.description') }}</p>
        </section>

        <section class="footer-nav">
          <h2>{{ t('footer.quickLinks') }}</h2>
          <a href="/">{{ t('nav.home') }}</a>
          <a href="/products">{{ t('nav.products') }}</a>
          <a href="/order-query">{{ t('navbar.guestOrders') }}</a>
          <a href="/about">{{ t('nav.about') }}</a>
        </section>
      </div>
      <div class="footer-bottom">
        <span>© {{ currentYear }} {{ t('common.siteName') }}. {{ t('footer.rights') }}.</span>
      </div>
    </footer>

    <!-- Apple 风格液态玻璃底部导航：固定三个入口：首页、购物车、我的 -->
    <GlassBottomNav />

    <!-- 返回顶部：页面滚动一定距离后显示 -->
    <button
      v-show="showBackToTop"
      class="back-to-top"
      type="button"
      :aria-label="t('common.backToTop')"
      :title="t('common.backToTop')"
      @click="backToTop"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m6 14 6-6 6 6M12 8v12" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import './styles/glass.css'
import { onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Moon, Sun, ClipboardList } from 'lucide-vue-next'
import GlassBottomNav from '../components/GlassBottomNav.vue'
import { useAppStore } from '@/stores/app'

const { t } = useI18n()
const appStore = useAppStore()

const languages = [
  { code: 'zh-CN', name: '简体中文' },
  { code: 'zh-TW', name: '繁體中文' },
  { code: 'en-US', name: 'English' },
]

const changeLanguage = (langCode: string) => {
  appStore.setLocale(langCode)
  drawerOpen.value = false
}

const theme = ref<'light' | 'dark'>('light')
const drawerOpen = ref(false)
const showBackToTop = ref(false)
const currentYear = new Date().getFullYear()

const toggleTheme = () => {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
}

const handleScroll = () => {
  showBackToTop.value = window.scrollY > 320
}

const backToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>


