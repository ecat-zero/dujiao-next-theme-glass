<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../../stores/app'
import { getImageUrl } from '../../utils/image'
import './liquid.css'

interface LiquidMenuItem { label: string; to?: string; href?: string; action?: () => void }
const props=withDefaults(defineProps<{menuItems?:LiquidMenuItem[]}>(),{menuItems:()=>[]})
const router=useRouter(),app=useAppStore(),menuOpen=ref(false)
const brandSiteName=computed(()=>String(app.config?.brand?.site_name||'Dujiao-Next'))
const brandLogo=computed(()=>{const raw=String(app.config?.brand?.site_logo||'').trim();return raw?getImageUrl(raw):''})
function activate(item:LiquidMenuItem){
 menuOpen.value=false
 if(item.action){item.action();return}
 if(item.href){window.open(item.href,'_blank','noopener');return}
 if(item.to)void router.push(item.to)
}
function goOrders(){menuOpen.value=false;void router.push('/guest/orders')}
onMounted(()=>document.body.classList.add('liquid-tokens'))
onUnmounted(()=>document.body.classList.remove('liquid-tokens'))
</script>

<template>
<div class="liquid-scope liquid-layout">
 <header class="liquid-header">
  <RouterLink to="/" class="liquid-brand" aria-label="Home">
   <img v-if="brandLogo" :src="brandLogo" :alt="brandSiteName">
   <span v-else class="liquid-brand__mark">{{Array.from(brandSiteName)[0]||'D'}}</span>
   <strong>{{brandSiteName}}</strong>
  </RouterLink>
  <nav class="liquid-header__links" aria-label="Main navigation">
   <button type="button" class="liquid-order-link" @click="goOrders">查询订单</button>
   <button v-for="(item,index) in props.menuItems.slice(0,3)" :key="index" type="button" @click="activate(item)">{{item.label}}</button>
  </nav>
  <div class="liquid-header__actions">
   <button type="button" class="liquid-order-mobile" @click="goOrders">查询订单</button>
   <button type="button" class="liquid-menu-toggle" :aria-expanded="menuOpen" aria-label="Toggle menu" @click="menuOpen=!menuOpen"><span></span><span></span></button>
  </div>
  <nav v-if="menuOpen" class="liquid-menu-popover" aria-label="More navigation">
   <button v-for="(item,index) in props.menuItems" :key="index" type="button" @click="activate(item)">{{item.label}}<span>↗</span></button>
   <button type="button" @click="goOrders">查询订单<span>↗</span></button>
  </nav>
 </header>
 <div class="liquid-layout__content"><slot /></div>
</div>
</template>
