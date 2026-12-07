<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, required: true },
  fieldLabel: { type: String, required: true },
  placeholder: { type: String, required: true },
  action: { type: String, required: true },
  centeredCard: Boolean,
})
</script>

<template>
  <section
    class="mx-auto mt-4 grid max-w-[650px] gap-5 max-[769px]:rounded-2xl max-[769px]:border
           max-[769px]:border-divider max-[769px]:bg-surface max-[769px]:p-5"
    :class="{ 'min-[769px]:mt-[35px] min-[769px]:w-[90%] min-[769px]:gap-[25px] min-[769px]:rounded-[30px] min-[769px]:border min-[769px]:border-divider min-[769px]:bg-surface min-[769px]:p-10': centeredCard }"
    aria-labelledby="listening-title"
  >
    <header class="max-[769px]:border-b max-[769px]:border-divider max-[769px]:pb-5"
            :class="{ 'min-[769px]:border-b min-[769px]:border-divider min-[769px]:pb-5 min-[769px]:text-center': centeredCard }">
      <h1 id="listening-title" class="text-2xl leading-tight font-bold sm:text-[28px]"
          :class="{ 'min-[769px]:text-[32px]': !centeredCard }">{{ title }}</h1>
      <p class="mt-2 text-sm text-muted">{{ description }}</p>
    </header>

    <div class="contents min-[769px]:grid"
         :class="centeredCard
           ? 'min-[769px]:gap-6'
           : 'min-[769px]:gap-4 min-[769px]:rounded-2xl min-[769px]:border min-[769px]:border-divider min-[769px]:bg-surface min-[769px]:p-6'">
      <label class="grid gap-2 text-sm">
        <span>{{ fieldLabel }}</span>
        <input class="control-field search-field text-base"
               :placeholder="placeholder" type="search" disabled />
      </label>

      <button class="control-action w-full"
              :class="centeredCard ? 'min-[769px]:min-h-12' : 'min-[769px]:w-fit min-[769px]:px-5'"
              type="button" disabled>{{ action }}</button>
    </div>
  </section>
</template>
