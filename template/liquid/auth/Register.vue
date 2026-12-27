<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { userAuthAPI } from '../../../api'
const router=useRouter(),email=ref(''),password=ref(''),code=ref(''),loading=ref(false),error=ref('')
async function register(){loading.value=true;error.value='';try{await userAuthAPI.register({email:email.value,password:password.value,verify_code:code.value});router.push('/auth/login')}catch(e){error.value=(e as Error).message}finally{loading.value=false}}
</script>
<template><main class="liquid-page liquid-narrow"><span class="liquid-eyebrow">JOIN US</span><h1>Create account</h1><form class="liquid-panel" @submit.prevent="register"><label>Email<input v-model="email" type="email" required></label><label>Verification code<input v-model="code" required></label><button type="button" class="liquid-secondary" @click="userAuthAPI.sendVerifyCode({email})">Send code</button><label>Password<input v-model="password" type="password" required minlength="8"></label><p v-if="error" class="liquid-error">{{error}}</p><button class="liquid-primary" :disabled="loading">Create account</button></form></main></template>
