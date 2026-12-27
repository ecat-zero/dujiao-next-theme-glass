<script setup lang="ts">
import {computed,onMounted} from 'vue'
import {useAppStore} from '../../stores/app'
import {liquidText} from './liquid-utils'
const app=useAppStore();onMounted(()=>app.loadConfig());const notice=computed(()=>app.config?.announcement||{})
</script>
<template><main class="liquid-page liquid-narrow"><span class="liquid-eyebrow">ANNOUNCEMENT</span><h1>{{liquidText(notice.title,app.locale)||'Store notice'}}</h1><article class="liquid-panel liquid-rich" v-html="liquidText(notice.content,app.locale)"></article></main></template>