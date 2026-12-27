<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { bannerAPI, categoryAPI, productAPI } from '../../api'
import { useAppStore } from '../../stores/app'
import { getFirstImageUrl, getImageUrl } from '../../utils/image'

interface LiquidAnnouncement { title?: any; content?: any; type?: string; version?: string }

const router=useRouter(), {t}=useI18n(), app=useAppStore()
const siteCurrency=computed(()=>String(app.config?.currency||'CNY').toUpperCase())
const getLocalizedText=(value:any):string=>{
 if(typeof value==='string')return value
 if(!value||typeof value!=='object')return ''
 return String(value[app.locale]||value['zh-CN']||value['en-US']||'')
}
const formatPrice=(value:any):string=>{
 if(value===null||value===undefined||value==='')return '-'
 const number=Number(value)
 return Number.isFinite(number)?number.toFixed(2):String(value)
}
const hasPromotionPrice=(p:any)=>Number.isFinite(Number(p?.price_amount))&&Number.isFinite(Number(p?.promotion_price_amount))&&Number(p.promotion_price_amount)>=0&&Number(p.promotion_price_amount)<Number(p.price_amount)
const getPromotionPriceAmount=(p:any)=>p?.promotion_price_amount
const isSoldOut=(p:any)=>Boolean(p?.is_sold_out||p?.stock_status==='out_of_stock')
const getStockStatusLabel=(p:any)=>{
 const status=p?.stock_status
 if(status==='unlimited')return t('products.stockStatus.unlimited')
 if(status==='out_of_stock')return t('products.stockStatus.outOfStock')
 if(status==='low_stock')return t('products.stockStatus.lowStock')
 return t('products.stockStatus.inStock')
}
const brandDescription=computed(()=>getLocalizedText(app.config?.brand?.site_description))
const contact=computed(()=>app.config?.contact||{})
const banners=ref<any[]>([]), bannerIndex=ref(0), categories=ref<any[]>([])
const activeCategory=ref<number|null>(null), products=ref<any[]>([]), loading=ref(true)
const announcement=ref<LiquidAnnouncement|null>(null), announcementOpen=ref(false)
const failedImages=ref<Record<string,boolean>>({})
const currentBanner=computed(()=>banners.value[bannerIndex.value]??null)
const announcementText=computed(()=>String(getLocalizedText(announcement.value?.content)||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim())
const contacts=computed(()=>[
{name:'Telegram',value:contact.value?.telegram,href:contact.value?.telegram?(String(contact.value.telegram).startsWith('http')?contact.value.telegram:'https://t.me/'+String(contact.value.telegram).replace(/^@/,'')):''},
{name:'WhatsApp',value:contact.value?.whatsapp,href:contact.value?.whatsapp},
{name:'Email',value:contact.value?.email,href:contact.value?.email?(String(contact.value.email).startsWith('mailto:')?contact.value.email:'mailto:'+contact.value.email):''},
{name:'Support',value:contact.value?.support_url,href:contact.value?.support_url},
].filter(x=>Boolean(x.value)))
async function refreshProducts(){
 loading.value=true
 try{const params:Record<string,number>={page:1,page_size:30};if(activeCategory.value!==null)params.category_id=activeCategory.value
 const response=await productAPI.list(params);products.value=Array.isArray(response.data.data)?response.data.data:[]}
 catch(error){products.value=[];console.error('Liquid products could not be loaded',error)}
 finally{loading.value=false}
}
async function filterBy(id:number|null){if(activeCategory.value===id)return;activeCategory.value=id;await refreshProducts()}
function imageOf(p:any){return getFirstImageUrl(p?.images)||(p?.category?.icon?getImageUrl(p.category.icon):'')}
function priceOf(p:any){return hasPromotionPrice(p)?getPromotionPriceAmount(p):p?.price_amount}
function visitProduct(p:any){const slug=String(p?.slug||'').trim();if(slug)void router.push('/products/'+slug)}
function visitBanner(){const b=currentBanner.value,target=String(b?.link_value||'').trim();if(!target||b?.link_type==='none')return;if(b?.link_type==='external'||/^https?:\/\//i.test(target))window.open(target,b?.open_in_new_tab?'_blank':'_self','noopener');else void router.push(target)}
let rotation:ReturnType<typeof setInterval>|undefined
onMounted(async()=>{
 await app.loadConfig();announcement.value=(app.config?.announcement as LiquidAnnouncement|undefined)||null
 const [b,c]=await Promise.allSettled([bannerAPI.list({position:'home_hero',limit:5}),categoryAPI.list()])
 if(b.status==='fulfilled')banners.value=b.value.data.data||[]
 if(c.status==='fulfilled')categories.value=c.value.data.data||[]
 await refreshProducts()
 if(banners.value.length>1&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)rotation=setInterval(()=>bannerIndex.value=(bannerIndex.value+1)%banners.value.length,6000)
})
onUnmounted(()=>{if(rotation)clearInterval(rotation)})
</script>

<template>
<main class="liquid-home">
 <section v-if="currentBanner" class="liquid-hero">
  <img v-if="currentBanner.image||currentBanner.mobile_image" :src="getImageUrl(currentBanner.image||currentBanner.mobile_image)" alt="" class="liquid-hero__image">
  <div class="liquid-hero__veil"></div><div class="liquid-hero__content"><span class="liquid-eyebrow">WELCOME</span>
   <h1>{{getLocalizedText(currentBanner.title)}}</h1><p v-if="currentBanner.subtitle">{{getLocalizedText(currentBanner.subtitle)}}</p>
   <button v-if="currentBanner.link_value&&currentBanner.link_type!=='none'" class="liquid-primary" @click="visitBanner">{{t('common.viewDetails')}}</button>
  </div>
  <div v-if="banners.length>1" class="liquid-hero__pagination"><button v-for="(_,i) in banners" :key="i" :class="{'is-current':i===bannerIndex}" :aria-label="'Banner '+(i+1)" @click="bannerIndex=i"></button></div>
 </section>
 <section v-if="brandDescription||announcement||contacts.length" class="liquid-info">
  <div class="liquid-info__copy"><span class="liquid-eyebrow">AT A GLANCE</span><p v-if="brandDescription">{{brandDescription}}</p><p v-else-if="announcementText">{{announcementText}}</p>
   <div v-if="announcement" class="liquid-info__notice"><strong>{{getLocalizedText(announcement.title)}}</strong><button @click="announcementOpen=true">{{t('common.viewDetails')}} ↗</button></div>
  </div>
  <nav v-if="contacts.length" class="liquid-contacts"><a v-for="item in contacts" :key="item.name" :href="item.href" target="_blank" rel="noopener noreferrer"><span>{{item.name}}</span><b>{{item.value}}</b><span>↗</span></a></nav>
 </section>
 <section class="liquid-catalog">
  <header class="liquid-catalog__heading"><div><span class="liquid-eyebrow">THE COLLECTION</span><h2>{{t('products.title')}}</h2></div><span class="liquid-count">{{products.length}} ITEMS</span></header>
  <nav class="liquid-filters" :aria-label="t('products.categoryLabel')"><button :class="{'is-selected':activeCategory===null}" @click="filterBy(null)">{{t('products.allCategories')}}</button><button v-for="cat in categories" :key="cat.id" :class="{'is-selected':activeCategory===cat.id}" @click="filterBy(cat.id)">{{getLocalizedText(cat.name)}}</button></nav>
  <div v-if="loading" class="liquid-product-list"><div v-for="n in 6" :key="n" class="liquid-product liquid-product--loading"><span></span><i></i><b></b></div></div>
  <div v-else-if="products.length" class="liquid-product-list">
   <article v-for="p in products" :key="p.id" class="liquid-product" role="link" tabindex="0" @click="visitProduct(p)" @keydown.enter.prevent="visitProduct(p)">
    <div class="liquid-product__visual"><img v-if="imageOf(p)&&!failedImages[String(p.id)]" :src="imageOf(p)" :alt="getLocalizedText(p.title)" loading="lazy" @error="failedImages[String(p.id)]=true"><span v-else>{{Array.from(String(getLocalizedText(p.title)||'•'))[0]}}</span></div>
    <div class="liquid-product__details"><h3>{{getLocalizedText(p.title)}}</h3><p>{{p.subtitle||''}}</p><div class="liquid-product__price"><del v-if="priceOf(p)!==p.price_amount">{{formatPrice(p.price_amount,'')}}</del><strong>{{formatPrice(priceOf(p),'')}}</strong><small>{{siteCurrency}}</small></div></div>
    <div class="liquid-product__availability" :class="{'is-unavailable':isSoldOut(p)}"><span class="liquid-stock-dot"></span>{{getStockStatusLabel(p)}}</div><span class="liquid-product__arrow">↗</span>
   </article>
  </div>
  <div v-else class="liquid-empty"><span>✳</span><p>{{t('products.noProducts')}}</p></div>
 </section>
 <footer class="liquid-footnote"><span>LIQUID GLASS STOREFRONT</span><span>CRAFTED FOR CLARITY</span></footer>
 <div v-if="announcementOpen&&announcement" class="liquid-dialog-backdrop" @click.self="announcementOpen=false"><section class="liquid-dialog" role="dialog" aria-modal="true"><button class="liquid-dialog__close" @click="announcementOpen=false">×</button><span class="liquid-eyebrow">STORE NOTICE</span><h2>{{getLocalizedText(announcement.title)}}</h2><div class="liquid-dialog__body" v-html="getLocalizedText(announcement.content)"></div></section></div>
</main>
</template>