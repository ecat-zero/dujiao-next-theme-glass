<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useFooterConfig } from '../../composables/useFooterConfig'
import GlassNavbar, { type GlassMenuItem } from '../../components/GlassNavbar.vue'
import './liquid.css'

const props = withDefaults(defineProps<{
  menuItems?: GlassMenuItem[]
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
