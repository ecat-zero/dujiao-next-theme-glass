<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useFooterConfig } from '../../composables/useFooterConfig'
import GlassNavbar from '../../components/GlassNavbar.vue'
import './liquid.css'

interface LiquidMenuItem { label: string; to?: string; href?: string; action?: () => void }

const props = withDefaults(defineProps<{
  menuItems?: LiquidMenuItem[]
}>(), {
  menuItems: () => [],
})

const { brandSiteName, brandLogo } = useFooterConfig()

onMounted(() => document.body.classList.add('liquid-tokens'))
onUnmounted(() => document.body.classList.remove('liquid-tokens'))
</script>

<template>
  <div class="liquid-scope liquid-layout">
    <GlassNavbar
      :brand-name="brandSiteName"
      :brand-icon="brandLogo"
      order-query-to="/guest/orders"
      order-query-label="查询订单"
      :menu-items="props.menuItems"
    />
    <div class="liquid-layout__content">
      <slot />
    </div>
  </div>
</template>
