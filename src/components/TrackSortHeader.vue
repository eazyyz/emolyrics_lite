<script setup>
defineProps({
  label: { type: String, required: true },
  direction: { type: String, default: null },
})
defineEmits(['sort'])
</script>

<template>
  <button
    type="button"
    class="inline-flex min-h-8 cursor-pointer items-center justify-center gap-1 rounded-[3px] border-0
           bg-transparent p-0 tracking-[inherit] uppercase whitespace-nowrap motion-safe:transition-colors
           hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
    :class="direction ? 'text-white' : 'text-inherit'"
    :aria-label="`${label}: ${direction === 'desc' ? 'вернуть исходный порядок' : direction === 'asc' ? 'сортировать по убыванию' : 'сортировать по возрастанию'}`"
    :aria-pressed="Boolean(direction)"
    @click="$emit('sort')"
  >
    <slot>{{ label }}</slot>
    <svg
      v-if="direction"
      class="shrink-0"
      :class="{ 'rotate-180': direction === 'desc' }"
      width="12"
      height="12"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M8 13V3M4 7l4-4 4 4" />
    </svg>
  </button>
</template>
