<script setup>
import { Search } from '@lucide/vue'

defineProps({
  home: Boolean,
})
</script>

<template>
  <div
    class="grid min-h-[60px] place-items-center px-4 max-[769px]:px-3.5"
    :class="home ? 'bg-[#0b0717]/40' : 'bg-black'"
    role="search"
    aria-label="Поиск музыки"
  >
    <label
      class="flex h-10 w-full max-w-[520px] items-center gap-2.5 rounded-xl border
             border-(--control-border-disabled) px-3.5 text-muted"
      :class="home ? 'bg-white/6' : 'bg-surface'"
    >
      <Search :size="17" class="shrink-0" aria-hidden="true" />
      <input
        type="search"
        class="w-full min-w-0 placeholder:text-muted"
        aria-label="Поиск трека или исполнителя"
        placeholder="Поиск трека или исполнителя..."
        title="Поиск пока недоступен"
        disabled
      />
    </label>
  </div>
</template>
