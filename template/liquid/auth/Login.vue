<script setup lang="ts">
import { ref } from 'vue'
import { useRouter,useRoute } from 'vue-router'
import { userAuthAPI } from '../../../api'
import { useUserAuthStore } from '../../../stores/userAuth'
const router=useRouter(),route=useRoute(),auth=useUserAuthStore(),email=ref(''),password=ref(''),loading=ref(false),error=ref('')
async function login(){loading.value=true;error.value='';try{const r=await userAuthAPI.login({email:email.value,password:password.value});const d=r.data.data||r.data;if(d.token)auth.setToken?.(d.token);await router.push(String(route.query.redirect||'/me'))}catch(e){error.value=(e as Error).message}finally{loading.value=false}}
</script>
<template><main class="liquid-page liquid-narrow"><span class="liquid-eyebrow">WELCOME BACK</span><h1>Sign in</h1><form class="liquid-panel" @submit.prevent="login"><label>Email<input v-model="email" type="email" required autocomplete="email"></label><label>Password<input v-model="password" type="password" required autocomplete="current-password"></label><p v-if="error" class="liquid-error">{{error}}</p><button class="liquid-primary" :disabled="loading">{{loading?'Signing in…':'Sign in'}}</button><p>New here? <RouterLink to="/auth/register">Create an account</RouterLink></p></form></main></template>
