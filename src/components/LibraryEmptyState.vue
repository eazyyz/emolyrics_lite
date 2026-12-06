<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, required: true },
})
</script>

<template>
  <div class="library-empty">
    <div class="library-empty-icon" aria-hidden="true">
      <slot name="icon" />
    </div>
    <p class="library-empty-title">{{ title }}</p>
    <p class="library-empty-description">{{ description }}</p>
    <div v-if="$slots.actions" class="library-actions">
      <slot name="actions" />
    </div>
  </div>
</template>
