<script setup lang="ts">
import { onMounted,ref } from 'vue'
import { useRoute } from 'vue-router'
import { guestOrderAPI } from '../../api'
import { useAppStore } from '../../stores/app'
import { liquidMoney,liquidText } from './liquid-utils'
const route=useRoute(),app=useAppStore(),email=ref(String(route.query.email||'')),password=ref(String(route.query.password||'')),orderNo=ref(String(route.params.order_no||route.query.order_no||'')),order=ref<any>(null),loading=ref(false),error=ref('')
async function lookup(){loading.value=true;error.value='';try{const r=await guestOrderAPI.detail(orderNo.value,{email:email.value,order_password:password.value});order.value=r.data.data||r.data}catch(e){error.value=(e as Error).message;order.value=null}finally{loading.value=false}}
onMounted(()=>{if(orderNo.value&&email.value&&password.value)lookup()})
</script>
<template><main class="liquid-page liquid-narrow"><span class="liquid-eyebrow">ORDER TRACKING</span><h1>Guest order</h1><section class="liquid-panel"><label>Order number<input v-model="orderNo"></label><label>Email<input v-model="email" type="email"></label><label>Order password<input v-model="password" type="password"></label><button class="liquid-primary" :disabled="loading" @click="lookup">Find order</button><p v-if="error" class="liquid-error">{{error}}</p></section><section v-if="order" class="liquid-panel"><h2>{{order.order_no}}</h2><p>Status: {{order.status}}</p><strong>{{liquidMoney(order.total_amount,order.currency||app.config?.currency,app.locale)}}</strong><div v-for="item in order.items||[]" :key="item.id" class="liquid-checkout-line">{{liquidText(item.product_title||item.title,app.locale)}} × {{item.quantity}}</div></section></main></template>
