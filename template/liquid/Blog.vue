<script setup lang="ts">
import {onMounted,ref} from 'vue'
import {postAPI} from '../../api'
import {useAppStore} from '../../stores/app'
import {liquidText} from './liquid-utils'
const app=useAppStore(),posts=ref<any[]>([]),loading=ref(true)
onMounted(async()=>{try{const r=await postAPI.list({page:1,page_size:24});posts.value=r.data.data||[]}catch(e){console.error(e)}finally{loading.value=false}})
</script>
<template><main class="liquid-page"><header class="liquid-page-head"><div><span class="liquid-eyebrow">JOURNAL</span><h1>Stories & updates</h1><p>Notes, product guides and announcements.</p></div></header><div v-if="loading" class="liquid-state">Loading…</div><div v-else class="liquid-product-grid"><article v-for="p in posts" :key="p.id" class="liquid-product"><RouterLink :to="'/blog/'+p.slug"><div class="liquid-product__media"><img v-if="p.cover" :src="p.cover" :alt="liquidText(p.title,app.locale)"></div><div class="liquid-product__body"><small>{{p.published_at||''}}</small><h2>{{liquidText(p.title,app.locale)}}</h2><p>{{liquidText(p.summary,app.locale)}}</p></div></RouterLink></article></div></main></template>