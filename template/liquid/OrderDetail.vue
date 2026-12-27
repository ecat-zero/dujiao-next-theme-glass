<script setup lang="ts">
import { onMounted,ref } from 'vue'
import { useRoute } from 'vue-router'
import { userOrderAPI } from '../../api'
import { useAppStore } from '../../stores/app'
import { liquidMoney,liquidText } from './liquid-utils'
const route=useRoute(),app=useAppStore(),order=ref<any>(null),error=ref('')
onMounted(async()=>{try{const r=await userOrderAPI.detail(String(route.params.order_no));order.value=r.data.data||r.data}catch(e){error.value=(e as Error).message}})
</script>
<template><main class="liquid-page liquid-narrow"><span class="liquid-eyebrow">ORDER</span><h1>Order details</h1><p v-if="error" class="liquid-error">{{error}}</p><section v-if="order" class="liquid-panel"><h2>{{order.order_no}}</h2><p>Status: {{order.status}}</p><strong>{{liquidMoney(order.total_amount,order.currency||app.config?.currency,app.locale)}}</strong><div v-for="item in order.items||[]" :key="item.id" class="liquid-checkout-line">{{liquidText(item.product_title||item.title,app.locale)}} × {{item.quantity}}</div><button v-if="order.status==='pending_payment'" class="liquid-primary" @click="$router.push('/pay?order_no='+order.order_no)">Pay now</button></section></main></template>
