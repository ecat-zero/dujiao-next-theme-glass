<script setup lang="ts">
import { computed,onMounted,ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../../stores/app'
import { liquidMoney,liquidText } from './liquid-utils'
const router=useRouter(),app=useAppStore(),items=ref<any[]>([]),currency=computed(()=>app.config?.currency||'CNY'),locale=computed(()=>app.locale||'zh-CN')
function read(){items.value=JSON.parse(localStorage.getItem('liquid-cart-v1')||'[]')}
function save(){localStorage.setItem('liquid-cart-v1',JSON.stringify(items.value))}
function remove(i:number){items.value.splice(i,1);save()}
const total=computed(()=>items.value.reduce((s,x)=>s+Number(x.price_amount||0)*Number(x.quantity||1),0))
onMounted(read)
</script>
<template><main class="liquid-page"><header class="liquid-page-head"><div><span class="liquid-eyebrow">YOUR SELECTION</span><h1>Shopping cart</h1><p>Review your items before checkout.</p></div></header><div v-if="!items.length" class="liquid-state">Your cart is empty. <button class="liquid-secondary" @click="router.push('/products')">Explore products</button></div><div v-else class="liquid-cart"><section class="liquid-cart-list"><article v-for="(item,i) in items" :key="item.key" class="liquid-cart-item"><img v-if="item.image" :src="item.image"><div class="liquid-cart-item__main"><h2>{{liquidText(item.title,locale)}}</h2><small>{{item.sku_name||'Digital product'}}</small><strong>{{liquidMoney(item.price_amount,currency,locale)}}</strong></div><input v-model.number="item.quantity" type="number" min="1" max="99" @change="save"><button class="liquid-icon-button" @click="remove(i)">×</button></article></section><aside class="liquid-summary"><span>Subtotal</span><strong>{{liquidMoney(total,currency,locale)}}</strong><button class="liquid-primary" @click="router.push('/checkout')">Continue to checkout</button></aside></div></main></template>
