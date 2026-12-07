<script setup>
import { useTemplateRef } from 'vue'
import { Search } from '@lucide/vue'
const searchInput = useTemplateRef('searchInput')
defineExpose({ focus: () => searchInput.value?.focus() })
</script>

<template>
  <div
    class="grid place-items-center py-2.5 max-[769px]:pt-4 max-[769px]:pb-3"
    role="search"
    aria-label="Поиск музыки"
  >
    <label
      class="flex h-10 w-1/2 max-w-[720px] min-w-0 items-center gap-2.5 rounded-full
             border border-[#3d3d42] bg-[#1f1f1f] px-4 text-muted hover:bg-[#2d2d32]
             focus-within:border-[#a78bfa] motion-safe:transition-colors"
    >
      <Search :size="17" class="shrink-0" aria-hidden="true" />
      <input
        ref="searchInput"
        type="search"
        class="w-full min-w-0 appearance-none border-0 bg-transparent placeholder:text-muted focus-visible:outline-none!"
        aria-label="Поиск по треку, исполнителю или тексту песни"
        placeholder="Трек, исполнитель или текст песни..."
      />
    </label>
  </div>
</template>
