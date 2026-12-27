<script setup lang="ts">
import {ref} from 'vue'
import {useUserAuthStore} from '../../../stores/userAuth'
const auth=useUserAuthStore(),email=ref(''),code=ref(''),password=ref(''),message=ref(''),error=ref('')
async function send(){try{await auth.sendVerifyCode({email:email.value,purpose:'reset_password'});message.value='Verification code sent.'}catch(e){error.value=(e as Error).message}}
async function reset(){try{await auth.forgotPassword({email:email.value,verify_code:code.value,new_password:password.value});message.value='Password updated.'}catch(e){error.value=(e as Error).message}}
</script>
<template><main class="liquid-page liquid-narrow"><span class="liquid-eyebrow">ACCOUNT RECOVERY</span><h1>Reset password</h1><section class="liquid-panel"><label>Email<input v-model="email" type="email"></label><button class="liquid-secondary" @click="send">Send code</button><label>Verification code<input v-model="code"></label><label>New password<input v-model="password" type="password"></label><p v-if="message">{{message}}</p><p v-if="error" class="liquid-error">{{error}}</p><button class="liquid-primary" @click="reset">Reset password</button></section></main></template>