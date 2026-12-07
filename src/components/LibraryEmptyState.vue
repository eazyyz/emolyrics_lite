<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, required: true },
  inlineOnDesktop: Boolean,
})
</script>

<template>
  <div
    class="library-empty flex flex-col items-center px-5 py-12 text-center"
    :class="inlineOnDesktop
      ? 'min-[769px]:flex-row min-[769px]:gap-3 min-[769px]:rounded-xl min-[769px]:border min-[769px]:border-divider min-[769px]:text-left'
      : 'min-[769px]:py-8'"
  >
    <div v-if="$slots.icon" class="library-empty-icon mb-5 text-muted"
         :class="inlineOnDesktop ? 'min-[769px]:shrink-0' : 'min-[769px]:hidden'" aria-hidden="true">
      <slot name="icon" />
    </div>
    <div>
      <p class="mb-2.5 text-lg/normal font-bold" :class="{ 'min-[769px]:mb-1 min-[769px]:text-sm': inlineOnDesktop }">
        {{ title }}
      </p>
      <p class="max-w-[400px] text-sm/normal text-muted" :class="{ 'min-[769px]:max-w-none': inlineOnDesktop }">
        {{ description }}
      </p>
    </div>
    <div v-if="$slots.actions" class="mt-6 flex flex-wrap justify-center gap-3.5 min-[769px]:mt-4 min-[769px]:gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
