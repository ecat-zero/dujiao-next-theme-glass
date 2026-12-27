<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { getFirstImageUrl, getImageUrl } from '../utils/image'
import { useLocalized, useProductLabels } from '../composables/useProduct'

const props = defineProps<{ product: any }>()
const { t } = useI18n()
const emit = defineEmits<{ open: [slug: string] }>()

const { getLocalizedText, siteCurrency, formatPrice } = useLocalized()
const {
  isSoldOut,
  getStockStatusLabel,
  hasPromotionPrice,
  getPromotionPriceAmount,
  getCardExclusivePrice,
} = useProductLabels()

const title = computed(() => getLocalizedText(props.product?.title))
const soldOut = computed(() => isSoldOut(props.product))
const exclusivePrice = computed(() => getCardExclusivePrice(props.product))
const discounted = computed(() => exclusivePrice.value !== null || hasPromotionPrice(props.product))
const amount = computed(() => {
  if (exclusivePrice.value !== null) return exclusivePrice.value
  if (hasPromotionPrice(props.product)) return getPromotionPriceAmount(props.product)
  return props.product?.price_amount
})
const displayPrice = computed(() => formatPrice(amount.value, ''))
const originalPrice = computed(() => formatPrice(props.product?.price_amount, ''))
const stockLabel = computed(() => getStockStatusLabel(props.product))
const cover = computed(() => {
  const primary = getFirstImageUrl(props.product?.images)
  if (primary) return primary
  const icon = props.product?.category?.icon
  return icon ? getImageUrl(icon) : ''
})
const imageFailed = ref(false)
watch(cover, () => { imageFailed.value = false })
const monogram = computed(() => Array.from(title.value.trim())[0] ?? '')
const open = () => {
  const slug = String(props.product?.slug ?? '').trim()
  if (slug) emit('open', slug)
}
</script>

<template>
  <article
    class="glass-product glass-motion"
    :class="{ 'is-sold-out': soldOut }"
    role="link"
    tabindex="0"
    @click="open"
    @keydown.enter.prevent="open"
  >
    <div class="glass-product__cover">
      <img
        v-if="cover && !imageFailed"
        :src="cover"
        :alt="title"
        loading="lazy"
        decoding="async"
        @error="imageFailed = true"
      />
      <span v-else class="glass-product__monogram" aria-hidden="true">{{ monogram }}</span>
      <span class="glass-product__stock" :class="{ 'is-unavailable': soldOut }">
        {{ stockLabel }}
      </span>
    </div>

    <div class="glass-product__body">
      <h3 class="glass-product__title" :title="title">{{ title }}</h3>
      <div class="glass-product__footer">
        <div class="glass-product__price">
          <span v-if="discounted" class="glass-product__original">{{ originalPrice }}</span>
          <span class="glass-product__amount">{{ displayPrice }}</span>
          <span v-if="siteCurrency" class="glass-product__currency">{{ siteCurrency }}</span>
        </div>
        <button type="button" class="glass-product__action" :disabled="soldOut" @click.stop="open">
          {{ t('common.viewDetails') }}
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.glass-product {
  position: relative;
  isolation: isolate;
  display: flex;
  min-width: 0;
  height: 100%;
  flex-direction: column;
  padding: 7px;
  color: var(--glass-ink);
  background: var(--glass-surface);
  border: 1px solid var(--glass-border);
  border-radius: var(--glass-radius-lg);
  box-shadow: var(--glass-shadow-soft);
  -webkit-backdrop-filter:
    blur(var(--glass-blur))
    saturate(var(--glass-saturate))
    brightness(var(--glass-brightness));
  backdrop-filter:
    blur(var(--glass-blur))
    saturate(var(--glass-saturate))
    brightness(var(--glass-brightness));
  cursor: pointer;
  transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
}
.glass-product::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  border-radius: inherit;
  background: linear-gradient(
    145deg,
    rgb(255 255 255 / 30%),
    transparent 35%,
    transparent 75%,
    rgb(255 255 255 / 5%)
  );
}
.glass-product__cover,
.glass-product__body {
  position: relative;
  z-index: 1;
}
.glass-product__cover {
  display: grid;
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  place-items: center;
  color: var(--glass-muted);
  background: var(--glass-surface-inner);
  border: 1px solid var(--glass-border);
  border-radius: var(--glass-radius-md);
}
.glass-product__cover img { width: 100%; height: 100%; object-fit: cover; }
.glass-product__monogram { color: var(--glass-muted); font-size: 38px; font-weight: 750; }
.glass-product__stock {
  position: absolute;
  top: 9px;
  right: 9px;
  max-width: calc(100% - 18px);
  overflow: hidden;
  padding: 3px 9px;
  color: var(--glass-accent-ink);
  background: var(--glass-accent);
  border: 1px solid var(--glass-highlight);
  border-radius: 999px;
  font-size: 11px;
  font-weight: 650;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.glass-product__stock.is-unavailable {
  color: var(--glass-ink);
  background: var(--glass-surface-strong);
}
.glass-product__body {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  padding: 11px 5px 5px;
  background: transparent;
}
.glass-product__title {
  display: -webkit-box;
  min-height: 2.7em;
  overflow: hidden;
  color: var(--glass-ink);
  font-size: 14px;
  font-weight: 650;
  line-height: 1.35;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
.glass-product__footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 12px;
}
.glass-product__price {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 5px;
  font-variant-numeric: tabular-nums;
}
.glass-product__original {
  width: 100%;
  color: var(--glass-muted);
  font-size: 10px;
  text-decoration: line-through;
}
.glass-product__amount {
  overflow: hidden;
  color: var(--glass-ink);
  font-size: 18px;
  font-weight: 750;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.glass-product__currency { color: var(--glass-muted); font-size: 10px; font-weight: 600; }
.glass-product__action {
  display: inline-flex;
  height: var(--glass-control-height);
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  padding: 0 12px;
  color: var(--glass-accent-ink);
  background: var(--glass-accent);
  border: 1px solid var(--glass-highlight);
  border-radius: 999px;
  font-size: 12px;
  font-weight: 650;
  cursor: pointer;
}
.glass-product__action:disabled { opacity: .45; cursor: not-allowed; }
.glass-product.is-sold-out .glass-product__stock { opacity: .85; }
/* Compact storefront row on phones, retaining the full card layout on wider screens. */
@media (max-width: 639px) {
  .glass-product { min-height: 112px; flex-direction: row; align-items: stretch; gap: 12px; padding: 8px; border-radius: 20px; }
  .glass-product__cover { width: 88px; min-width: 88px; height: 88px; aspect-ratio: 1; align-self: center; }
  .glass-product__stock { top: auto; right: auto; bottom: 5px; left: 5px; max-width: calc(100% - 10px); padding: 2px 7px; font-size: 10px; }
  .glass-product__body { min-width: 0; padding: 7px 4px 5px 0; }
  .glass-product__title { min-height: 0; padding-right: 2px; font-size: 14px; }
  .glass-product__footer { align-items: center; padding-top: 8px; }
  .glass-product__amount { font-size: 17px; color: var(--glass-price, #d34f67); }
  .glass-product__action { height: 29px; padding-inline: 10px; font-size: 11px; }
}
@media (hover: hover) {
  .glass-product:hover {
    transform: translateY(-3px);
    border-color: var(--glass-highlight);
    box-shadow: var(--glass-shadow-floating);
  }
}
.dark .glass-product { border-color: var(--glass-rim, var(--glass-border)); }
.dark .glass-product::before {
  background: linear-gradient(
    135deg,
    rgb(255 255 255 / 16%),
    transparent 38%,
    transparent 72%,
    rgb(129 140 248 / 9%)
  );
}
@media (prefers-reduced-motion: reduce) {
  .glass-product { transition: none; }
  .glass-product:hover { transform: none; }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass-product { background: var(--glass-surface-strong); }
}
</style>
