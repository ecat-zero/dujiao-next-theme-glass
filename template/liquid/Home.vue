<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const router=useRouter()
const searchText=ref('')
const banners=ref([
 {title:'发现值得拥有的好物',subtitle:'精选数字商品与优质服务，让每一次选择都简单安心。',image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1800&q=85',link_value:'/products',link_type:'internal'},
 {title:'数字生活，一站拥有',subtitle:'精选会员权益、软件工具与热门数字商品。',image:'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1800&q=85',link_value:'/products',link_type:'internal'},
 {title:'好商品，清晰选购',subtitle:'分类浏览、快速搜索，轻松找到你需要的商品。',image:'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1800&q=85',link_value:'/products',link_type:'internal'}
])
const bannerIndex=ref(0)
const currentBanner=computed(()=>banners.value[bannerIndex.value]??null)
const brands=ref([
 {id:'all',name:'全部',count:30,mark:''},
 {id:'ChatGPT',name:'ChatGPT',count:11,mark:'◎'},
 {id:'Claude',name:'Claude',count:8,mark:'✳'},
 {id:'Gemini',name:'Gemini',count:6,mark:'✦'},
 {id:'其他',name:'其他',count:5,mark:'◈'}
])
const productTypes=ref([
 {id:'all',name:'全部类型'},
 {id:'account_recharge',name:'账号充值'},
 {id:'finished_account',name:'成品账号'},
 {id:'proxy_ip',name:'代理 IP'}
])
const activeBrand=ref('all')
const activeType=ref('all')
const announcement=ref({title:'商城公告',content:'欢迎来到我们的数字商品商城！当前首页展示为模拟数据，商品、价格及库存仅用于页面预览，不代表真实在售状态。'})
const failedImages=ref<Record<string,boolean>>({})
const products=ref([
 {id:101,category_id:2,brand:'ChatGPT',type:'account_recharge',title:'影音会员月卡',subtitle:'畅享高清影视内容',price_amount:25,promotion_price_amount:18,stock_status:'in_stock',image:'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=700&q=80',tag:'限时优惠'},
 {id:102,category_id:2,brand:'Claude',type:'account_recharge',title:'音乐会员月卡',subtitle:'高品质音乐与无损音质',price_amount:18,promotion_price_amount:15,stock_status:'in_stock',image:'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=700&q=80',tag:'热门'},
 {id:103,category_id:3,brand:'ChatGPT',type:'finished_account',title:'效率办公软件',subtitle:'提升日常工作效率',price_amount:39,promotion_price_amount:null,stock_status:'in_stock',image:'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=700&q=80',tag:'实用工具'},
 {id:104,category_id:4,brand:'Gemini',type:'proxy_ip',title:'游戏点券礼包',subtitle:'热门游戏数字充值',price_amount:50,promotion_price_amount:45,stock_status:'in_stock',image:'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=700&q=80',tag:'热销'},
 {id:105,category_id:5,brand:'Claude',type:'finished_account',title:'云存储空间',subtitle:'安全存储你的重要文件',price_amount:30,promotion_price_amount:null,stock_status:'in_stock',image:'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=700&q=80',tag:'便捷'},
 {id:106,category_id:3,brand:'ChatGPT',type:'finished_account',title:'设计素材合集',subtitle:'精选创作资源与模板',price_amount:29,promotion_price_amount:22,stock_status:'in_stock',image:'https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=700&q=80',tag:'精选'},
 {id:107,category_id:2,brand:'Gemini',type:'account_recharge',title:'学习平台会员',subtitle:'课程资源随时学习',price_amount:49,promotion_price_amount:null,stock_status:'in_stock',image:'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=700&q=80',tag:'会员'},
 {id:108,category_id:4,brand:'其他',type:'proxy_ip',title:'游戏数字礼包',subtitle:'热门游戏专属福利',price_amount:68,promotion_price_amount:58,stock_status:'in_stock',image:'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=700&q=80',tag:'优惠'}
])
const filteredProducts=computed(()=>products.value.filter(p=>(activeBrand.value==='all'||p.brand===activeBrand.value)&&(activeType.value==='all'||p.type===activeType.value)&&(!searchText.value.trim()||String(p.title+' '+p.subtitle+' '+(p.brand||'')).toLowerCase().includes(searchText.value.trim().toLowerCase()))))
const announcementText=computed(()=>announcement.value.content)
function getLocalizedText(value:any):string{return typeof value==='string'?value:String(value?.['zh-CN']||value?.['en-US']||'')}
function formatPrice(value:any):string{return Number(value).toFixed(2)}
function hasPromotionPrice(p:any):boolean{return p.promotion_price_amount!==null&&Number(p.promotion_price_amount)<Number(p.price_amount)}
function priceOf(p:any):number{return hasPromotionPrice(p)?p.promotion_price_amount:p.price_amount}
function isSoldOut(p:any):boolean{return p.stock_status==='out_of_stock'}
function getStockStatusLabel(p:any):string{return isSoldOut(p)?'暂时缺货':'现货可售'}
function imageOf(p:any):string{return p.image||''}
function visitProduct(p:any){void router.push('/products')}
function visitBanner(){void router.push('/products')}
function filterBrand(id:string){activeBrand.value=id}
function filterType(id:string){activeType.value=id}
let rotation:ReturnType<typeof setInterval>|undefined
onMounted(()=>{rotation=setInterval(()=>bannerIndex.value=(bannerIndex.value+1)%banners.value.length,6500)})
onUnmounted(()=>{if(rotation)clearInterval(rotation)})
</script>

<template>
<main class="liquid-home">
 <section v-if="currentBanner" class="liquid-hero">
  <img :src="currentBanner.image" alt="" class="liquid-hero__image">
  <div class="liquid-hero__veil"></div><div class="liquid-hero__content">
   <h1>{{currentBanner.title}}</h1><p>{{currentBanner.subtitle}}</p>
   <button class="liquid-primary" @click="visitBanner">浏览商品</button>
  </div>
  <div class="liquid-hero__pagination"><button v-for="(_,i) in banners" :key="i" :class="{'is-current':i===bannerIndex}" :aria-label="'Banner '+(i+1)" @click="bannerIndex=i"></button></div>
 </section>
 <section class="liquid-info">
  <h2 class="liquid-info__title">{{announcement.title}}</h2>
  <div class="liquid-info__divider"></div>
  <div class="liquid-info__content">{{announcementText}}</div>
 </section>
 <section class="liquid-catalog">
  <header class="liquid-catalog__heading"><div><span class="liquid-eyebrow">THE COLLECTION</span><h2>精选商品</h2></div><span class="liquid-count">{{filteredProducts.length}} 件商品</span></header>
  <label class="liquid-search liquid-home-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7.2"/><path d="m16.2 16.2 5 5"/></svg><input v-model="searchText" type="search" placeholder="搜索商品" aria-label="搜索商品"><button v-if="searchText" type="button" aria-label="清空搜索" @click="searchText=''">×</button></label>
  <nav class="liquid-brand-filters" aria-label="品牌分类"><button v-for="brand in brands" :key="brand.id" :class="{'is-selected':activeBrand===brand.id}" @click="filterBrand(brand.id)"><span v-if="brand.mark" class="liquid-brand-mark" :class="'is-'+brand.id.toLowerCase()">{{brand.mark}}</span><strong>{{brand.name}}</strong><span class="liquid-brand-count">{{brand.count}}</span></button></nav>
  <nav class="liquid-type-filters" aria-label="商品类型"><button v-for="type in productTypes" :key="type.id" :class="{'is-selected':activeType===type.id}" @click="filterType(type.id)">{{type.name}}</button></nav>
  <div v-if="filteredProducts.length" class="liquid-product-grid">
   <article v-for="p in filteredProducts" :key="p.id" class="liquid-product liquid-home-product" role="link" tabindex="0" @click="visitProduct(p)" @keydown.enter.prevent="visitProduct(p)">
    <div class="liquid-product__media"><img v-if="imageOf(p)&&!failedImages[String(p.id)]" :src="imageOf(p)" :alt="p.title" loading="lazy" @error="failedImages[String(p.id)]=true"><span v-else>{{Array.from(String(p.title))[0]}}</span><b v-if="p.tag" class="liquid-product-tag">{{p.tag}}</b></div>
    <div class="liquid-product__body"><h3>{{p.title}}</h3><p>{{p.subtitle}}</p><div class="liquid-product__price"><del v-if="hasPromotionPrice(p)">¥{{formatPrice(p.price_amount)}}</del><strong>¥{{formatPrice(priceOf(p))}}</strong></div><span class="liquid-product-stock">{{getStockStatusLabel(p)}}</span></div>
   </article>
  </div>
  <div v-else class="liquid-empty"><span>⌕</span><p>没有找到相关商品，试试其他关键词。</p></div>
 </section>
 <footer class="liquid-footnote"><span>LIQUID GLASS STOREFRONT</span><span>MOCK DATA PREVIEW</span></footer>
</main>
</template>