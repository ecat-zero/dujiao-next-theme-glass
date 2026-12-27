<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { categoryAPI, productAPI } from '../../api'
import { useAppStore } from '../../stores/app'
import { getFirstImageUrl, getImageUrl } from '../../utils/image'
import { liquidMoney, liquidText } from './liquid-utils'
const route=useRoute(),router=useRouter(),app=useAppStore()
const products=ref<any[]>([]),categories=ref<any[]>([]),loading=ref(false),keyword=ref(String(route.query.q||'')),page=ref(Math.max(1,Number(route.query.page)||1)),total=ref(0)
const currency=computed(()=>app.config?.currency||'CNY'),locale=computed(()=>app.locale||'zh-CN'),activeCategory=computed(()=>String(route.params.slug||''))
const title=(p:any)=>liquidText(p.title,locale.value),image=(p:any)=>getFirstImageUrl(p.images)||getImageUrl(p.cover||'')
async function load(){loading.value=true;try{const c=await categoryAPI.list();categories.value=c.data.data||[];const params:any={page:page.value,page_size:24};if(keyword.value.trim())params.keyword=keyword.value.trim();if(activeCategory.value){const found=categories.value.find((x:any)=>x.slug===activeCategory.value);if(found)params.category_id=found.id}const r=await productAPI.list(params);products.value=r.data.data||[];total.value=r.data.pagination?.total||products.value.length}catch(e){console.error(e);products.value=[]}finally{loading.value=false}}
function search(){page.value=1;void router.replace({query:{...route.query,q:keyword.value||undefined,page:undefined}});void load()}
function open(p:any){if(p.slug)void router.push('/products/'+p.slug)}
watch(()=>route.params.slug,()=>{page.value=1;void load()})
onMounted(load)
</script>
<template><main class="liquid-page"><header class="liquid-page-head"><div><span class="liquid-eyebrow">DISCOVER</span><h1>{{ $t('nav.products') }}</h1><p>Find the right digital product for your needs.</p></div><form class="liquid-search" @submit.prevent="search"><input v-model="keyword" :placeholder="$t('common.search')"><button>⌕</button></form></header>
<nav class="liquid-chips"><button :class="{active:!activeCategory}" @click="router.push('/products')">All products</button><button v-for="c in categories" :key="c.id" :class="{active:activeCategory===c.slug}" @click="router.push('/categories/'+c.slug)">{{liquidText(c.name,locale)}}</button></nav>
<div v-if="loading" class="liquid-state">Loading products…</div><div v-else-if="!products.length" class="liquid-state">No products found.</div>
<div v-else class="liquid-product-grid"><article v-for="p in products" :key="p.id" class="liquid-product" @click="open(p)"><div class="liquid-product__media"><img v-if="image(p)" :src="image(p)" :alt="title(p)"><span v-else>✳</span><i v-if="p.stock_status==='out_of_stock'">Sold out</i></div><div class="liquid-product__body"><small>{{liquidText(p.category?.name,locale)}}</small><h2>{{title(p)}}</h2><div class="liquid-product__price">{{liquidMoney(p.promotion_price_amount??p.price_amount,currency,locale)}}</div></div></article></div>
<footer v-if="total>24" class="liquid-pagination"><button :disabled="page<=1" @click="page--;load()">Previous</button><span>{{page}}</span><button :disabled="page*24>=total" @click="page++;load()">Next</button></footer></main></template>
