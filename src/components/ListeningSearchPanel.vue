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
    class="mx-auto mt-4 grid max-w-[650px] gap-5 max-desktop:rounded-2xl max-desktop:border
           max-desktop:border-divider max-desktop:bg-surface max-desktop:p-5"
    :class="{ 'desktop:mt-[35px] desktop:w-[90%] desktop:gap-[25px] desktop:rounded-[30px] desktop:border desktop:border-divider desktop:bg-surface desktop:p-10': centeredCard }"
    aria-labelledby="listening-title"
  >
    <header class="max-desktop:border-b max-desktop:border-divider max-desktop:pb-5"
            :class="{ 'desktop:border-b desktop:border-divider desktop:pb-5 desktop:text-center': centeredCard }">
      <h1 id="listening-title" class="text-2xl leading-tight font-bold sm:text-[28px]"
          :class="{ 'desktop:text-[32px]': !centeredCard }">{{ title }}</h1>
      <p class="mt-2 text-sm text-muted">{{ description }}</p>
    </header>

    <div class="contents desktop:grid"
         :class="centeredCard
           ? 'desktop:gap-6'
           : 'desktop:gap-4 desktop:rounded-2xl desktop:border desktop:border-divider desktop:bg-surface desktop:p-6'">
      <label class="grid gap-2 text-sm">
        <span>{{ fieldLabel }}</span>
        <input class="control-field search-field text-base"
               :placeholder="placeholder" type="search" disabled />
      </label>

      <button class="control-action w-full"
              :class="centeredCard ? 'desktop:min-h-12' : 'desktop:w-fit desktop:px-5'"
              type="button" disabled>{{ action }}</button>
    </div>
  </section>
</template>
