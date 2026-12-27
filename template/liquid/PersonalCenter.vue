<script setup lang="ts">
import { onMounted,ref } from 'vue'
import { useRouter } from 'vue-router'
import { userOrderAPI,userProfileAPI } from '../../api'
import { useUserAuthStore } from '../../stores/userAuth'
import { useAppStore } from '../../stores/app'
import { liquidMoney } from './liquid-utils'
const router=useRouter(),auth=useUserAuthStore(),app=useAppStore(),profile=ref<any>(null),orders=ref<any[]>([]),error=ref('')
onMounted(async()=>{try{const [u,o]=await Promise.all([userProfileAPI.current(),userOrderAPI.list({page:1,page_size:10})]);profile.value=u.data.data||u.data;orders.value=o.data.data||[]}catch(e){error.value=(e as Error).message}})
function logout(){auth.logout?.();router.push('/')}
</script>
<template><main class="liquid-page"><header class="liquid-page-head"><div><span class="liquid-eyebrow">ACCOUNT</span><h1>My account</h1><p>Profile and recent orders.</p></div><button class="liquid-secondary" @click="logout">Sign out</button></header><p v-if="error" class="liquid-error">{{error}}</p><section class="liquid-panel"><h2>{{profile?.nickname||profile?.email||'Member'}}</h2><p>{{profile?.email}}</p></section><section class="liquid-panel"><h2>Recent orders</h2><article v-for="o in orders" :key="o.order_no" class="liquid-checkout-line"><span>{{o.order_no}} · {{o.status}}</span><strong>{{liquidMoney(o.total_amount,o.currency||app.config?.currency,app.locale)}}</strong><button @click="router.push('/orders/'+o.order_no)">View</button></article><p v-if="!orders.length">No orders yet.</p></section></main></template>
