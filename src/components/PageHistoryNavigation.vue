<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const canGoBack = ref(false)
const canGoForward = ref(false)

watch(() => route.fullPath, () => {
  const { back, forward } = router.options.history.state
  canGoBack.value = typeof back === 'string'
  canGoForward.value = typeof forward === 'string'
}, { immediate: true })
</script>

<template>
  <nav class="absolute top-1/2 left-2 flex -translate-y-1/2 gap-1 max-[769px]:hidden"
       aria-label="История переходов">
    <button type="button" class="history-button" aria-label="Назад" title="Назад"
            :disabled="!canGoBack" @click="router.back()">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
           stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
    </button>
    <button type="button" class="history-button" aria-label="Вперёд" title="Вперёд"
            :disabled="!canGoForward" @click="router.forward()">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
           stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m9 6 6 6-6 6" />
      </svg>
    </button>
  </nav>
</template>

<style scoped>
@reference "../styles.css";

.history-button {
  @apply grid size-9 place-items-center rounded-md text-white/85
         enabled:cursor-pointer enabled:hover:text-white disabled:text-white/25 motion-safe:transition-colors;
}
</style>
