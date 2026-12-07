<script setup>
import { computed } from 'vue'

const props = defineProps({
  format: { type: String, default: '' },
})

const formats = {
  richsync: {
    label: 'RichSync',
    description: 'Пословесная караоке-синхронизация',
    colors: 'border-[#a855f7]/35 bg-[#a855f7]/20 text-[#c084fc]',
  },
  lrc: {
    label: 'LRC',
    description: 'Построчный LRC-текст',
    colors: 'border-[#4ade80]/30 bg-[#4ade80]/15 text-[#4ade80]',
  },
  plain: {
    label: 'Текст',
    description: 'Обычный текст песни',
    colors: 'border-[#fb923c]/30 bg-[#fb923c]/15 text-[#fb923c]',
  },
}

const badge = computed(() => Object.hasOwn(formats, props.format) ? formats[props.format] : null)
</script>

<template>
  <span
    v-if="badge"
    class="inline-block rounded-md border px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap uppercase"
    :class="badge.colors"
    :title="badge.description"
  >{{ badge.label }}</span>
</template>
