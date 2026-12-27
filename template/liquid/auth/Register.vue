<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserAuthStore } from '../../../stores/userAuth'
const router=useRouter(),auth=useUserAuthStore(),email=ref(''),password=ref(''),code=ref(''),loading=ref(false),sending=ref(false),error=ref('')
async function sendCode(){sending.value=true;error.value='';try{await auth.sendVerifyCode({email:email.value})}catch(e){error.value=(e as Error).message}finally{sending.value=false}}
async function register(){loading.value=true;error.value='';try{await auth.register({email:email.value,password:password.value,verify_code:code.value});router.push('/me')}catch(e){error.value=(e as Error).message}finally{loading.value=false}}
</script>
<template><main class="liquid-page liquid-narrow"><span class="liquid-eyebrow">JOIN US</span><h1>Create account</h1><form class="liquid-panel" @submit.prevent="register"><label>Email<input v-model="email" type="email" required></label><label>Verification code<div class="liquid-code-field"><input v-model="code" required><button type="button" class="liquid-secondary" :disabled="sending||!email" @click="sendCode">{{sending?'Sending…':'Send code'}}</button></div></label><label>Password<input v-model="password" type="password" required minlength="8"></label><p v-if="error" class="liquid-error">{{error}}</p><button class="liquid-primary" :disabled="loading">{{loading?'Creating…':'Create account'}}</button></form></main></template>
