<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Mail, MessageCircle, Send, ExternalLink } from 'lucide-vue-next'
import { bannerAPI, categoryAPI, productAPI } from '../../api'
import { useAppStore } from '../../stores/app'
import { useLocalized } from '../../composables/useProduct'
import { useFooterConfig } from '../../composables/useFooterConfig'
import { type HomeAnnouncement } from '../../composables/useAnnouncement'
import { getImageUrl } from '../../utils/image'
import AnnouncementModal from '../../components/AnnouncementModal.vue'
import GlassCard from '../../components/GlassCard.vue'
import GlassProductCard from '../../components/GlassProductCard.vue'

const router = useRouter()
const { t } = useI18n()
const appStore = useAppStore()
const { getLocalizedText } = useLocalized()
const { brandDescription, contact } = useFooterConfig()

const bannerLoading = ref(true)
const banners = ref<any[]>([])
const currentBannerIndex = ref(0)
const isMobile = ref(typeof window !== 'undefined' && window.innerWidth < 768)
const reducedMotion = ref(false)
let bannerTimer: ReturnType<typeof setInterval> | null = null
let mediaQuery: MediaQueryList | null = null
let touchStartX = 0

const activeBanner = computed(() => banners.value[currentBannerIndex.value] ?? banners.value[0] ?? null)
const bannerImage = computed(() => {
  const banner = activeBanner.value
  if (!banner) return ''
  const source = isMobile.value && banner.mobile_image
    ? banner.mobile_image
    : banner.image || banner.mobile_image || ''
  return source ? getImageUrl(source) : ''
})
const bannerTitle = computed(() => getLocalizedText(activeBanner.value?.title))
const bannerSubtitle = computed(() => getLocalizedText(activeBanner.value?.subtitle))
const bannerLink = computed(() => {
  const banner = activeBanner.value
  if (!banner || banner.link_type === 'none') return ''
  return String(banner.link_value ?? '').trim()
})

const announcement = ref<HomeAnnouncement | null>(null)
const announcementVisible = ref(false)
const announcementTitle = computed(() => getLocalizedText(announcement.value?.title))
const announcementText = computed(() => {
  const raw = getLocalizedText(announcement.value?.content)
  return String(raw || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
})
const announcementExists = computed(() => Boolean(
  announcement.value?.version && (announcementTitle.value || announcementText.value),
))
const contactItems = computed(() => [
  { key: 'telegram', label: 'Telegram', value: contact.value?.telegram, icon: Send },
  { key: 'whatsapp', label: 'WhatsApp', value: contact.value?.whatsapp, icon: MessageCircle },
  { key: 'email', label: 'Email', value: contact.value?.email, icon: Mail },
  { key: 'support', label: 'Support', value: contact.value?.support_url, icon: ExternalLink },
].filter(item => Boolean(item.value)))
const contactHref = (key: string, value: string) => {
  const target = String(value || '').trim()
  if (key === 'email') return target.startsWith('mailto:') ? target : `mailto:${target}`
  if (target.startsWith('https://') || target.startsWith('http://')) return target
  if (key === 'telegram') return `https://t.me/${target.replace(/^@/, '')}`
  return target
}

const categories = ref<any[]>([])
const selectedCategory = ref<number | null>(null)
const products = ref<any[]>([])
const productsLoading = ref(true)

const stopBannerAutoplay = () => {
  if (bannerTimer) {
    clearInterval(bannerTimer)
    bannerTimer = null
  }
}
const startBannerAutoplay = () => {
  stopBannerAutoplay()
  if (banners.value.length < 2 || reducedMotion.value) return
  bannerTimer = setInterval(() => {
    currentBannerIndex.value = (currentBannerIndex.value + 1) % banners.value.length
  }, 5000)
}
const selectBanner = (index: number) => {
  if (index < 0 || index >= banners.value.length) return
  currentBannerIndex.value = index
  startBannerAutoplay()
}
const onBannerTouchStart = (event: TouchEvent) => {
  touchStartX = event.touches[0]?.clientX ?? 0
}
const onBannerTouchEnd = (event: TouchEvent) => {
  if (banners.value.length < 2) return
  const delta = touchStartX - (event.changedTouches[0]?.clientX ?? 0)
  if (Math.abs(delta) < 48) return
  currentBannerIndex.value = (currentBannerIndex.value + (delta > 0 ? 1 : -1) + banners.value.length) % banners.value.length
  startBannerAutoplay()
}
const onWindowResize = () => { isMobile.value = window.innerWidth < 768 }
const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
  reducedMotion.value = event.matches
  startBannerAutoplay()
}

const openBannerLink = () => {
  const banner = activeBanner.value
  const target = bannerLink.value
  if (!target) return
  const external = banner?.link_type === 'external' || /^https?:\/\//i.test(target)
  if (external || banner?.open_in_new_tab) {
    window.open(target, banner?.open_in_new_tab ? '_blank' : '_self', 'noopener')
    return
  }
  void router.push(target)
}

const loadBanners = async () => {
  bannerLoading.value = true
  try {
    const response = await bannerAPI.list({ position: 'home_hero', limit: 5 })
    banners.value = Array.isArray(response.data.data) ? response.data.data : []
    currentBannerIndex.value = 0
    startBannerAutoplay()
  } catch (error) {
    banners.value = []
    stopBannerAutoplay()
    console.error('Failed to load liquid home banners:', error)
  } finally {
    bannerLoading.value = false
  }
}
const loadCategories = async () => {
  try {
    const response = await categoryAPI.list()
    categories.value = Array.isArray(response.data.data) ? response.data.data : []
  } catch (error) {
    categories.value = []
    console.error('Failed to load liquid home categories:', error)
  }
}
const loadProducts = async () => {
  productsLoading.value = true
  try {
    const params: Record<string, number> = { page: 1, page_size: 24 }
    if (selectedCategory.value !== null) params.category_id = selectedCategory.value
    const response = await productAPI.list(params)
    products.value = Array.isArray(response.data.data) ? response.data.data : []
  } catch (error) {
    products.value = []
    console.error('Failed to load liquid home products:', error)
  } finally {
    productsLoading.value = false
  }
}
const selectCategory = async (categoryId: number | null) => {
  if (selectedCategory.value === categoryId) return
  selectedCategory.value = categoryId
  await loadProducts()
}
const openProduct = (slug: string) => { void router.push(`/products/${slug}`) }
const openAnnouncement = () => { if (announcement.value) announcementVisible.value = true }

onMounted(async () => {
  mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion.value = mediaQuery.matches
  mediaQuery.addEventListener?.('change', onMotionPreferenceChange)
  window.addEventListener('resize', onWindowResize)

  await appStore.loadConfig()
  const configuredAnnouncement = appStore.config?.announcement as HomeAnnouncement | undefined
  if (configuredAnnouncement) announcement.value = configuredAnnouncement

  await Promise.all([loadBanners(), loadCategories(), loadProducts()])
})
onUnmounted(() => {
  stopBannerAutoplay()
  window.removeEventListener('resize', onWindowResize)
  mediaQuery?.removeEventListener?.('change', onMotionPreferenceChange)
})
</script>

<template>
  <main class="liquid-scope glass-home glass-page glass-motion">
    <!-- 1. Banner -->
    <section v-if="bannerLoading || banners.length" class="glass-home__section glass-home__banner-section" aria-label="Banner">
      <div v-if="bannerLoading" class="glass-banner glass-banner--skeleton" aria-hidden="true"></div>
      <div
        v-else-if="activeBanner"
        class="glass-banner"
        @touchstart.passive="onBannerTouchStart"
        @touchend.passive="onBannerTouchEnd"
      >
        <img v-if="bannerImage" class="glass-banner__image" :src="bannerImage" alt="" />
        <div class="glass-banner__shade"></div>
        <div class="glass-banner__copy">
          <h1 v-if="bannerTitle" class="glass-banner__title">{{ bannerTitle }}</h1>
          <p v-if="bannerSubtitle" class="glass-banner__subtitle">{{ bannerSubtitle }}</p>
          <button v-if="bannerLink" type="button" class="glass-banner__action" @click="openBannerLink">
            {{ activeBanner?.link_type === 'external' ? t('common.learnMore') : t('common.viewDetails') }}
          </button>
        </div>
        <div v-if="banners.length > 1" class="glass-banner__dots" :aria-label="t('common.switchBanner', { n: currentBannerIndex + 1 })">
          <button
            v-for="(banner, index) in banners"
            :key="index"
            type="button"
            class="glass-banner__dot"
            :class="{ 'is-active': index === currentBannerIndex }"
            :aria-label="t('common.switchBanner', { n: index + 1 })"
            :aria-current="index === currentBannerIndex ? 'true' : undefined"
            @click="selectBanner(index)"
          ></button>
        </div>
      </div>
    </section>

    <!-- 2. Store introduction and announcement -->
    <section v-if="announcementExists || brandDescription || contactItems.length" class="glass-home__section">
      <GlassCard class="glass-announcement" level="2">
        <div class="glass-announcement__intro">
          <p v-if="brandDescription" class="glass-announcement__description">{{ brandDescription }}</p>
          <p v-else-if="announcementText" class="glass-announcement__description">{{ announcementText }}</p>
          <p v-if="announcementExists && announcementTitle" class="glass-announcement__notice-title">
            {{ announcementTitle }}
          </p>
          <button v-if="announcementExists" type="button" class="glass-announcement__more" @click="openAnnouncement">
            {{ t('common.viewDetails') }}
          </button>
        </div>
        <div v-if="contactItems.length" class="glass-announcement__contacts">
          <a
            v-for="item in contactItems"
            :key="item.key"
            class="glass-contact"
            :href="contactHref(item.key, String(item.value))"
            :target="item.key === 'email' ? undefined : '_blank'"
            :rel="item.key === 'email' ? undefined : 'noopener noreferrer'"
          >
            <span class="glass-contact__icon"><component :is="item.icon" aria-hidden="true" /></span>
            <span class="glass-contact__label">{{ item.label }}</span>
            <span class="glass-contact__value">{{ item.value }}</span>
          </a>
        </div>
      </GlassCard>
    </section>

    <!-- 3. Category filter -->
    <section class="glass-home__section" aria-label="Product categories">
      <nav class="glass-categories" :aria-label="t('products.categoryLabel')">
        <button
          type="button"
          class="glass-category"
          :class="{ 'is-active': selectedCategory === null }"
          :aria-pressed="selectedCategory === null"
          @click="selectCategory(null)"
        >
          {{ t('products.allCategories') }}
        </button>
        <button
          v-for="category in categories"
          :key="category.id"
          type="button"
          class="glass-category"
          :class="{ 'is-active': selectedCategory === category.id }"
          :aria-pressed="selectedCategory === category.id"
          @click="selectCategory(category.id)"
        >
          {{ getLocalizedText(category.name) }}
        </button>
      </nav>
    </section>

    <!-- 4. Product grid -->
    <section class="glass-home__section glass-home__products" aria-label="Products">
      <div v-if="productsLoading" class="glass-product-grid" aria-hidden="true">
        <div v-for="index in 8" :key="index" class="glass-skeleton-card">
          <div class="glass-skeleton-card__image"></div>
          <div class="glass-skeleton-card__line"></div>
          <div class="glass-skeleton-card__footer">
            <div class="glass-skeleton-card__price"></div>
            <div class="glass-skeleton-card__button"></div>
          </div>
        </div>
      </div>
      <div v-else-if="products.length" class="glass-product-grid">
        <GlassProductCard
          v-for="product in products"
          :key="product.id"
          :product="product"
          @open="openProduct"
        />
      </div>
      <div v-else class="glass-empty">
        <span class="glass-empty__mark" aria-hidden="true">—</span>
        <p>{{ t('products.empty') }}</p>
      </div>
    </section>

    <AnnouncementModal
      v-if="announcement"
      :announcement="announcement"
      :visible="announcementVisible"
      @update:visible="announcementVisible = $event"
    />
  </main>
</template>

<style scoped>
.glass-home {
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: var(--glass-section-gap);
  padding: 16px 16px 48px;
}
.glass-home__section { width: min(100%, 1200px); margin-inline: auto; }
.glass-banner {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  isolation: isolate;
  background: var(--glass-surface-strong);
  border: 1px solid var(--glass-highlight);
  border-radius: var(--glass-radius-lg);
  box-shadow: var(--glass-shadow);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(1.4);
  backdrop-filter: blur(var(--glass-blur)) saturate(1.4);
}
.glass-banner--skeleton {
  background: linear-gradient(110deg, var(--glass-surface) 8%, var(--glass-skeleton-highlight) 18%, var(--glass-surface) 33%);
  background-size: 200% 100%;
  animation: glass-shimmer 1.4s ease infinite;
}
.glass-banner__image, .glass-banner__shade { position: absolute; inset: 0; width: 100%; height: 100%; }
.glass-banner__image { z-index: -2; object-fit: cover; }
.glass-banner__shade { z-index: -1; background: var(--glass-banner-shade); }
.glass-banner__copy {
  position: absolute;
  inset: auto 22px 22px;
  display: flex;
  max-width: min(78%, 620px);
  flex-direction: column;
  align-items: flex-start;
  gap: 9px;
  color: var(--glass-banner-ink);
}
.glass-banner__title { font-size: clamp(20px, 4vw, 38px); font-weight: 750; line-height: 1.12; }
.glass-banner__subtitle { max-width: 52ch; overflow: hidden; font-size: 13px; line-height: 1.5; opacity: .86; text-overflow: ellipsis; }
.glass-banner__action {
  min-height: var(--glass-control-height);
  padding: 0 15px;
  color: var(--glass-banner-button-ink);
  background: var(--glass-banner-button-bg);
  border: 1px solid var(--glass-highlight);
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.glass-banner__dots { position: absolute; right: 17px; bottom: 17px; display: flex; align-items: center; gap: 7px; }
.glass-banner__dot {
  width: 7px; height: 7px; padding: 0;
  background: var(--glass-banner-dot);
  border: 1px solid var(--glass-highlight);
  border-radius: 999px; cursor: pointer;
}
.glass-banner__dot.is-active { width: 20px; background: var(--glass-banner-dot-active); }
.glass-announcement {
  display: flex; width: 100%; flex-direction: column; gap: 16px;
  padding: 22px; color: var(--glass-ink);
}
.glass-announcement__intro { display: grid; gap: 9px; }
.glass-announcement__description { color: var(--glass-ink); font-size: 14px; line-height: 1.85; }
.glass-announcement__notice-title { color: var(--glass-muted); font-size: 12px; font-weight: 700; }
.glass-announcement__more {
  justify-self: start; min-height: 30px; padding: 0 12px; color: var(--glass-accent);
  background: var(--glass-surface-inner); border: 1px solid var(--glass-border);
  border-radius: 999px; font-size: 11px; font-weight: 650; cursor: pointer;
}
.glass-announcement__contacts { display: grid; gap: 10px; padding-top: 14px; border-top: 1px solid var(--glass-border); }
.glass-contact { display: flex; min-width: 0; align-items: center; gap: 10px; color: inherit; text-decoration: none; }
.glass-contact__icon {
  display: grid; width: 34px; height: 34px; flex: 0 0 auto; place-items: center;
  color: #fff; background: linear-gradient(145deg, #f17c9d, #ce4778);
  border: 1px solid rgb(255 255 255 / 68%); border-radius: 11px;
  box-shadow: 0 5px 14px rgb(206 71 120 / 18%), inset 0 1px 0 rgb(255 255 255 / 42%);
}
.glass-contact__icon :deep(svg) { width: 17px; height: 17px; }
.glass-contact__label { flex: 0 0 auto; color: var(--glass-muted); font-size: 13px; }
.glass-contact__value { min-width: 0; overflow: hidden; color: var(--glass-accent); font-size: 13px; text-overflow: ellipsis; white-space: nowrap; }
.glass-categories {
  display: flex; gap: 8px; overflow-x: auto; padding: 1px 1px 3px;
  scrollbar-width: none; -webkit-overflow-scrolling: touch;
}
.glass-categories::-webkit-scrollbar { display: none; }
.glass-category {
  display: inline-flex; height: var(--glass-control-height); flex: 0 0 auto;
  align-items: center; justify-content: center; padding: 0 15px;
  color: var(--glass-muted); background: var(--glass-surface);
  border: 1px solid var(--glass-border); border-radius: 999px;
  font-size: 12px; font-weight: 600; white-space: nowrap; cursor: pointer;
}
.glass-category.is-active { color: var(--glass-accent-ink); background: var(--glass-accent); border-color: var(--glass-accent); }
.glass-product-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
.glass-skeleton-card {
  min-width: 0; padding: 7px; background: var(--glass-surface);
  border: 1px solid var(--glass-border); border-radius: var(--glass-radius-lg);
  box-shadow: var(--glass-shadow-soft);
}
.glass-skeleton-card__image {
  aspect-ratio: 4 / 3; background: var(--glass-surface-strong);
  border-radius: var(--glass-radius-md);
}
.glass-skeleton-card__line, .glass-skeleton-card__price, .glass-skeleton-card__button {
  background: var(--glass-surface-strong); border-radius: 999px;
}
.glass-skeleton-card__line { width: 78%; height: 12px; margin: 14px 5px 24px; }
.glass-skeleton-card__footer { display: flex; align-items: center; justify-content: space-between; padding: 0 5px 5px; }
.glass-skeleton-card__price { width: 32%; height: 18px; }
.glass-skeleton-card__button { width: 72px; height: var(--glass-control-height); }
.glass-empty { display: grid; min-height: 150px; place-content: center; gap: 8px; color: var(--glass-muted); text-align: center; }
.glass-empty__mark { font-size: 24px; opacity: .55; }
@keyframes glass-shimmer { to { background-position-x: -200%; } }
@media (min-width: 640px) {
  .glass-home { padding-inline: 24px; }
  .glass-product-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
}
@media (min-width: 768px) {
  .glass-banner { aspect-ratio: 21 / 9; }
  .glass-banner__copy { inset: auto 32px 30px; }
  .glass-banner__subtitle { font-size: 14px; }
}
@media (min-width: 1024px) { .glass-product-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
@media (max-width: 480px) {
  .glass-home { padding-inline: 12px; }
  .glass-banner__copy { inset: auto 15px 17px; max-width: 75%; }
  .glass-banner__title { font-size: 21px; }
  .glass-banner__subtitle { display: none; }
  .glass-banner__dots { right: 12px; bottom: 12px; }
  .glass-announcement { padding: 18px; gap: 13px; }
  .glass-announcement__description { font-size: 13px; }
  .glass-contact { gap: 9px; }
  .glass-contact__icon { width: 32px; height: 32px; }
  .glass-contact__label, .glass-contact__value { font-size: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .glass-banner--skeleton { animation: none; }
  .glass-category, .glass-product, .glass-announcement { transition: none; }
}
</style>
