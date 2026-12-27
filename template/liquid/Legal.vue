<script setup lang="ts">
import {computed,onMounted} from 'vue'
import {useRoute} from 'vue-router'
import {useAppStore} from '../../stores/app'
import {liquidText} from './liquid-utils'
const route=useRoute(),app=useAppStore();onMounted(()=>app.loadConfig());const type=computed(()=>String(route.path).includes('privacy')?'privacy':'terms'),content=computed(()=>type.value==='privacy'?app.config?.legal?.privacy_policy:app.config?.legal?.terms_of_service)
</script>
<template><main class="liquid-page liquid-narrow"><span class="liquid-eyebrow">INFORMATION</span><h1>{{type==='privacy'?'Privacy policy':'Terms of service'}}</h1><article class="liquid-panel liquid-rich" v-html="liquidText(content,app.locale)"></article></main></template>