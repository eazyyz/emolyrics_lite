<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import LyricsSyncIcon from './LyricsSyncIcon.vue'
import { pickerSpace } from '../utils/pickerSpace.js'

const props = defineProps({
  rows: { type: Array, required: true },
  activeKey: { type: String, required: true },
  preferred: { type: String, required: true },
  current: { type: Object, required: true },
  loading: Boolean,
  error: { type: String, default: '' },
  offset: { type: Number, required: true },
})
const emit = defineEmits(['refresh', 'choose', 'offset'])
const opened = ref(false)
const root = ref(null)
const trigger = ref(null)
const shiftInput = ref('0.0')
const menuSpace = ref({ maxHeight: 400, opensBelow: false })
const syncTypes = { words: 'richsync', lines: 'lrc', plain: 'plain' }
const toolButton = 'grid h-[34px] w-[31px] shrink-0 place-items-center rounded-[10px] p-1.5 text-muted enabled:cursor-pointer enabled:hover:bg-white/10 enabled:hover:text-white disabled:opacity-50 max-[600px]:w-[26px] max-[600px]:p-1'
const sourceOption = 'flex min-h-[35px] w-full items-center justify-between gap-2.5 rounded-lg border border-transparent px-2.5 py-[7px] text-left text-xs enabled:cursor-pointer enabled:hover:bg-white/5 aria-pressed:border-white/25 aria-pressed:bg-white/10 disabled:text-muted [&>small]:text-[10px] [&>small]:text-muted'
const formatLabels = { words: 'По словам', lines: 'По строкам', plain: 'Текст' }
const available = computed(() => props.rows.filter(row => row.status === 'found'))
const currentIndex = computed(() => available.value.findIndex(row => row.id === props.current.source))
const currentSyncType = computed(() => syncTypes[props.current.format] || 'plain')
const hasTiming = computed(() => currentSyncType.value !== 'plain')
const pending = computed(() => props.rows.filter(row => row.status === 'loading' || row.refreshing).length || Number(props.loading))
const selectedSource = computed(() => props.preferred.split(':')[0])

function setOpen(value) {
  opened.value = value
  if (value) nextTick(updateMenuSpace)
}
function open() { setOpen(!opened.value) }
function close() { if (opened.value) setOpen(false) }
function refresh() { emit('refresh') }

function choose(source, option) {
  emit('choose', source === 'auto' ? null : option)
  if (opened.value) escape()
}

function cycle(direction) {
  if (!available.value.length) return
  const index = currentIndex.value < 0 ? (direction > 0 ? 0 : available.value.length - 1) :
    (currentIndex.value + direction + available.value.length) % available.value.length
  const row = available.value[index]
  if (row.id !== props.current.source) choose(row.id, row.option)
}
function formatSelected(variant) { return props.activeKey === variant.option.key }

function setOffset(value) {
  if (Number.isFinite(value)) emit('offset', value)
  nextTick(() => { shiftInput.value = props.offset.toFixed(1) })
}
function adjustOffset(amount) { setOffset(props.offset + amount) }
function commitOffset() { setOffset(Number(shiftInput.value.trim().replace(',', '.'))) }
function offsetKey(event) {
  if (event.key === 'Enter') event.target.blur()
  if (event.key === 'Escape') { shiftInput.value = props.offset.toFixed(1); event.target.blur() }
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault()
    adjustOffset(event.key === 'ArrowUp' ? 0.1 : -0.1)
  }
}
function outside(event) { if (!root.value?.contains(event.target)) close() }
function updateMenuSpace() {
  if (opened.value && root.value) {
    menuSpace.value = pickerSpace(root.value, 440)
  }
}
function escape() { close(); nextTick(() => trigger.value?.focus()) }

watch(() => props.offset, value => { shiftInput.value = value.toFixed(1) }, { immediate: true })
onMounted(() => {
  document.addEventListener('pointerdown', outside)
  window.addEventListener('resize', updateMenuSpace)
  window.addEventListener('scroll', updateMenuSpace, true)
})
onUnmounted(() => {
  document.removeEventListener('pointerdown', outside)
  window.removeEventListener('resize', updateMenuSpace)
  window.removeEventListener('scroll', updateMenuSpace, true)
})
defineExpose({ close })
</script>

<template>
  <div ref="root" class="lyrics-tools relative z-[5] mx-auto mt-4 mb-3 w-fit max-w-[94%] self-center text-white has-[#lyrics-provider-menu]:z-10 max-[600px]:max-w-[96%] [&_svg]:size-[17px] [&_svg]:shrink-0 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[1.7]" @keydown.esc.stop="escape">
    <div class="flex max-w-full items-center justify-center rounded-[17px] border border-divider bg-surface px-[7px] py-[5px] max-[600px]:rounded-[14px] max-[600px]:p-1" aria-label="Источник текста и сдвиг">
      <div class="flex min-w-0 items-center">
        <button :class="toolButton" aria-label="Предыдущий источник текста" :disabled="available.length < 2" @click="cycle(-1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg>
        </button>
        <button ref="trigger" class="flex h-[34px] min-w-0 cursor-pointer items-center gap-2 rounded-[9px] px-2 text-[13px] hover:bg-white/10 max-[600px]:gap-[5px] max-[600px]:px-1 max-[600px]:text-xs" :title="`${current.name} · ${current.sync}${current.byModel ? ' · Тайминги от модели' : ''}`" :aria-expanded="opened" aria-label="Источник текста" aria-controls="lyrics-provider-menu" aria-haspopup="true" @click="open" @keydown.left.prevent="cycle(-1)" @keydown.right.prevent="cycle(1)">
          <LyricsSyncIcon class="text-white" :type="currentSyncType" />
          <span class="max-w-[170px] truncate max-[600px]:max-w-[130px] max-[370px]:max-w-[65px]">{{ current.sync ? current.name : 'Источник текста' }}</span>
          <span v-if="available.length" class="text-[11px] text-muted tabular-nums max-[370px]:text-[10px]">{{ currentIndex >= 0 ? currentIndex + 1 : '—' }}/{{ available.length }}</span>
          <svg class="w-[13px]! text-muted motion-safe:transition-transform max-[600px]:hidden" :class="{ 'rotate-180': opened }" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 10 4 4 4-4" /></svg>
        </button>
        <button :class="toolButton" aria-label="Следующий источник текста" :disabled="available.length < 2" @click="cycle(1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg>
        </button>
      </div>
      <div class="ml-[5px] flex min-w-0 items-center border-l border-divider pl-2.5 max-[600px]:ml-[3px] max-[600px]:pl-[5px]" :class="{ 'opacity-50': !hasTiming }" role="group" aria-label="Сдвиг текста">
        <svg class="mr-[5px] text-muted max-[600px]:hidden" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M12 7v5h4" /></svg>
        <button :class="toolButton" aria-label="Показать текст раньше на 0,1 секунды" title="Раньше на 0,1 с · Shift: 0,5 с" :disabled="!hasTiming" @click="adjustOffset($event.shiftKey ? -0.5 : -0.1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg></button>
        <div class="flex h-[34px] min-w-[69px] items-center justify-center gap-0.5 text-[13px] leading-none max-[600px]:min-w-[61px] max-[600px]:text-xs" :class="offset === 0 ? 'text-muted' : 'text-white'">
          <input v-model="shiftInput" class="box-content h-7 min-w-0 appearance-none rounded-md border-0 bg-transparent px-1 text-center tabular-nums focus:bg-white/5" :style="{ width: `${Math.max(4, shiftInput.length)}ch` }" aria-label="Сдвиг текста в секундах" inputmode="decimal" :disabled="!hasTiming" @blur="commitOffset" @keydown="offsetKey" />
          <span>с</span>
        </div>
        <button :class="toolButton" aria-label="Показать текст позже на 0,1 секунды" title="Позже на 0,1 с · Shift: 0,5 с" :disabled="!hasTiming" @click="adjustOffset($event.shiftKey ? 0.5 : 0.1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg></button>
        <Transition enter-active-class="motion-safe:transition-[width,opacity] motion-safe:duration-200"
                    leave-active-class="motion-safe:transition-[width,opacity] motion-safe:duration-200"
                    enter-from-class="w-0! opacity-0" leave-to-class="w-0! opacity-0">
          <span v-if="offset !== 0" class="block h-[34px] w-[27px] shrink-0 overflow-hidden max-[600px]:w-[23px]">
            <button :class="[toolButton, 'w-full!']" aria-label="Сбросить сдвиг текста" title="Сбросить сдвиг" :disabled="!hasTiming" @click="setOffset(0)">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 2 8M4 4v6h6" /></svg>
            </button>
          </span>
        </Transition>
      </div>
    </div>

    <div v-if="opened" id="lyrics-provider-menu" class="absolute left-1/2 z-50 flex w-[min(350px,calc(100vw-32px))] -translate-x-1/2 flex-col rounded-[15px] border border-divider bg-surface p-2 shadow-[0_12px_35px_#0009]" :class="menuSpace.opensBelow ? 'top-[calc(100%+9px)]' : 'bottom-[calc(100%+9px)]'" :style="{ maxHeight: `${menuSpace.maxHeight}px` }" aria-label="Источники текста">
      <header class="flex shrink-0 items-center justify-between gap-2.5 px-[9px] pt-1.5 pb-2.5 text-xs text-muted [&>strong]:font-medium"><strong>Источники текста</strong><button class="py-[3px] pl-[9px] text-[11px] text-white enabled:cursor-pointer enabled:hover:underline disabled:text-muted" :disabled="!!pending" @click="refresh">{{ pending ? `Поиск · ${pending}` : 'Обновить' }}</button></header>
      <div class="flex max-h-[min(52dvh,365px)] min-h-0 flex-col gap-[3px] overflow-y-auto overscroll-contain" :aria-busy="pending > 0">
        <button :class="[sourceOption, 'mb-[3px] shrink-0']" :aria-pressed="preferred === 'auto'" @click="choose('auto')">
          <span>Автоматический выбор</span><small>{{ preferred === 'auto' ? 'Выбрано' : 'Включить' }}</small>
        </button>
        <div v-for="row in rows" :key="row.id" class="shrink-0">
        <button :class="sourceOption" :aria-pressed="selectedSource === row.id" :disabled="row.status !== 'found'" @click="choose(row.id, row.option)">
          <span class="flex min-w-0 items-center gap-[7px]"><LyricsSyncIcon v-if="row.status === 'found'" class="text-white" :type="syncTypes[row.option.format]" />{{ row.name }}<svg v-if="current.source === row.id" class="size-[13px]! text-white" viewBox="0 0 24 24" aria-label="Текущий источник"><path d="m5 12 4 4L19 6" /></svg></span>
          <small v-if="row.status === 'found'">{{ formatLabels[row.option.format] }}<span v-if="row.id === 'legacy_cache'"> · Архив</span><span v-if="row.option.payload.byModel" class="text-muted"> · Модель</span></small>
          <small v-else-if="row.status === 'loading'" class="flex items-center gap-[7px]">Ищем<span class="size-[11px] shrink-0 rounded-full border border-white/25 border-t-white motion-safe:animate-spin" aria-hidden="true"></span></small>
          <small v-else>{{ row.status === 'missing' ? 'Не найден' : row.errorCode === 'rate_limited' ? 'Лимит запросов' : row.errorCode === 'access_denied' ? 'Доступ ограничен' : row.errorCode === 'deadline' ? 'Не ответил вовремя' : 'Недоступен' }}</small>
        </button>
        <div v-if="row.variants.length > 1" class="flex flex-wrap gap-1 pr-2 pb-[5px] pl-[30px]" role="group" :aria-label="`Тип текста: ${row.name}`">
          <button v-for="variant in row.variants" :key="variant.variantKey" class="min-h-7 cursor-pointer rounded-md border border-transparent px-[7px] py-[3px] text-[10px] text-muted hover:bg-white/10 hover:text-white aria-pressed:border-white/25 aria-pressed:bg-white/10 aria-pressed:text-white" :aria-pressed="formatSelected(variant)" @click="choose(`${row.id}:${variant.variantKey}`, variant.option)">{{ formatLabels[variant.variantKey] }}</button>
        </div>
        </div>
      </div>
      <p class="mx-[9px] mt-2 mb-[3px] shrink-0 text-[10px] text-muted">Выбор сохраняется для этой песни.</p>
    </div>
    <p v-if="error && opened" class="mx-1 mt-[9px] max-w-[440px] text-center text-xs/normal text-muted" role="status">{{ error }}</p>
  </div>
</template>
