<script setup lang="ts">
import {ref} from 'vue'
import {guestOrderAPI} from '../../api'
import {liquidMoney} from './liquid-utils'
const email=ref(''),password=ref(''),orders=ref<any[]>([]),error=ref(''),loading=ref(false)
async function search(){loading.value=true;error.value='';try{const r=await guestOrderAPI.list({email:email.value,order_password:password.value});orders.value=r.data.data||[]}catch(e){error.value=(e as Error).message;orders.value=[]}finally{loading.value=false}}
</script>
<template><main class="liquid-page liquid-narrow"><span class="liquid-eyebrow">ORDER HISTORY</span><h1>Find your orders</h1><form class="liquid-panel" @submit.prevent="search"><label>Email<input v-model="email" type="email" required></label><label>Order password<input v-model="password" type="password" required></label><p v-if="error" class="liquid-error">{{error}}</p><button class="liquid-primary" :disabled="loading">{{loading?'Searching…':'Search orders'}}</button></form><section v-if="orders.length" class="liquid-panel"><article v-for="o in orders" :key="o.order_no" class="liquid-checkout-line"><div><strong>{{o.order_no}}</strong><small>{{o.status}}</small></div><strong>{{liquidMoney(o.total_amount,o.currency)}}</strong><RouterLink :to="{path:'/guest/orders/'+o.order_no,query:{email,password}}">Details ↗</RouterLink></article></section></main></template>