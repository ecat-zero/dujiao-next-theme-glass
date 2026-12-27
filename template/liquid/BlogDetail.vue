<script setup lang="ts">
import {onMounted,ref,watch} from 'vue'
import {useRoute} from 'vue-router'
import {postAPI} from '../../api'
import {useAppStore} from '../../stores/app'
import {liquidText} from './liquid-utils'
const route=useRoute(),app=useAppStore(),post=ref<any>(null),error=ref('')
async function load(){try{const r=await postAPI.detail(String(route.params.slug));post.value=r.data.data||r.data}catch(e){error.value=(e as Error).message}}
onMounted(load);watch(()=>route.params.slug,load)
</script>
<template><main class="liquid-page liquid-narrow"><p class="liquid-eyebrow">JOURNAL / ARTICLE</p><p v-if="error" class="liquid-error">{{error}}</p><article v-if="post" class="liquid-panel"><h1>{{liquidText(post.title,app.locale)}}</h1><p>{{post.published_at}}</p><img v-if="post.cover" :src="post.cover" style="width:100%;border-radius:16px;margin:20px 0"><div class="liquid-rich" v-html="liquidText(post.content,app.locale)"></div></article></main></template>