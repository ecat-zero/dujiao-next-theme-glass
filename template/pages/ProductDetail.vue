<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, Check, Clock3, Lock, Minus, Plus, ShieldCheck, ShoppingCart, UserRound, Zap } from 'lucide-vue-next'
import { useProductDetail } from '../../composables/useProductDetail'
import { processHtmlForDisplay } from '../../utils/content'
import { resolveDetailPrice } from '../../utils/detailPrice'
import GlassCard from '../../components/GlassCard.vue'

const { t } = useI18n()
const activeTab = ref<'details' | 'guide'>('details')
const imageFailed = ref(false)

const {
  getLocalizedText, siteCurrency, formatPrice,
  getPurchaseTypeLabel, getFulfillmentTypeLabel, getStockStatusLabel,
  hasPromotionPrice, getPromotionPriceAmount, getPromotionSaveAmount,
  hasSkuPromotionPrice, getSkuPromotionSaveAmount,
  hasPromotionRules, getPromotionRules,
  formatPromotionRule, formatWholesaleTier, normalizeSkuId,
  loading, product, currentImage, selectedSkuId, quantity, purchaseWarning,
  activeSkus, selectedSku,
  selectedSkuMemberPrice, hasMemberPrice,
  hasSelectedSkuWholesalePrice, selectedSkuWholesaleFinalIsMember, selectedSkuWholesaleFinalPrice,
  selectedSkuWholesaleRules,
  selectedSkuPromotionPrice, selectedSkuPromotionFinalIsMember, selectedSkuPromotionFinalPrice,
  showSelectedSkuMemberBadge,
  isSkuPurchasable, skuDisplayText, skuStockText,
  quantityEffectiveLimit, quantityEffectiveMin, handleQuantityInput,
  requiresLogin, requiresSKUSelection, canPurchase, cannotPurchaseReason,
  images, backToListTo,
  addToCart, buyNow, goLogin, loadProduct,
} = useProductDetail()

const price = computed(() => {
  const sku = selectedSku.value
  const item = product.value
  const resolved = resolveDetailPrice({
    skuPrice: sku?.price_amount,
    wholesale: sku && hasSelectedSkuWholesalePrice.value
      ? { final: selectedSkuWholesaleFinalPrice.value, isMember: selectedSkuWholesaleFinalIsMember.value }
      : undefined,
    skuPromotion: sku && hasSkuPromotionPrice(sku)
      ? {
          price: selectedSkuPromotionPrice.value,
          save: getSkuPromotionSaveAmount(sku),
          memberFinal: selectedSkuPromotionFinalIsMember.value ? selectedSkuPromotionFinalPrice.value : undefined,
        }
      : undefined,
    memberPrice: hasMemberPrice.value ? selectedSkuMemberPrice.value : undefined,
    productPrice: item?.price_amount,
    productPromotion: hasPromotionPrice(item)
      ? { price: getPromotionPriceAmount(item), save: getPromotionSaveAmount(item) }
      : undefined,
  })
  return resolved
})

const priceKindLabel = computed(() => {
  switch (price.value.kind) {
    case 'member': return t('products.memberPriceTag')
    case 'wholesale': return t('products.wholesaleTag')
    case 'promotion': return t('products.promotionTag')
    default: return ''
  }
})

const productIsSoldOut = computed(() => Boolean(
  product.value?.is_sold_out || product.value?.stock_status === 'out_of_stock',
))
const productStockLabel = computed(() => product.value ? getStockStatusLabel(product.value) : '')
const fulfillmentLabel = computed(() => product.value ? getFulfillmentTypeLabel(product.value.fulfillment_type) : '')
const purchaseLabel = computed(() => product.value ? getPurchaseTypeLabel(product.value.purchase_type) : '')
const guideFacts = computed(() => {
  if (!product.value) return []
  const facts = [
    { label: t('productDetail.fulfillmentType'), value: fulfillmentLabel.value },
    { label: t('productDetail.purchaseType'), value: purchaseLabel.value },
    { label: t('productDetail.stock'), value: productStockLabel.value },
  ]
  if (Number(product.value.min_purchase_quantity) > 1) {
    facts.push({ label: t('productDetail.minQuantity'), value: String(product.value.min_purchase_quantity) })
  }
  if (Number(product.value.max_purchase_quantity) > 0) {
    facts.push({ label: t('productDetail.maxQuantity'), value: String(product.value.max_purchase_quantity) })
  }
  return facts
})

const selectImage = (image: string) => {
  currentImage.value = image
  imageFailed.value = false
}
const onImageError = () => { imageFailed.value = true }
</script>

<template>
  <main class="glass-page glass-motion min-h-screen px-4 pb-16 pt-24 sm:px-6">
    <div class="mx-auto w-full max-w-6xl">
      <div v-if="loading" class="product-layout" aria-label="Loading product" aria-busy="true">
        <div class="gallery-skeleton glass-skeleton"></div>
        <GlassCard class="purchase-skeleton" aria-hidden="true">
          <div class="skeleton-line w-1/3"></div>
          <div class="skeleton-line mt-5 h-8 w-4/5"></div>
          <div class="skeleton-line mt-7 h-12 w-2/5"></div>
          <div class="skeleton-line mt-7 h-10 w-full"></div>
          <div class="skeleton-line mt-4 h-10 w-full"></div>
        </GlassCard>
      </div>

      <template v-else-if="product">
        <div class="mb-5 flex items-center justify-between gap-3">
          <RouterLink :to="backToListTo" class="back-link">
            <ArrowLeft :size="16" aria-hidden="true" />
            <span>{{ t('productDetail.backToProducts') }}</span>
          </RouterLink>
          <span class="text-xs text-[var(--glass-muted)]">{{ product.category?.name ? getLocalizedText(product.category.name) : '' }}</span>
        </div>

        <section class="product-layout" aria-label="Product purchase">
          <div class="min-w-0">
            <div class="gallery-frame">
              <div class="gallery-main">
                <img
                  v-if="currentImage && !imageFailed"
                  :src="currentImage"
                  :alt="getLocalizedText(product.title)"
                  class="gallery-image"
                  @error="onImageError"
                />
                <div v-else class="gallery-placeholder" aria-hidden="true">
                  {{ Array.from(getLocalizedText(product.title).trim())[0] || '•' }}
                </div>
              </div>
              <div v-if="images.length > 1" class="gallery-thumbs" aria-label="Product images">
                <button
                  v-for="(image, index) in images"
                  :key="image + index"
                  type="button"
                  class="gallery-thumb"
                  :class="{ 'is-selected': currentImage === image }"
                  :aria-label="getLocalizedText(product.title) + ' ' + (index + 1)"
                  :aria-pressed="currentImage === image"
                  @click="selectImage(image)"
                >
                  <img :src="image" alt="" loading="lazy" @error="($event.target as HTMLImageElement).style.visibility = 'hidden'" />
                </button>
              </div>
            </div>
          </div>

          <GlassCard class="purchase-card" level="2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="meta-chip" :class="product.fulfillment_type === 'auto' ? 'meta-chip--accent' : ''">
                <Zap v-if="product.fulfillment_type === 'auto'" :size="13" />
                <Clock3 v-else :size="13" />
                {{ fulfillmentLabel }}
              </span>
              <span class="meta-chip">
                <UserRound v-if="product.purchase_type === 'guest'" :size="13" />
                <Lock v-else :size="13" />
                {{ purchaseLabel }}
              </span>
              <span class="meta-chip" :class="productIsSoldOut ? 'meta-chip--danger' : 'meta-chip--success'">
                <span class="status-dot"></span>{{ productStockLabel }}
              </span>
            </div>

            <h1 class="mt-4 text-2xl font-semibold leading-tight tracking-tight sm:text-[30px]">
              {{ getLocalizedText(product.title) }}
            </h1>
            <p v-if="getLocalizedText(product.description)" class="mt-3 text-sm leading-relaxed text-[var(--glass-muted)]">
              {{ getLocalizedText(product.description) }}
            </p>

            <div class="price-row mt-6">
              <span class="price-value">{{ formatPrice(price.final, '') }}</span>
              <span class="price-currency">{{ siteCurrency }}</span>
              <span v-if="price.original" class="price-original">{{ formatPrice(price.original, siteCurrency) }}</span>
              <span v-if="priceKindLabel" class="meta-chip meta-chip--accent">{{ priceKindLabel }}</span>
            </div>

            <div v-if="price.saved" class="mt-2 text-xs text-[var(--glass-muted)]">
              {{ t('products.saveAmount') }} {{ formatPrice(price.saved, siteCurrency) }}
            </div>

            <div v-if="selectedSkuWholesaleRules.length" class="mt-5 rounded-[var(--glass-radius-md)] border border-[var(--glass-border)] p-3">
              <p class="mb-2 text-xs font-semibold text-[var(--glass-muted)]">{{ t('products.wholesaleRulesTitle') }}</p>
              <div class="flex flex-wrap gap-2">
                <span v-for="tier in selectedSkuWholesaleRules" :key="String(tier.sku_id || tier.sku_code || 'all') + tier.min_quantity" class="meta-chip meta-chip--success">
                  {{ formatWholesaleTier(tier) }}
                </span>
              </div>
            </div>

            <div v-if="hasPromotionRules(product)" class="mt-4 rounded-[var(--glass-radius-md)] border border-[var(--glass-border)] p-3">
              <p class="mb-2 text-xs font-semibold">{{ t('products.promotionRulesTitle') }}</p>
              <ul class="space-y-1 text-xs text-[var(--glass-muted)]">
                <li v-for="rule in getPromotionRules(product)" :key="rule.id">{{ formatPromotionRule(rule) }}</li>
              </ul>
            </div>

            <div v-if="activeSkus.length" class="mt-6">
              <div class="mb-3 flex items-center justify-between gap-3">
                <h2 class="text-sm font-semibold">{{ t('productDetail.skuTitle') }}</h2>
                <span class="text-xs text-[var(--glass-muted)]">{{ selectedSku ? skuDisplayText(selectedSku) : '' }}</span>
              </div>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="sku in activeSkus"
                  :key="sku.id"
                  type="button"
                  class="sku-chip"
                  :class="{
                    'sku-chip--selected': normalizeSkuId(sku.id) === selectedSkuId,
                    'sku-chip--disabled': !isSkuPurchasable(sku),
                  }"
                  :disabled="!isSkuPurchasable(sku)"
                  :aria-pressed="normalizeSkuId(sku.id) === selectedSkuId"
                  @click="selectedSkuId = normalizeSkuId(sku.id)"
                >
                  <span>{{ skuDisplayText(sku) }}</span>
                  <span class="sku-stock">{{ skuStockText(sku) }}</span>
                </button>
              </div>
              <p v-if="requiresSKUSelection" class="mt-2 text-xs text-[var(--glass-muted)]">{{ t('productDetail.skuRequired') }}</p>
            </div>

            <div class="mt-6 flex flex-wrap items-center justify-between gap-3">
              <span class="text-sm font-medium text-[var(--glass-muted)]">{{ t('productDetail.quantity') }}</span>
              <div class="quantity-control">
                <button type="button" class="quantity-button" :disabled="quantity <= quantityEffectiveMin" :aria-label="t('productDetail.quantity') + ' -'" @click="quantity = Math.max(quantityEffectiveMin, quantity - 1)">
                  <Minus :size="15" />
                </button>
                <input
                  :value="quantity"
                  class="quantity-input"
                  type="text"
                  inputmode="numeric"
                  :aria-label="t('productDetail.quantity')"
                  @change="handleQuantityInput($event)"
                  @keydown.enter.prevent="($event.target as HTMLInputElement)?.blur()"
                />
                <button type="button" class="quantity-button" :disabled="quantityEffectiveLimit !== null && quantity >= quantityEffectiveLimit" :aria-label="t('productDetail.quantity') + ' +'" @click="quantity = quantity + 1">
                  <Plus :size="15" />
                </button>
              </div>
            </div>

            <p v-if="cannotPurchaseReason" class="mt-3 text-sm text-[var(--glass-muted)]" role="status">{{ cannotPurchaseReason }}</p>
            <p v-if="purchaseWarning" class="mt-2 text-sm text-[var(--glass-muted)]" role="alert">{{ purchaseWarning }}</p>

            <div class="purchase-actions mt-6">
              <button v-if="requiresLogin" type="button" class="glass-button glass-button--primary" @click="goLogin">
                {{ t('productDetail.loginToBuy') }}
              </button>
              <template v-else>
                <button type="button" class="glass-button" :disabled="!canPurchase" @click="addToCart">
                  <ShoppingCart :size="16" />{{ t('productDetail.addToCart') }}
                </button>
                <button type="button" class="glass-button glass-button--primary" :disabled="!canPurchase" @click="buyNow">
                  {{ t('productDetail.buyNow') }}
                </button>
              </template>
            </div>

            <div class="mt-5 flex items-start gap-2 border-t border-[var(--glass-border)] pt-4 text-xs leading-relaxed text-[var(--glass-muted)]">
              <ShieldCheck :size="15" class="mt-0.5 shrink-0" />
              <span>{{ product.fulfillment_type === 'auto' ? t('atelier.assurance.autoDesc') : t('atelier.assurance.manualDesc') }}</span>
            </div>
          </GlassCard>
        </section>

        <GlassCard v-if="product.content || guideFacts.length" class="detail-card mt-5" level="1">
          <div class="detail-tabs" role="tablist" :aria-label="t('productDetail.details')">
            <button type="button" role="tab" class="detail-tab" :class="{ 'detail-tab--active': activeTab === 'details' }" :aria-selected="activeTab === 'details'" @click="activeTab = 'details'">
              {{ t('productDetail.details') }}
            </button>
            <button type="button" role="tab" class="detail-tab" :class="{ 'detail-tab--active': activeTab === 'guide' }" :aria-selected="activeTab === 'guide'" @click="activeTab = 'guide'">
              {{ t('productDetail.purchaseGuide') }}
            </button>
          </div>

          <div v-if="activeTab === 'details'" role="tabpanel" class="rich-content" v-html="processHtmlForDisplay(getLocalizedText(product.content))"></div>
          <div v-else role="tabpanel" class="guide-content">
            <p class="mb-4 text-sm leading-relaxed text-[var(--glass-muted)]">{{ t('productDetail.purchaseGuideHint') }}</p>
            <dl class="guide-facts">
              <div v-for="fact in guideFacts" :key="fact.label" class="guide-fact">
                <dt>{{ fact.label }}</dt><dd>{{ fact.value }}</dd>
              </div>
            </dl>
            <p v-if="!guideFacts.length" class="text-sm text-[var(--glass-muted)]">{{ t('productDetail.purchaseGuideEmpty') }}</p>
          </div>
        </GlassCard>

        <div class="mt-6 flex justify-start">
          <RouterLink :to="backToListTo" class="back-link">
            <ArrowLeft :size="16" />{{ t('productDetail.backToProducts') }}
          </RouterLink>
        </div>
      </template>

      <GlassCard v-else class="empty-state">
        <p class="text-base font-semibold">{{ t('productDetail.notFound') }}</p>
        <button type="button" class="glass-button glass-button--primary mt-4" @click="loadProduct">
          {{ t('errorBoundary.retry') }}
        </button>
      </GlassCard>
    </div>
  </main>
</template>

<style scoped>
.product-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(360px, .95fr);
  align-items: start;
  gap: clamp(16px, 2.5vw, 28px);
}
.gallery-frame {
  overflow: hidden;
  padding: 10px;
  border: 1px solid var(--glass-highlight, var(--glass-border));
  border-radius: var(--glass-radius-xl);
  background: var(--glass-surface);
  box-shadow: var(--glass-shadow-soft);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(1.35);
  backdrop-filter: blur(var(--glass-blur)) saturate(1.35);
}
.gallery-main {
  display: grid;
  aspect-ratio: 4 / 3;
  place-items: center;
  overflow: hidden;
  border-radius: calc(var(--glass-radius-lg) - 5px);
  background: var(--glass-surface-strong);
}
.gallery-image { width: 100%; height: 100%; object-fit: contain; }
.gallery-placeholder {
  display: grid; width: 100%; height: 100%; place-items: center;
  color: var(--glass-muted); font-size: clamp(64px, 12vw, 120px); font-weight: 700;
}
.gallery-thumbs { display: flex; gap: 9px; overflow-x: auto; padding: 12px 2px 2px; scrollbar-width: thin; }
.gallery-thumb {
  width: 64px; height: 64px; flex: 0 0 64px; overflow: hidden;
  border: 1px solid var(--glass-border); border-radius: var(--glass-radius-sm);
  background: var(--glass-surface-strong); opacity: .68; cursor: pointer;
}
.gallery-thumb.is-selected { border-color: var(--glass-accent); outline: 2px solid color-mix(in srgb, var(--glass-accent) 24%, transparent); opacity: 1; }
.gallery-thumb img { width: 100%; height: 100%; object-fit: cover; }
.purchase-card { min-width: 0; padding: clamp(20px, 3vw, 30px); }
.meta-chip {
  display: inline-flex; min-height: 26px; align-items: center; gap: 6px; padding: 3px 9px;
  border: 1px solid var(--glass-border); border-radius: 999px;
  color: var(--glass-muted); background: var(--glass-surface);
  font-size: 11px; font-weight: 600;
}
.meta-chip--accent { color: var(--glass-accent); border-color: color-mix(in srgb, var(--glass-accent) 28%, var(--glass-border)); }
.meta-chip--success { color: #16845b; }
.meta-chip--danger { color: #c34e58; }
.status-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.price-row { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; }
.price-value { font-size: clamp(32px, 5vw, 42px); line-height: 1; font-weight: 700; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
.price-currency { color: var(--glass-muted); font-size: 13px; font-weight: 600; }
.price-original { color: var(--glass-muted); font-size: 13px; text-decoration: line-through; }
.sku-chip {
  display: inline-flex; min-height: var(--glass-control-height, 36px); align-items: center; gap: 8px; padding: 0 13px;
  border: 1px solid var(--glass-border); border-radius: 999px; background: var(--glass-surface);
  color: var(--glass-ink); font-size: 12px; font-weight: 600; cursor: pointer; transition: background 160ms ease, border-color 160ms ease, color 160ms ease;
}
.sku-chip--selected { color: var(--glass-accent-ink); border-color: var(--glass-accent); background: var(--glass-accent); }
.sku-chip--disabled { cursor: not-allowed; opacity: .38; filter: grayscale(1); }
.sku-stock { font-size: 10px; font-weight: 500; opacity: .78; }
.quantity-control {
  display: inline-flex; height: var(--glass-control-height, 36px); align-items: center; gap: 3px;
  padding: 2px; border: 1px solid var(--glass-border); border-radius: 999px; background: var(--glass-surface);
}
.quantity-button { display: grid; width: 32px; height: 32px; place-items: center; border-radius: 50%; color: var(--glass-ink); }
.quantity-button:disabled { opacity: .28; cursor: not-allowed; }
.quantity-input { width: 42px; height: 32px; border: 0; outline: 0; background: transparent; color: var(--glass-ink); text-align: center; font-size: 13px; font-variant-numeric: tabular-nums; }
.purchase-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.glass-button {
  display: inline-flex; min-height: 44px; align-items: center; justify-content: center; gap: 8px; padding: 0 16px;
  border: 1px solid var(--glass-border); border-radius: 999px; background: var(--glass-surface);
  color: var(--glass-ink); font-size: 13px; font-weight: 650; cursor: pointer; transition: transform 160ms ease, opacity 160ms ease, background 160ms ease;
}
.glass-button--primary { border-color: var(--glass-accent); background: var(--glass-accent); color: var(--glass-accent-ink); }
.glass-button:disabled { opacity: .38; cursor: not-allowed; }
.back-link { display: inline-flex; min-height: 36px; align-items: center; gap: 7px; color: var(--glass-muted); font-size: 12px; font-weight: 600; }
.detail-card { padding: clamp(18px, 3vw, 30px); }
.detail-tabs { display: flex; width: fit-content; gap: 4px; margin-bottom: 22px; padding: 4px; border: 1px solid var(--glass-border); border-radius: 999px; background: var(--glass-surface); }
.detail-tab { min-height: 34px; padding: 0 15px; border-radius: 999px; color: var(--glass-muted); font-size: 12px; font-weight: 600; }
.detail-tab--active { color: var(--glass-accent-ink); background: var(--glass-accent); }
.rich-content { color: var(--glass-ink); font-size: 14px; line-height: 1.8; overflow-wrap: anywhere; }
.rich-content :deep(a) { color: var(--glass-accent); text-decoration: underline; text-underline-offset: 3px; }
.rich-content :deep(pre), .rich-content :deep(code) { border-radius: var(--glass-radius-sm); background: var(--glass-surface-strong); color: var(--glass-ink); }
.rich-content :deep(pre) { overflow-x: auto; padding: 14px; border: 1px solid var(--glass-border); }
.rich-content :deep(code) { padding: 2px 5px; }
.rich-content :deep(table) { display: block; max-width: 100%; overflow-x: auto; border-collapse: collapse; }
.rich-content :deep(th), .rich-content :deep(td) { padding: 8px 10px; border: 1px solid var(--glass-border); text-align: left; }
.rich-content :deep(th) { background: var(--glass-surface-strong); }
.rich-content :deep(img) { max-width: 100%; height: auto; border-radius: var(--glass-radius-sm); }
.guide-content { color: var(--glass-ink); }
.guide-facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.guide-fact { display: flex; flex-direction: column; gap: 5px; padding: 13px; border: 1px solid var(--glass-border); border-radius: var(--glass-radius-md); background: var(--glass-surface); }
.guide-fact dt { color: var(--glass-muted); font-size: 11px; }
.guide-fact dd { font-size: 13px; font-weight: 650; }
.empty-state { padding: 28px; }
.gallery-skeleton { aspect-ratio: 4 / 3; border-radius: var(--glass-radius-xl); }
.purchase-skeleton { padding: 28px; }
.skeleton-line { height: 12px; border-radius: 99px; background: var(--glass-skeleton-highlight); }
.glass-skeleton { background: linear-gradient(110deg, var(--glass-surface-strong) 8%, var(--glass-skeleton-highlight) 18%, var(--glass-surface-strong) 33%); background-size: 200% 100%; animation: glass-shimmer 1.5s linear infinite; }
@keyframes glass-shimmer { to { background-position-x: -200%; } }
@media (max-width: 767px) {
  .product-layout { grid-template-columns: minmax(0, 1fr); }
  .gallery-frame { padding: 7px; border-radius: var(--glass-radius-lg); }
  .gallery-main { aspect-ratio: 4 / 3; }
  .purchase-actions { grid-template-columns: 1fr; }
  .guide-facts { grid-template-columns: 1fr; }
}
@media (min-width: 768px) and (max-width: 1023px) {
  .product-layout { grid-template-columns: minmax(0, 1fr) minmax(320px, .95fr); }
}
@media (prefers-reduced-motion: reduce) {
  .sku-chip, .glass-button, .glass-skeleton { transition: none; animation: none; }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .gallery-frame { background: var(--glass-surface-strong); }
}
</style>
