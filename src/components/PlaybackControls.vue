<script setup>
import { computed, ref, watch } from 'vue'
import { Disc, ListMusic } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import { playerLocation } from '../features/player/queue.js'
import { artworkTint } from '../utils/artworkTint.js'
import { formatTrackTime } from '../utils/formatTrackTime.js'
import HeartIcon from './HeartIcon.vue'
import PlayerVolume from './PlayerVolume.vue'

const props = defineProps({
  track: { type: Object, required: true },
  elapsed: { type: Number, default: 0 },
  duration: { type: Number, default: 0 },
  playing: Boolean,
  ready: Boolean,
  previous: Boolean,
  next: Boolean,
  favorite: Boolean,
})

const volume = defineModel('volume', { type: Number, required: true })
defineEmits(['seek', 'toggle-play', 'previous', 'next', 'favorite'])

const iconButton = 'grid min-h-10 min-w-[38px] shrink-0 place-items-center rounded-lg text-white/78 enabled:cursor-pointer enabled:hover:bg-white/10 enabled:hover:text-white disabled:opacity-40 aria-pressed:text-white max-desktop:min-w-9'
const skipButton = `${iconButton} enabled:hover:bg-transparent motion-safe:transition-[background-color,border-color,transform] motion-safe:duration-180 motion-safe:enabled:hover:scale-110 motion-safe:enabled:active:scale-95`

const tint = ref(null)
watch(() => props.track.cover, (cover, _, onCleanup) => {
  tint.value = null
  if (!cover) return
  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.onload = () => { tint.value = artworkTint(image) }
  image.src = cover
  onCleanup(() => { image.onload = null })
}, { immediate: true })

const elapsedTime = computed(() => formatTrackTime(Math.floor(props.elapsed)))
const totalTime = computed(() => formatTrackTime(Math.floor(props.duration)))
const seekProgress = computed(() => props.duration > 0
  ? `${Math.min(100, Math.max(0, props.elapsed / props.duration * 100))}%`
  : '0%')
</script>

<template>
  <section
    class="player-bar relative grid grid-cols-[minmax(0,1fr)_minmax(152px,1.9fr)_minmax(0,1fr)]
           [grid-template-areas:'track_transport_extras'_'track_progress_extras'] items-center gap-x-2
           rounded-[14px] border border-white/10 bg-[#2a2a2a] py-2 pr-3 pl-2 text-white
           motion-safe:transition-colors motion-safe:duration-240
           max-desktop:grid-cols-[minmax(0,1fr)_auto_auto]
           max-desktop:[grid-template-areas:'track_transport_extras'_'progress_progress_progress']
           max-desktop:gap-x-1 max-desktop:rounded-xl"
    :style="{ backgroundColor: tint }"
    aria-label="Плеер"
  >
    <div class="[grid-area:track] flex min-w-0 items-center gap-1">
      <RouterLink :to="playerLocation(track.id)" class="flex min-w-0 items-center gap-3 rounded-lg text-left max-desktop:gap-2">
        <img v-if="track.cover" :src="track.cover" alt="" width="70" height="70"
             class="size-[70px] shrink-0 rounded-md object-cover" />
        <span v-else class="grid size-[70px] shrink-0 place-items-center rounded-md bg-black/20 text-white/75">
          <Disc :size="23" aria-hidden="true" />
        </span>
        <span class="min-w-0">
          <span class="block truncate text-lg font-bold max-desktop:text-[17px]" :title="track.title">{{ track.title }}</span>
          <span class="block truncate text-[15px] text-white/75 max-desktop:text-sm" :title="track.artist">{{ track.artist }}</span>
        </span>
      </RouterLink>
      <button type="button" :class="iconButton" aria-label="В любимых" :aria-pressed="favorite"
              @click="$emit('favorite')"><HeartIcon :size="18" :filled="favorite" /></button>
    </div>

    <div class="[grid-area:transport] flex items-center justify-center desktop:gap-3">
      <button type="button" :class="[skipButton, 'max-desktop:hidden']"
              aria-label="Предыдущий трек" :disabled="!previous" @click="$emit('previous')">
        <svg class="size-[25px]" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polygon points="19 20 9 12 19 4 19 20" fill="currentColor" />
          <path d="M5 19V5" />
        </svg>
      </button>
      <button type="button"
              class="grid size-10 shrink-0 place-items-center rounded-full bg-white text-black
                     enabled:cursor-pointer enabled:shadow-[0_4px_14px_rgb(0_0_0/20%)] enabled:hover:bg-[#e5e5e5]
                     disabled:opacity-45 motion-safe:transition-[background-color,border-color,transform]
                     motion-safe:duration-180 motion-safe:enabled:hover:scale-[1.08] motion-safe:enabled:active:scale-95
                     max-desktop:size-[38px]"
              :aria-label="playing ? 'Пауза' : 'Воспроизвести'" :disabled="!ready" @click="$emit('toggle-play')">
        <svg class="size-[22px]" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor"
             stroke-width="2" stroke-linejoin="round" aria-hidden="true">
          <g v-if="playing">
            <rect x="6" y="4" width="4" height="16" />
            <rect x="14" y="4" width="4" height="16" />
          </g>
          <polygon v-else points="5 3 19 12 5 21 5 3" transform="translate(1.5 0)" />
        </svg>
      </button>
      <button type="button" :class="[skipButton, 'max-desktop:hidden']"
              aria-label="Следующий трек" :disabled="!next" @click="$emit('next')">
        <svg class="size-[25px]" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polygon points="5 4 15 12 5 20 5 4" fill="currentColor" />
          <path d="M19 5v14" />
        </svg>
      </button>
    </div>

    <div class="[grid-area:progress] flex w-full max-w-[460px] items-center justify-self-center gap-1 text-[11.5px] text-white/75 tabular-nums">
      <span class="min-w-[4ch] text-right">{{ elapsedTime }}</span>
      <div class="seek-control relative min-w-0 flex-1" :style="{ '--seek-progress': seekProgress }">
        <div class="seek-track pointer-events-none absolute top-1/2 -translate-y-1/2 rounded-full bg-white/22" aria-hidden="true"></div>
        <input type="range" min="0" :max="duration" step="1" :value="elapsed"
               :disabled="!ready || !duration" aria-label="Позиция в треке"
               :aria-valuetext="`${elapsedTime} из ${totalTime}`"
               class="relative m-0 block h-6 w-full appearance-none bg-transparent enabled:cursor-pointer focus-visible:outline-none"
               @input="$emit('seek', Number($event.target.value))" />
      </div>
      <span class="min-w-[4ch] text-left">{{ totalTime }}</span>
    </div>

    <div class="[grid-area:extras] flex min-w-0 items-center justify-end gap-1">
      <button type="button" :class="iconButton" aria-label="Очередь" disabled>
        <ListMusic :size="25" aria-hidden="true" />
      </button>
      <PlayerVolume v-model="volume" :ready="ready" />
    </div>
  </section>
</template>
