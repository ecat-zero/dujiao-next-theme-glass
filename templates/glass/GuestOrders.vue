<template>
  <div class="glass-guest-orders">
    <div class="mx-auto w-full max-w-[1180px] px-4 pb-16 pt-8 md:px-6 md:pt-10">
      <div class="mb-6">
        <h1 class="mb-1 flex items-center gap-3 text-[28px] font-bold tracking-tight">
          <ClipboardList class="h-8 w-8 opacity-70" />
          {{ t('guestOrders.title') }}
        </h1>
        <p class="text-sm text-muted-foreground">{{ t('guestOrders.subtitle') }}</p>
      </div>

      <div class="glass-guest-panel mb-8 rounded-[22px] p-5 md:p-6">
        <div v-if="hasSavedAuth" class="mb-4 flex flex-col gap-3 rounded-2xl bg-secondary/40 px-4 py-3 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <span>{{ t('guestOrders.savedHint', { email: savedAuth.email || '-' }) }}</span>
          <Button type="button" variant="link" class="h-auto p-0 text-xs font-normal text-muted-foreground hover:text-foreground" @click="clearSaved">
            {{ t('guestOrders.clearSaved') }}
          </Button>
        </div>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-4">
          <Input v-model="email" type="email" class="glass-guest-input h-11" :placeholder="t('guestOrders.emailPlaceholder')" />
          <Input v-model="orderPassword" type="password" class="glass-guest-input h-11" :placeholder="t('guestOrders.passwordPlaceholder')" />
          <Input v-model="orderNo" type="text" class="glass-guest-input h-11" :placeholder="t('guestOrders.orderNoPlaceholder')" />
          <Button @click="handleSearch" :disabled="loading" class="glass-guest-submit h-11 rounded-full px-6 font-semibold">
            <Search class="h-4 w-4" />
            {{ loading ? t('guestOrders.searching') : t('guestOrders.search') }}
          </Button>
        </div>
        <p class="mt-3 text-xs text-muted-foreground">{{ t('guestOrders.tip') }}</p>
        <Alert v-if="error" variant="destructive" class="mt-4">
          <AlertDescription>{{ error }}</AlertDescription>
        </Alert>
      </div>

      <EmptyState v-if="orders.length === 0 && !loading" icon="order" :description="emptyMessage" />

      <div v-else class="space-y-4">
        <div v-for="order in orders" :key="order.order_no" class="glass-guest-panel flex flex-col gap-4 rounded-[22px] p-5 md:flex-row md:items-center md:justify-between md:p-6">
          <div>
            <div class="text-xs text-muted-foreground">{{ t('orders.orderNo') }}：{{ order.order_no }}</div>
            <div class="mt-1 text-lg font-bold text-foreground">{{ formatMoney(order.total_amount, order.currency) }}</div>
            <div v-if="hasDiscount(order)" class="mt-1 text-xs text-muted-foreground">
              <span v-if="hasDiscountAmount(order.discount_amount)" class="text-rose-600 dark:text-rose-300">
                {{ t('orderDetail.couponDiscountLabel') }}：{{ formatDiscountMoney(order.discount_amount, order.currency) }}
              </span>
              <span v-if="hasDiscountAmount(order.promotion_discount_amount)" class="ml-2 text-rose-600 dark:text-rose-300">
                {{ t('orderDetail.promotionDiscountLabel') }}：{{ formatDiscountMoney(order.promotion_discount_amount, order.currency) }}
              </span>
            </div>
            <div class="mt-1 text-xs text-muted-foreground">{{ formatDate(order.created_at) }}</div>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <Badge :variant="statusVariant(order.status)" size="sm">{{ statusLabel(order.status) }}</Badge>
            <RouterLink :to="{ name: 'guest-order-detail', params: { order_no: order.order_no } }" :class="buttonVariants({ variant: 'outline', size: 'sm' })">
              <Eye class="h-4 w-4 opacity-60" />
              {{ t('guestOrders.viewDetails') }}
            </RouterLink>
            <Button v-if="order.status === 'pending_payment'" as-child size="sm" class="glass-guest-submit rounded-full font-semibold">
              <router-link :to="`/pay?guest=1&order_no=${order.order_no}`">
                <CreditCard class="h-4 w-4" />
                {{ t('guestOrders.payNow') }}
              </router-link>
            </Button>
          </div>
        </div>
      </div>

      <PaginationNav :current-page="pagination.page" :total-pages="pagination.total_page" :loading="loading" @change-page="changePage" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ClipboardList, Search, Eye, CreditCard } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import EmptyState from '../components/EmptyState.vue'
import PaginationNav from '../components/PaginationNav.vue'
import { useGuestOrders } from '../composables/useGuestOrders'

const { t } = useI18n()

const {
  savedAuth, email, orderPassword, orderNo, loading, error, orders, pagination,
  hasSavedAuth, clearSaved, handleSearch, emptyMessage, changePage,
  statusLabel, statusVariant, formatMoney, formatDiscountMoney, hasDiscountAmount, hasDiscount, formatDate,
} = useGuestOrders()
</script>

<style scoped>
.glass-guest-orders {
  min-height: 100%;
  color: hsl(var(--foreground));
}
.glass-guest-panel {
  border: 1px solid hsl(var(--border) / 0.58);
  background: hsl(var(--card) / 0.68);
  box-shadow: 0 12px 36px hsl(220 30% 20% / 0.07), inset 0 1px 0 hsl(0 0% 100% / 0.62);
  backdrop-filter: blur(22px) saturate(165%);
  -webkit-backdrop-filter: blur(22px) saturate(165%);
}
.glass-guest-input {
  border-color: hsl(var(--border) / 0.72);
  background: hsl(var(--background) / 0.52);
  backdrop-filter: blur(12px);
}
.glass-guest-submit {
  border: 1px solid hsl(var(--foreground) / 0.12);
  background: hsl(var(--foreground));
  color: hsl(var(--background));
  box-shadow: 0 5px 16px hsl(220 30% 20% / 0.12), inset 0 1px 0 hsl(0 0% 100% / 0.18);
  transition: transform 180ms ease, box-shadow 180ms ease, opacity 180ms ease;
}
.glass-guest-submit:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 22px hsl(220 30% 20% / 0.17), inset 0 1px 0 hsl(0 0% 100% / 0.2);
}
.glass-guest-submit:disabled {
  cursor: not-allowed;
  opacity: 0.58;
}
:global(.dark) .glass-guest-panel {
  background: hsl(var(--card) / 0.58);
  box-shadow: 0 14px 38px hsl(0 0% 0% / 0.2), inset 0 1px 0 hsl(0 0% 100% / 0.07);
}
:global(.dark) .glass-guest-input {
  background: hsl(var(--background) / 0.48);
}
@media (prefers-reduced-motion: reduce) {
  .glass-guest-submit { transition: none; }
}
</style>
