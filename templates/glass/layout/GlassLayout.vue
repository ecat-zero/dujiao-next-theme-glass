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
import { onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Moon, Sun, ClipboardList } from 'lucide-vue-next'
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

<style scoped>
.glass-layout {
  --page-bg: #f7f8fa;
  --surface: rgba(255, 255, 255, 0.88);
  --text: #17191d;
  --muted: #737985;
  --line: #e8eaee;
  --accent: #17191d;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--text);
  background: var(--page-bg);
  transition: color 0.2s ease, background 0.2s ease;
}

.glass-layout[data-theme='dark'] {
  --page-bg: #111318;
  --surface: rgba(28, 31, 38, 0.92);
  --text: #f3f4f6;
  --muted: #a0a5b0;
  --line: #30343d;
  --accent: #f3f4f6;
}

.glass-layout,
.glass-layout * {
  box-sizing: border-box;
}

.site-header {
  position: sticky;
  z-index: 20;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 72px;
  padding: 0 clamp(20px, 5vw, 72px);
  border-bottom: 1px solid var(--line);
  background: var(--surface);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--text);
  text-decoration: none;
}

.brand-mark,
.brand-mark svg {
  display: block;
  width: 34px;
  height: 34px;
}

.brand-mark svg {
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.5;
}

.brand-name {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 18px;
}

.order-link {
  color: var(--text);
  font-size: 14px;
  text-decoration: none;
}

.order-link:hover,
.footer-nav a:hover {
  opacity: 0.65;
}

.icon-button {
  display: inline-grid;
  width: 40px;
  height: 40px;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 50%;
  color: var(--text);
  background: transparent;
  cursor: pointer;
}

.icon-button:hover {
  background: var(--line);
}

.icon-button svg,
.back-to-top svg {
  width: 21px;
  height: 21px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.7;
}

.main-content {
  flex: 1;
  width: 100%;
}

.site-footer {
  margin-top: 64px;
  padding: 48px clamp(20px, 5vw, 72px) 20px;
  border-top: 1px solid var(--line);
  background: var(--surface);
}

.footer-inner {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(160px, 1fr);
  gap: 48px;
  max-width: 1200px;
  margin: 0 auto;
  padding-bottom: 40px;
}

.footer-brand p {
  max-width: 360px;
  margin: 16px 0 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.8;
}

.footer-logo .brand-mark,
.footer-logo .brand-mark svg {
  width: 30px;
  height: 30px;
}

.footer-logo .brand-name {
  font-size: 18px;
}

.footer-nav {
  display: grid;
  justify-items: start;
  gap: 12px;
}

.footer-nav h2 {
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 650;
}

.footer-nav a {
  color: var(--muted);
  font-size: 14px;
  text-decoration: none;
}

.footer-bottom {
  max-width: 1200px;
  margin: 0 auto;
  padding-top: 18px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 12px;
}

.back-to-top {
  position: fixed;
  z-index: 15;
  right: 24px;
  bottom: 24px;
  display: grid;
  width: 44px;
  height: 44px;
  place-items: center;
  border: 1px solid var(--line);
  border-radius: 50%;
  color: var(--text);
  background: var(--surface);
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  backdrop-filter: blur(12px);
}

.drawer-backdrop {
  position: fixed;
  z-index: 40;
  inset: 0;
  display: flex;
  justify-content: flex-end;
  background: rgba(10, 12, 16, 0.42);
}

.side-drawer {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: min(360px, 88vw);
  height: 100%;
  padding: 24px;
  color: var(--text);
  background: var(--page-bg);
  box-shadow: -12px 0 40px rgba(0, 0, 0, 0.12);
}

.drawer-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  font-size: 18px;
  font-weight: 700;
}

.drawer-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 10px;
  border-radius: 10px;
  color: var(--text);
  font-size: 14px;
  text-decoration: none;
}

.drawer-link:hover {
  background: var(--line);
}

.drawer-link-icon {
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
  opacity: 0.65;
}

.drawer-language {
  margin-top: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}

.language-heading {
  padding: 0 10px 10px;
  color: var(--muted);
  font-size: 12px;
  font-weight: 650;
}

.language-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 44px;
  padding: 10px;
  border: 0;
  border-radius: 10px;
  color: var(--muted);
  background: transparent;
  font-size: 14px;
  text-align: left;
  cursor: pointer;
}

.language-option:hover {
  color: var(--text);
  background: var(--line);
}

.language-option.is-active {
  color: var(--text);
  font-weight: 650;
}

.language-check {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

.side-drawer > a {
  padding: 14px 4px;
  border-bottom: 1px solid var(--line);
  color: var(--text);
  font-size: 15px;
  text-decoration: none;
}

.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.22s ease;
}

.drawer-enter-active .side-drawer,
.drawer-leave-active .side-drawer {
  transition: transform 0.22s ease;
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}

.drawer-enter-from .side-drawer,
.drawer-leave-to .side-drawer {
  transform: translateX(24px);
}

@media (max-width: 600px) {
  .site-header {
    min-height: 64px;
    padding: 0 16px;
  }

  .header-actions {
    gap: 8px;
  }

  .footer-inner {
    grid-template-columns: 1fr;
    gap: 32px;
  }

  .site-footer {
    margin-top: 40px;
    padding: 36px 20px 18px;
  }

  .back-to-top {
    right: 16px;
    bottom: 16px;
  }
}
</style>
