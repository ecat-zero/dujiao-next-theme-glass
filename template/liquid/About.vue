<script setup lang="ts">
import {computed,onMounted} from 'vue'
import {useAppStore} from '../../stores/app'
import {liquidText} from './liquid-utils'
const app=useAppStore();onMounted(()=>app.loadConfig());const brand=computed(()=>app.config?.brand||{}),contact=computed(()=>app.config?.contact||{})
</script>
<template><main class="liquid-page liquid-narrow"><span class="liquid-eyebrow">OUR STORY</span><h1>{{brand.site_name||'About us'}}</h1><section class="liquid-panel"><p class="liquid-rich">{{liquidText(brand.site_description,app.locale)}}</p><h2>Get in touch</h2><p v-for="(value,key) in contact" :key="key" class="liquid-checkout-line"><span>{{key}}</span><a :href="String(value).startsWith('http')?String(value):'mailto:'+value">{{value}}</a></p></section></main></template>