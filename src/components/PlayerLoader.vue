<script setup>
defineProps({
  label: { type: String, default: 'Загрузка' },
  compact: Boolean,
})

// Sync `animate-spin` (1s linear) to wall clock so remounting between stages never resets rotation.
const spinDelay = `-${Math.round(performance.now() % 1000)}ms`
</script>

<template>
  <div role="status" class="flex w-full flex-col items-center justify-center gap-3 text-center select-none">
    <svg
      viewBox="0 0 24 24"
      fill="none"
      class="shrink-0 motion-safe:animate-spin"
      :class="compact ? 'size-6' : 'size-8'"
      :style="{ animationDelay: spinDelay }"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="2.5" class="text-white/15" />
      <path
        d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        class="text-white"
      />
    </svg>
    <span class="text-sm font-medium text-muted">{{ label }}</span>
  </div>
</template>
