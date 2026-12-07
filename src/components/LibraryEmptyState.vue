<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, required: true },
})
</script>

<template>
  <div class="library-empty flex flex-col items-center px-5 py-12 text-center">
    <div class="library-empty-icon mb-5 text-muted" aria-hidden="true">
      <slot name="icon" />
    </div>
    <p class="mb-2.5 text-lg/normal font-bold">{{ title }}</p>
    <p class="max-w-[400px] text-sm/normal text-muted">{{ description }}</p>
    <div v-if="$slots.actions" class="mt-6 flex flex-wrap justify-center gap-3.5">
      <slot name="actions" />
    </div>
  </div>
</template>
