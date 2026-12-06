<script setup>
defineProps({
  title: { type: String, required: true },
  label: { type: String, required: true },
  description: { type: String, required: true },
})
</script>

<template>
  <header class="library-header">
    <div class="library-cover" aria-hidden="true">
      <slot name="icon" />
    </div>
    <div class="library-header-copy">
      <p class="library-label">{{ label }}</p>
      <h1 class="library-title">{{ title }}</h1>
      <p class="library-description">{{ description }}</p>
    </div>
  </header>
</template>
