<script setup>
import { onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue'

const props = defineProps({ ready: Boolean })
const volume = defineModel({ type: Number, required: true })
const control = useTemplateRef('control')
const open = ref(false)
const lastVolume = ref(100)

watch(volume, value => {
  if (value > 0) lastVolume.value = value
}, { immediate: true })

watch(() => props.ready, ready => {
  if (!ready) open.value = false
})

function activate(mobile) {
  if (mobile) {
    open.value = !open.value
    return
  }
  volume.value = volume.value > 0 ? 0 : lastVolume.value
}

function adjustWithWheel(event) {
  if (!props.ready || !event.deltaY) return
  event.preventDefault()
  const step = event.deltaY < 0 ? 5 : -5
  volume.value = Math.min(100, Math.max(0, volume.value + step))
}

function closeOutside(event) {
  if (!control.value?.contains(event.target)) open.value = false
}

function closeWithKeyboard(event) {
  if (!open.value) return
  event.stopPropagation()
  open.value = false
  control.value?.querySelector('[aria-controls="player-volume-control"]')?.focus()
}

const volumeButton = 'grid min-h-10 min-w-[38px] shrink-0 place-items-center rounded-lg text-white/78 enabled:cursor-pointer enabled:hover:text-white disabled:opacity-40 motion-safe:transition-[background-color,border-color,transform] motion-safe:duration-180 motion-safe:enabled:hover:scale-110 motion-safe:enabled:active:scale-95 max-desktop:min-w-9'

onMounted(() => document.addEventListener('pointerdown', closeOutside))
onUnmounted(() => document.removeEventListener('pointerdown', closeOutside))
</script>

<template>
  <div ref="control" class="relative flex items-center gap-1" @wheel="adjustWithWheel"
       @focusout="!control?.contains($event.relatedTarget) && (open = false)"
       @keydown.esc="closeWithKeyboard">
    <button v-for="mobile in [false, true]" :key="String(mobile)" type="button"
            :class="[volumeButton, mobile ? 'desktop:hidden' : 'max-desktop:hidden']"
            :aria-label="mobile ? 'Громкость' : volume === 0 ? 'Включить звук' : 'Выключить звук'"
            :aria-controls="mobile ? 'player-volume-control' : undefined"
            :aria-expanded="mobile ? open : undefined" :disabled="!ready" @click="activate(mobile)">
      <svg class="size-[25px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
           stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M11 5L6 9H2v6h4l5 4z" fill="currentColor" />
        <path v-if="volume === 0" d="m22 9-6 6m0-6 6 6" />
        <path v-if="volume > 0" d="M15 9a5 5 0 0 1 0 6" />
        <path v-if="volume > 35" d="M18 7a9 9 0 0 1 0 10" />
        <path v-if="volume > 70" d="M21 5a13 13 0 0 1 0 14" />
      </svg>
    </button>

    <div id="player-volume-control"
         class="items-center max-desktop:absolute max-desktop:right-0 max-desktop:bottom-[calc(100%+8px)]
                max-desktop:z-10 max-desktop:rounded-xl max-desktop:border max-desktop:border-divider
                max-desktop:bg-surface max-desktop:p-2 max-desktop:shadow-lg"
         :class="open ? 'flex' : 'hidden desktop:flex'">
      <div class="player-volume-range relative flex h-[22px] w-[95px] items-center desktop:w-[min(8vw,95px)]"
           :style="{ '--volume-level': volume / 100 }">
        <div class="player-volume-track absolute inset-x-0 rounded-full bg-white/20" aria-hidden="true">
          <div class="h-full rounded-full bg-linear-to-r from-[#bcbcbc] to-white" :style="{ width: `${volume}%` }"></div>
        </div>
        <span class="player-volume-tooltip pointer-events-none absolute bottom-full z-10 rounded-md border border-white/20
                     bg-neutral-900 px-[7px] py-[3px] text-[11px] leading-none font-semibold text-white tabular-nums"
              aria-hidden="true">{{ volume }}%</span>
        <input v-model.number="volume" type="range" min="0" max="100" step="1" aria-label="Громкость"
               :aria-valuetext="`${volume}%`" :disabled="!ready"
               class="player-volume-input relative m-0 h-full w-full appearance-none bg-transparent enabled:cursor-pointer" />
      </div>
    </div>
  </div>
</template>
