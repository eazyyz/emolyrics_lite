<script setup>
defineProps({
  title: { type: String, required: true },
  label: { type: String, required: true },
  description: { type: String, required: true },
  coverClass: { type: String, default: '' },
  stackOnMobile: Boolean,
})
</script>

<template>
  <header
    class="mb-[30px] flex items-end gap-6 py-2.5 max-[769px]:gap-4"
    :class="stackOnMobile ? 'max-[769px]:flex-col max-[769px]:items-start' : 'max-[769px]:mb-5 max-[769px]:items-center'"
  >
    <div
      class="grid size-[150px] shrink-0 place-items-center rounded-[18px] border border-white/15
             max-[769px]:size-[100px] max-[769px]:rounded-[14px] max-[769px]:[&>svg]:size-[38px]"
      :class="[coverClass, { 'max-[481px]:size-20 max-[481px]:rounded-xl': !stackOnMobile }]"
      aria-hidden="true"
    >
      <slot name="icon" />
    </div>
    <div class="min-w-0">
      <p class="mb-1 text-[11px] font-bold tracking-[1.5px] text-white/70 uppercase">{{ label }}</p>
      <h1
        class="mb-2 text-[clamp(32px,4.5vw,48px)] leading-[1.05] font-bold tracking-[-0.8px]"
        :class="stackOnMobile ? 'max-[769px]:text-[26px]' : 'max-[769px]:text-[clamp(24px,5vw,32px)]'"
      >
        {{ title }}
      </h1>
      <p class="text-sm/normal text-white/75">{{ description }}</p>
    </div>
  </header>
</template>
