<script setup>
import { CircleAlert, LoaderCircle } from '@lucide/vue'

defineProps({
  loading: Boolean,
  error: { type: String, default: '' },
})

defineEmits(['retry'])
</script>

<template>
  <template v-if="loading">
    <slot name="loading">
      <p role="status" class="flex items-center gap-3 rounded-xl border border-divider bg-surface p-4 text-muted">
        <LoaderCircle :size="20" class="shrink-0 motion-safe:animate-spin" aria-hidden="true" />
        Загрузка…
      </p>
    </slot>
  </template>
  <div v-else-if="error" class="grid justify-items-start gap-3 rounded-xl border border-divider bg-surface p-4">
    <p role="alert" class="flex items-center gap-3">
      <CircleAlert :size="20" class="shrink-0 text-muted" aria-hidden="true" />
      {{ error }}
    </p>
    <button type="button" class="control-action" @click="$emit('retry')">Повторить</button>
  </div>
  <slot v-else />
</template>
