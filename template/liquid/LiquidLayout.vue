 <script setup lang="ts">
import { computed,onMounted,onUnmounted,ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../../stores/app'
import { useUserAuthStore } from '../../stores/userAuth'
import { getImageUrl } from '../../utils/image'
import { Menu } from 'lucide-vue-next'
import './liquid.css'
const router=useRouter(),app=useAppStore(),auth=useUserAuthStore(),menuOpen=ref(false)
const brandSiteName='dujiao-next'
const brandLogo=computed(()=>{const raw=String(app.config?.brand?.site_logo||'').trim();return raw?getImageUrl(raw):''})
const links=[{label:'首页',to:'/'},{label:'商品',to:'/products'},{label:'购物车',to:'/cart'},{label:'订单查询',to:'/guest/orders'}]
function go(to:string){menuOpen.value=false;void router.push(to)}
onMounted(()=>document.body.classList.add('liquid-tokens'))
onUnmounted(()=>document.body.classList.remove('liquid-tokens'))
</script>
<template><div class="liquid-scope liquid-layout"><header class="liquid-header"><RouterLink to="/" class="liquid-brand"><img v-if="brandLogo" :src="brandLogo" :alt="brandSiteName"><span v-else class="liquid-brand__mark">D</span><strong>{{brandSiteName}}</strong></RouterLink><div class="liquid-header__actions"><button class="liquid-order-link" @click="go('/guest/orders')">查询订单</button><button class="liquid-menu-toggle" :aria-expanded="menuOpen" :aria-label="menuOpen ? '关闭菜单' : '打开菜单'" @click="menuOpen=!menuOpen"><Menu :size="21" :stroke-width="1.8" /></button></div><nav v-if="menuOpen" class="liquid-menu-popover"><button v-for="item in links" :key="item.to" @click="go(item.to)">{{item.label}}<span>↗</span></button><button @click="go(auth.isAuthenticated?'/me':'/auth/login')">{{auth.isAuthenticated?'会员中心':'登录 / 注册'}}<span>↗</span></button></nav></header><div class="liquid-layout__content"><slot /></div><footer class="liquid-footer"><span>© {{new Date().getFullYear()}} {{brandSiteName}}</span><nav><RouterLink to="/about">关于</RouterLink><RouterLink to="/terms">服务条款</RouterLink><RouterLink to="/privacy">隐私政策</RouterLink></nav></footer></div></template>
