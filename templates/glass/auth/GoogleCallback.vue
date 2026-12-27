<template>
  <div class="min-h-[50vh] flex items-center justify-center px-6 py-12 text-center">
    <div v-if="loading" class="text-sm text-muted-foreground">
      {{ t('auth.googleCallback.processing') }}
    </div>
    <div v-else-if="errMsg" class="space-y-3">
      <p class="text-sm text-red-500">{{ errMsg }}</p>
      <RouterLink
        :to="retryPath"
        class="inline-flex min-h-10 items-center justify-center rounded-full border border-white/50 bg-white/35 px-5 text-sm font-medium text-foreground shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-white/70 hover:bg-white/55 hover:shadow-md dark:border-white/15 dark:bg-white/10 dark:hover:bg-white/15"
      >
        {{ t('auth.googleCallback.back') }}
      </RouterLink>
    </div>
    <InviteCodeDialog @success="continueAfterLogin" @cancel="cancelInvite" />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import InviteCodeDialog from '../../components/InviteCodeDialog.vue'
import { useGoogleRedirectCallback } from '../../composables/useGoogleRedirectCallback'

const { t } = useI18n()
const { loading, errMsg, retryPath, continueAfterLogin, cancelInvite } = useGoogleRedirectCallback()
</script>
