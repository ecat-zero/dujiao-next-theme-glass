<script setup lang="ts">
import { onMounted,ref } from 'vue'
import { useRoute,useRouter } from 'vue-router'
import { paymentAPI,guestOrderAPI } from '../../api'
const route=useRoute(),router=useRouter(),loading=ref(true),error=ref(''),payment=ref<any>(null)
onMounted(async()=>{try{const orderNo=String(route.query.order_no||'');const params:any={order_no:orderNo};if(route.query.guest==='1'){params.email=String(route.query.email||'');params.order_password=String(route.query.password||'');const r=await guestOrderAPI.latestPayment(params);payment.value=r.data.data||r.data}else{const r=await paymentAPI.latest(params);payment.value=r.data.data||r.data}}catch(e){error.value=(e as Error).message}finally{loading.value=false}})
function pay(){const url=payment.value?.payment_url||payment.value?.pay_url;if(url)window.location.href=url}
</script>
<template><main class="liquid-page liquid-narrow"><span class="liquid-eyebrow">PAYMENT</span><h1>Complete payment</h1><div v-if="loading" class="liquid-state">Loading payment…</div><div v-else-if="error" class="liquid-error">{{error}}</div><section v-else class="liquid-panel"><p>Order: {{route.query.order_no}}</p><p>{{payment?.status||'Payment pending'}}</p><button v-if="payment?.payment_url||payment?.pay_url" class="liquid-primary" @click="pay">Continue to payment</button><button class="liquid-secondary" @click="router.push('/')">Back to store</button></section></main></template>
