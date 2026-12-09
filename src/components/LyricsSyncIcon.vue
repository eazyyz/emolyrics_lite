<script setup>
defineProps({
  type: { type: String, default: 'plain' },
})
</script>

<template>
  <svg class="block size-[17px] shrink-0 fill-none stroke-current stroke-[1.7]" viewBox="0 0 24 24" aria-hidden="true">
    <template v-if="type === 'richsync'">
      <path d="M3 6h4m2 0h6m3 0h3M3 12h6m3 0h9M3 18h18" opacity=".42" />
      <path d="M3 6h4m2 0h6M3 12h6" />
    </template>
    <template v-else-if="type === 'lrc'">
      <path d="M3 6h18M3 18h14" opacity=".42" />
      <path d="M3 12h18" />
    </template>
    <path v-else d="M3 6h18M3 12h14M3 18h16" />
  </svg>
</template>
