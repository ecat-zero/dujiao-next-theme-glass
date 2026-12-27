<script setup lang="ts">
import { computed,onMounted,ref,watch } from 'vue'
import { useRoute,useRouter } from 'vue-router'
import { productAPI } from '../../api'
import { useAppStore } from '../../stores/app'
import { getFirstImageUrl,getImageUrl } from '../../utils/image'
import { liquidMoney,liquidText } from './liquid-utils'
const route=useRoute(),router=useRouter(),app=useAppStore(),product=ref<any>(null),loading=ref(true),quantity=ref(1),selectedSku=ref<any>(null),notice=ref('')
const locale=computed(()=>app.locale||'zh-CN'),currency=computed(()=>app.config?.currency||'CNY'),name=computed(()=>liquidText(product.value?.title,locale.value)),image=computed(()=>getFirstImageUrl(product.value?.images)||getImageUrl(product.value?.cover||''))
const skus=computed(()=>product.value?.skus||product.value?.sku_list||[])
const price=computed(()=>selectedSku.value?.price_amount??product.value?.promotion_price_amount??product.value?.price_amount)
async function load(){loading.value=true;try{const r=await productAPI.detail(String(route.params.slug));product.value=r.data.data||r.data;selectedSku.value=skus.value[0]||null}catch(e){product.value=null;notice((e as Error).message)}finally{loading.value=false}}
function add(){if(!product.value)return;const storageKey='liquid-cart-v1';const cart=JSON.parse(localStorage.getItem(storageKey)||'[]');const sku=selectedSku.value;const id=String(product.value.id)+':'+String(sku?.id||'');const found=cart.find((x:any)=>x.key===id);if(found)found.quantity+=quantity.value;else cart.push({key:id,product_id:product.value.id,slug:product.value.slug,title:product.value.title,image:image.value,price_amount:price.value,currency:currency.value,sku_id:sku?.id,sku_name:sku?.name||sku?.title,quantity:quantity.value});localStorage.setItem(storageKey,JSON.stringify(cart));notice('Added to cart');}
watch(()=>route.params.slug,load);onMounted(load)
</script>
<template><main class="liquid-page"><div v-if="loading" class="liquid-state">Loading…</div><div v-else-if="product" class="liquid-detail"><div class="liquid-detail__image"><img v-if="image" :src="image" :alt="name"><span v-else>✳</span></div><section class="liquid-detail__info"><span class="liquid-eyebrow">PRODUCT / {{product.fulfillment_type||'DIGITAL'}}</span><h1>{{name}}</h1><p class="liquid-detail__description">{{liquidText(product.description,locale)}}</p><strong class="liquid-detail__price">{{liquidMoney(price,currency,locale)}}</strong><div v-if="skus.length" class="liquid-skus"><button v-for="sku in skus" :key="sku.id" :class="{active:selectedSku?.id===sku.id}" @click="selectedSku=sku">{{liquidText(sku.name||sku.title,locale)}}</button></div><div class="liquid-buy"><input v-model.number="quantity" type="number" min="1" max="99"><button class="liquid-primary" :disabled="product.stock_status==='out_of_stock'" @click="add">Add to cart</button><button class="liquid-secondary" @click="router.push('/cart')">View cart</button></div><p v-if="notice" class="liquid-feedback">{{notice}}</p><div class="liquid-rich" v-html="liquidText(product.content||product.detail,locale)"></div></section></div><div v-else class="liquid-state">Product unavailable.</div></main></template>
