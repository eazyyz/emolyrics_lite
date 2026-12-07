<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, required: true },
  fieldLabel: { type: String, required: true },
  placeholder: { type: String, required: true },
  action: { type: String, required: true },
})
</script>

<template>
  <section
    class="mx-auto mt-7 grid max-w-[650px] gap-5 rounded-2xl border border-divider bg-surface
           p-7 max-[769px]:mt-4 max-[769px]:p-5"
    aria-labelledby="listening-title"
  >
    <header class="border-b border-divider pb-5">
      <h1 id="listening-title" class="text-2xl leading-tight font-bold sm:text-[28px]">{{ title }}</h1>
      <p class="mt-2 text-sm text-muted">{{ description }}</p>
    </header>

    <label class="grid gap-2 text-sm">
      <span>{{ fieldLabel }}</span>
      <input class="control-field text-base" :placeholder="placeholder" type="search" disabled />
    </label>

    <button class="control-action w-full" type="button" disabled>{{ action }}</button>
  </section>
</template>
