<script setup>
import { Clock3 } from '@lucide/vue'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import vinylArtwork from '../assets/vinyl-placeholder.webp'
import { durationSeconds, getTrackDate } from '../composables/useTrackSorting.js'
import { formatTrackTime } from '../utils/formatTrackTime.js'
import HeartIcon from './HeartIcon.vue'
import LyricsFormatBadge from './LyricsFormatBadge.vue'
import TrackSortHeader from './TrackSortHeader.vue'

// Collection state stays with the caller so playlists can use the same table.
const props = defineProps({
  tracks: { type: Array, required: true },
  label: { type: String, default: 'Треки' },
  sort: { type: Object, default: null },
  sortable: { type: Boolean, default: false },
  showDate: { type: Boolean, default: false },
  dateLabel: { type: String, default: 'Добавлено' },
  dateField: { type: [String, Function], default: null },
  isFavorite: { type: Function, required: true },
  trackLocation: { type: Function, default: () => null },
})

const emit = defineEmits(['favorite-toggle', 'open-track', 'sort-change'])
const dateFormat = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short' })
// Use mobile-first breakpoints: Tailwind v4 sorts px (`desktop`) before rem (`lg`), so `max-lg:` would override `max-desktop:`.
const gridColumns = computed(() => props.showDate
  ? 'grid-cols-[minmax(0,1fr)_52px_44px] desktop:grid-cols-[38px_minmax(0,1fr)_90px_70px_44px] lg:grid-cols-[38px_minmax(0,1fr)_140px_90px_70px_44px]'
  : 'grid-cols-[minmax(0,1fr)_52px_44px] desktop:grid-cols-[38px_minmax(0,1fr)_90px_70px_44px]')

function columnAriaSort(key) {
  if (!props.sortable) return undefined
  if (props.sort?.key !== key) return 'none'
  return props.sort.direction === 'asc' ? 'ascending' : 'descending'
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateFormat.format(date)
}

function formatDuration(value) {
  const seconds = durationSeconds(value)
  return seconds > 0 ? formatTrackTime(Math.floor(seconds)) : '—'
}

function toggleTrack(track, index, event) {
  emit('favorite-toggle', { track, index, hadFocus: event.currentTarget === document.activeElement })
}

function useFallbackArtwork(event) {
  const image = event.currentTarget
  if (image.getAttribute('src') !== vinylArtwork) image.src = vinylArtwork
}
</script>

<template>
  <div class="relative w-full" role="table" :aria-label="label">
    <div role="rowgroup">
      <div
        class="mb-2.5 grid items-center gap-3 border-b border-white/8 px-4 pb-2.5 text-[11px] font-extrabold
               tracking-[1.2px] text-white/40 uppercase select-none max-desktop:gap-2 max-desktop:px-3 max-desktop:py-1.5"
        :class="gridColumns"
        role="row"
      >
        <div class="hidden min-h-8 items-center justify-center text-center desktop:flex" role="columnheader">#</div>
        <div class="flex min-h-8 items-center" role="columnheader" :aria-sort="columnAriaSort('title')">
          <TrackSortHeader
            v-if="sortable"
            label="Название"
            :direction="sort?.key === 'title' ? sort.direction : null"
            @sort="emit('sort-change', 'title')"
          />
          <template v-else>Название</template>
        </div>
        <div v-if="showDate" class="hidden min-h-8 items-center justify-center text-center lg:flex"
             role="columnheader" :aria-sort="columnAriaSort('date')">
          <TrackSortHeader
            v-if="sortable"
            :label="dateLabel"
            :direction="sort?.key === 'date' ? sort.direction : null"
            @sort="emit('sort-change', 'date')"
          />
          <template v-else>{{ dateLabel }}</template>
        </div>
        <div class="hidden min-h-8 items-center justify-center text-center desktop:flex" role="columnheader">Текст</div>
        <div class="flex min-h-8 items-center justify-center text-center" role="columnheader" title="Длительность"
             :aria-sort="columnAriaSort('duration')">
          <TrackSortHeader
            v-if="sortable"
            label="Длительность"
            :direction="sort?.key === 'duration' ? sort.direction : null"
            @sort="emit('sort-change', 'duration')"
          >
            <Clock3 :size="14" aria-hidden="true" />
          </TrackSortHeader>
          <template v-else>
            <Clock3 :size="14" aria-hidden="true" />
            <span class="sr-only">Время</span>
          </template>
        </div>
        <div class="flex min-h-8 items-center justify-end" role="columnheader"><span class="sr-only">В любимых</span></div>
      </div>
    </div>

    <div class="mb-6 flex flex-col gap-1" role="rowgroup">
      <div
        v-for="(track, index) in tracks"
        :key="track.id"
        class="group grid items-center gap-3 rounded-[10px] border border-transparent bg-transparent px-4 py-2
               hover:bg-white/[0.06] motion-safe:transition-colors max-desktop:gap-2 max-desktop:px-3 max-desktop:py-1.5"
        :class="gridColumns"
        role="row"
      >
        <div class="hidden items-center justify-center text-center desktop:flex" role="cell">
          <span class="text-[13px] font-semibold text-white/45 tabular-nums group-hover:text-white/85 motion-safe:transition-colors">
            {{ index + 1 }}
          </span>
        </div>
        <div class="flex min-w-0 items-center overflow-hidden" role="cell">
          <img
            :src="track.cover || vinylArtwork"
            class="mr-3.5 size-[42px] shrink-0 rounded-lg object-cover shadow-[0_4px_10px_rgb(0_0_0/30%)] [clip-path:inset(0_round_8px)]"
            alt=""
            width="42"
            height="42"
            loading="lazy"
            @error="useFallbackArtwork"
          />
          <div class="flex min-w-0 flex-col overflow-hidden text-left">
            <RouterLink
              v-if="trackLocation(track)"
              :to="trackLocation(track)"
              class="truncate pt-px text-[15px]/[1.35] font-bold text-white hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
              :title="track.title"
              @click="$emit('open-track', { track, index })"
            >{{ track.title }}</RouterLink>
            <p v-else class="truncate pt-px text-[15px]/[1.35] font-bold text-white" :title="track.title">{{ track.title }}</p>
            <p class="mt-0.5 truncate text-[13px] text-white/60" :title="track.artist">{{ track.artist }}</p>
          </div>
        </div>
        <div v-if="showDate" class="hidden truncate text-center text-xs font-medium text-white/50 lg:block" role="cell">
          {{ formatDate(getTrackDate(track, index, dateField)) }}
        </div>
        <div class="hidden items-center justify-center text-center desktop:flex" role="cell">
          <LyricsFormatBadge
            v-if="['richsync', 'lrc', 'plain'].includes(track.syncType)"
            :format="track.syncType"
            class="font-extrabold! tracking-[0.5px]"
          />
          <span v-else class="text-[13px] text-white/25">—</span>
        </div>
        <div class="flex items-center justify-center text-center" role="cell">
          <span class="mx-2 shrink-0 rounded-md border border-white/8 bg-white/5 px-1.5 py-0.5 font-mono text-[13px] whitespace-nowrap text-white/50 tabular-nums">
            {{ formatDuration(track.duration) }}
          </span>
        </div>
        <div class="flex items-center justify-end gap-1" role="cell">
          <slot name="actions" :track="track" :index="index">
            <!-- Keep a 44px hit area without increasing row height. -->
            <button
              type="button"
              class="relative flex size-[30px] cursor-pointer items-center justify-center rounded-full border-0
                     bg-transparent p-1.5 after:absolute after:-inset-[7px] after:content-['']
                     hover:text-[#ff3366] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white
                     motion-safe:transition-[color,transform] motion-safe:duration-200 motion-safe:hover:scale-[1.18]"
              :class="isFavorite(track.id) ? 'text-[#ff3366]' : 'text-white/30 group-hover:text-white/60'"
              :title="isFavorite(track.id) ? 'Удалить из любимых' : 'Добавить в любимые'"
              :aria-label="`В любимых: ${track.title} — ${track.artist}`"
              :aria-pressed="isFavorite(track.id)"
              @click="toggleTrack(track, index, $event)"
            >
              <HeartIcon :size="18" :filled="isFavorite(track.id)" />
            </button>
          </slot>
        </div>
      </div>
    </div>
  </div>
</template>
