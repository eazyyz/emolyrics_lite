<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, required: true },
  inlineOnDesktop: Boolean,
})
</script>

<template>
  <div
    class="flex flex-col items-center px-5 text-center"
    :class="inlineOnDesktop
      ? 'py-[26px] desktop:flex-row desktop:gap-3 desktop:rounded-xl desktop:border desktop:border-divider desktop:py-3.5 desktop:text-left'
      : 'py-12 desktop:py-8'"
  >
    <div
      v-if="$slots.icon"
      class="text-muted"
      :class="inlineOnDesktop ? 'mb-[18px] desktop:mb-0 desktop:shrink-0' : 'mb-5 desktop:hidden'"
      aria-hidden="true"
    >
      <slot name="icon" />
    </div>
    <div>
      <p class="mb-2.5 text-lg/normal font-bold" :class="{ 'desktop:mb-1 desktop:text-sm': inlineOnDesktop }">
        {{ title }}
      </p>
      <p class="max-w-[400px] text-sm/normal text-muted" :class="{ 'desktop:max-w-none': inlineOnDesktop }">
        {{ description }}
      </p>
    </div>
    <div v-if="$slots.actions" class="mt-6 flex flex-wrap justify-center gap-3.5 desktop:mt-4 desktop:gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
