<template>
  <div class="glass-home">
    <!-- 首页 Banner：沿用经典模板轮播数据与跳转逻辑 -->
    <section v-if="showHeroSection" class="glass-home__hero-wrap">
      <div class="glass-home__container">
        <div
          v-if="bannerLoading"
          class="glass-home__hero glass-home__hero--loading"
          aria-hidden="true"
        ></div>
        <div
          v-else
          class="glass-home__hero"
          @touchstart="onBannerTouchStart"
          @touchend="onBannerTouchEnd"
        >
          <Transition name="glass-banner-fade" mode="out-in">
            <img
              v-if="heroImage"
              :key="heroImage"
              :src="heroImage"
              alt=""
              class="glass-home__hero-image"
            />
          </Transition>
          <div class="glass-home__hero-shade"></div>
          <div class="glass-home__hero-content">
            <h1 class="glass-home__hero-title">{{ heroTitle }}</h1>
            <p class="glass-home__hero-subtitle">{{ heroSubtitle }}</p>
            <button
              type="button"
              class="glass-home__button glass-home__button--hero"
              @click="goToHeroLink"
            >
              {{ heroPrimaryButtonText }}
            </button>
          </div>

          <div v-if="bannerCount > 1" class="glass-home__pagination">
            <button
              v-for="(_, index) in banners"
              :key="`hero-dot-${index}`"
              type="button"
              :aria-label="t('common.switchBanner', { n: index + 1 })"
              :aria-current="index === currentBannerIndex"
              :class="{ 'is-active': index === currentBannerIndex }"
              @click="selectHeroBanner(index)"
            >
              <span></span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 首页公告/最新动态：只展示内容，不弹出公告模态框 -->
    <section v-if="latestSectionVisible" class="glass-home__news">
      <div class="glass-home__container">
        <div class="glass-home__section-heading">
          <div>
            <h2>{{ t('home.latest.title') }}</h2>
            <p>{{ t('home.latest.description') }}</p>
          </div>
          <div class="glass-home__news-links">
            <RouterLink v-if="blogEnabled" to="/blog">{{ t('nav.blog') }}</RouterLink>
            <RouterLink v-if="noticeEnabled" to="/notice">{{ t('nav.notice') }}</RouterLink>
          </div>
        </div>
        <div class="glass-home__rule"></div>

        <div v-if="posts.length" class="glass-home__news-list">
          <RouterLink
            v-for="post in posts"
            :key="post.id"
            :to="`/blog/${post.slug}`"
            class="glass-home__news-item"
          >
            <span class="glass-home__news-type">
              <component :is="postTypeIcon(post)" aria-hidden="true" />
              {{ postTypeLabel(post) }}
            </span>
            <span class="glass-home__news-title">{{ getLocalizedText(post.title) }}</span>
            <time>{{ formatDate(post.published_at) }}</time>
            <ChevronRight aria-hidden="true" />
          </RouterLink>
        </div>
        <p v-else class="glass-home__news-empty">{{ t('blog.empty') }}</p>
      </div>
    </section>

    <!-- 商品搜索、一级/二级分类、商品卡片与列表均由经典商品目录组件管理 -->
    <ProductCatalog
      class="glass-home__catalog"
      :class="showHeroSection ? 'has-hero' : 'no-hero'"
      :layout="isListMode ? 'list' : 'grid'"
      @category-name="seoCategoryName = $event"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Bell, BookOpen, ChevronRight, Newspaper } from 'lucide-vue-next'
import { postAPI } from '../api'
import { useLocalized } from '../composables/useProduct'
import { useBannerCarousel } from '../composables/useBannerCarousel'
import { usePageSeo } from '../composables/usePageSeo'
import { useAppStore } from '../stores/app'
import ProductCatalog from '../components/ProductCatalog.vue'

const { t } = useI18n()
const { getLocalizedText } = useLocalized()
const appStore = useAppStore()
const route = useRoute()

const templateMode = computed(() => appStore.config?.template_mode || 'card')
const isListMode = computed(() => templateMode.value === 'list')
const navBuiltin = computed(() => (appStore.config?.nav_config as { builtin?: Record<string, boolean> } | undefined)?.builtin)
const blogEnabled = computed(() => navBuiltin.value?.blog !== false)
const noticeEnabled = computed(() => navBuiltin.value?.notice !== false)
const latestSectionVisible = computed(() => blogEnabled.value || noticeEnabled.value)

const posts = ref<any[]>([])
const seoCategoryName = ref('')

const {
  banners,
  bannerLoading,
  currentBannerIndex,
  bannerCount,
  showHeroSection,
  heroImage,
  heroTitle,
  heroSubtitle,
  heroPrimaryButtonText,
  loadBanners,
  selectHeroBanner,
  goToHeroLink,
  onBannerTouchStart,
  onBannerTouchEnd,
  stopHeroAutoPlay,
} = useBannerCarousel()

const postTypeIcon = (post: { type?: string }) => post.type === 'notice' ? Bell : Newspaper
const postTypeLabel = (post: { type?: string }) => post.type === 'notice' ? t('nav.notice') : t('nav.blog')

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString()
}

const loadLatestPosts = async () => {
  if (!latestSectionVisible.value) return
  try {
    const params: Record<string, unknown> = { page: 1, page_size: 4 }
    if (blogEnabled.value && !noticeEnabled.value) params.type = 'blog'
    if (!blogEnabled.value && noticeEnabled.value) params.type = 'notice'
    const response = await postAPI.list(params)
    posts.value = response.data.data || []
  } catch (error) {
    posts.value = []
    console.error('Failed to load homepage posts:', error)
  }
}

usePageSeo({
  canonicalPath: () => route.path,
  title: () => seoCategoryName.value || undefined,
})

onMounted(async () => {
  await appStore.loadConfig()
  await Promise.all([loadBanners(), loadLatestPosts()])
})

onUnmounted(() => {
  stopHeroAutoPlay()
})
</script>

<style scoped>
.glass-home {
  min-height: 60vh;
  color: var(--text, hsl(var(--foreground)));
}

.glass-home__container {
  width: min(100% - 2rem, 1200px);
  margin: 0 auto;
}

.glass-home__hero-wrap {
  position: relative;
  z-index: 1;
  padding: 2rem 0 0;
}

.glass-home__hero {
  position: relative;
  isolation: isolate;
  display: flex;
  min-height: 17rem;
  overflow: hidden;
  align-items: flex-end;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 1.75rem;
  background: #24262b;
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.glass-home__hero--loading {
  background: linear-gradient(110deg, rgba(127, 127, 127, 0.12) 8%, rgba(127, 127, 127, 0.22) 18%, rgba(127, 127, 127, 0.12) 33%);
  background-size: 200% 100%;
  animation: glass-home-shimmer 1.5s linear infinite;
}

.glass-home__hero-image,
.glass-home__hero-shade {
  position: absolute;
  z-index: -1;
  inset: 0;
  width: 100%;
  height: 100%;
}

.glass-home__hero-image {
  object-fit: cover;
}

.glass-home__hero-shade {
  background: linear-gradient(90deg, rgba(0, 0, 0, 0.68), rgba(0, 0, 0, 0.24) 68%, rgba(0, 0, 0, 0.08));
}

.glass-home__hero-content {
  width: min(100%, 54rem);
  padding: clamp(1.5rem, 4vw, 2.75rem);
  color: #fff;
}

.glass-home__hero-title {
  max-width: 16em;
  margin: 0;
  font-size: clamp(1.75rem, 4vw, 2.5rem);
  font-weight: 750;
  line-height: 1.12;
  letter-spacing: -0.035em;
  text-wrap: balance;
}

.glass-home__hero-subtitle {
  max-width: 42rem;
  margin: 0.75rem 0 0;
  color: rgba(255, 255, 255, 0.86);
  font-size: 0.95rem;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.glass-home__button {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  justify-content: center;
  padding: 0.7rem 1.35rem;
  border: 1px solid rgba(255, 255, 255, 0.58);
  border-radius: 999px;
  color: #fff;
  background: rgba(255, 255, 255, 0.17);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(16px) saturate(150%);
  -webkit-backdrop-filter: blur(16px) saturate(150%);
  font-size: 0.9rem;
  font-weight: 650;
  cursor: pointer;
  transition: transform 180ms ease, background 180ms ease;
}

.glass-home__button:hover {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.28);
}

.glass-home__button--hero {
  margin-top: 1.25rem;
}

.glass-home__pagination {
  position: absolute;
  right: 1.5rem;
  bottom: 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.glass-home__pagination button {
  display: flex;
  height: 1.5rem;
  align-items: center;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.glass-home__pagination span {
  display: block;
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.55);
  transition: width 180ms ease, background 180ms ease;
}

.glass-home__pagination button.is-active span {
  width: 2rem;
  background: rgba(255, 255, 255, 0.95);
}

.glass-home__news {
  position: relative;
  z-index: 1;
  padding: 2.25rem 0 0;
}

.glass-home__section-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
}

.glass-home__section-heading h2 {
  margin: 0;
  font-size: 1.45rem;
  font-weight: 750;
  letter-spacing: -0.03em;
}

.glass-home__section-heading p {
  margin: 0.35rem 0 0;
  color: var(--muted, hsl(var(--muted-foreground)));
  font-size: 0.875rem;
}

.glass-home__news-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.glass-home__news-links a {
  color: var(--muted, hsl(var(--muted-foreground)));
  font-size: 0.85rem;
  text-decoration: none;
}

.glass-home__news-links a:hover {
  color: var(--text, hsl(var(--foreground)));
}

.glass-home__rule {
  height: 1px;
  margin: 1rem 0 0.75rem;
  background: #dfe2e7;
}

.glass-home__news-list {
  display: flex;
  flex-direction: column;
}

.glass-home__news-item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 0.75rem;
  min-height: 3.5rem;
  border-bottom: 1px solid rgba(127, 127, 127, 0.14);
  color: inherit;
  text-decoration: none;
}

.glass-home__news-type {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--muted, hsl(var(--muted-foreground)));
  font-size: 0.75rem;
  white-space: nowrap;
}

.glass-home__news-type svg,
.glass-home__news-item > svg {
  width: 1rem;
  height: 1rem;
}

.glass-home__news-title {
  min-width: 0;
  overflow: hidden;
  font-size: 0.9rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.glass-home__news-item time {
  color: var(--muted, hsl(var(--muted-foreground)));
  font-size: 0.75rem;
  white-space: nowrap;
}

.glass-home__news-item:hover .glass-home__news-title {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.glass-home__news-empty {
  padding: 1.5rem 0;
  color: var(--muted, hsl(var(--muted-foreground)));
  font-size: 0.875rem;
}

.glass-home__catalog {
  display: block;
  padding-bottom: 3.5rem;
}

.glass-home__catalog.has-hero {
  padding-top: 2rem;
}

.glass-home__catalog.no-hero {
  padding-top: 2rem;
}

/* 商品目录仍使用项目原有数据、分类、购买和分页逻辑；仅调整为 Glass 横向筛选与网格比例。 */
.glass-home__catalog :deep(.catalog-aside) {
  position: static;
  width: 100%;
  max-height: none;
  overflow: visible;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.glass-home__catalog :deep(.catalog-aside > div:first-child) {
  display: block;
}

.glass-home__catalog :deep(.catalog-search) {
  height: 3.75rem;
  padding-left: 3.25rem;
  border: 1px solid rgba(127, 127, 127, 0.12);
  border-radius: 1.25rem;
  background: rgba(127, 127, 127, 0.08);
  box-shadow: none;
  font-size: 1rem;
}

.glass-home__catalog :deep(.catalog-aside > div:first-child > button) {
  display: none;
}

.glass-home__catalog :deep(.catalog-rail) {
  display: flex !important;
  gap: 0.5rem;
  margin-top: 1rem;
  padding: 0.15rem 0 0.65rem;
  overflow-x: auto;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  scrollbar-width: thin;
}

.glass-home__catalog :deep(.catalog-rail > button) {
  width: auto;
  min-width: max-content;
  min-height: 3rem;
  padding: 0.75rem 1.15rem;
  border-radius: 1rem;
  white-space: nowrap;
  background: rgba(127, 127, 127, 0.07);
}

.glass-home__catalog :deep(.catalog-rail > button[aria-pressed='true']) {
  color: #fff;
  background: #17191d;
}

.glass-home__catalog :deep(.catalog-rail > div) {
  display: flex;
  flex-direction: row;
  flex: 0 0 auto;
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  border: 0;
}

.glass-home__catalog :deep(.catalog-rail > div button) {
  width: auto;
  min-width: max-content;
  min-height: 3rem;
  padding: 0.75rem 1rem;
  border-radius: 1rem;
  white-space: nowrap;
  background: rgba(127, 127, 127, 0.045);
}

.glass-home__catalog :deep(.pcard > div:first-child) {
  aspect-ratio: 1 / 1;
}

.glass-home__catalog :deep(.grid.grid-cols-2) {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

@media (min-width: 768px) {
  .glass-home__catalog :deep(.grid.grid-cols-2) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .glass-home__container {
    width: min(100% - 1.5rem, 1200px);
  }

  .glass-home__hero-wrap {
    padding-top: 1rem;
  }

  .glass-home__hero {
    min-height: 18rem;
    border-radius: 1.25rem;
  }

  .glass-home__hero-content {
    padding: 1.25rem;
  }

  .glass-home__hero-title {
    font-size: clamp(1.55rem, 7vw, 2rem);
  }

  .glass-home__hero-subtitle {
    display: block;
    font-size: 0.85rem;
  }

  .glass-home__button--hero {
    margin-top: 1rem;
  }

  .glass-home__news {
    padding-top: 1.75rem;
  }

  .glass-home__section-heading {
    align-items: flex-start;
  }

  .glass-home__news-item {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.35rem 0.6rem;
    padding: 0.65rem 0;
  }

  .glass-home__news-type {
    grid-column: 1;
  }

  .glass-home__news-title {
    grid-column: 1;
  }

  .glass-home__news-item time {
    grid-column: 2;
    grid-row: 1 / span 2;
  }

  .glass-home__news-item > svg {
    display: none;
  }

  .glass-home__catalog.has-hero,
  .glass-home__catalog.no-hero {
    padding-top: 1.5rem;
  }
}

@keyframes glass-home-shimmer {
  to { background-position-x: -200%; }
}

.glass-banner-fade-enter-active,
.glass-banner-fade-leave-active {
  transition: opacity 300ms ease;
}

.glass-banner-fade-enter-from,
.glass-banner-fade-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .glass-home__button,
  .glass-home__pagination span,
  .glass-banner-fade-enter-active,
  .glass-banner-fade-leave-active {
    transition: none;
  }

  .glass-home__hero--loading {
    animation: none;
  }
}
</style>
