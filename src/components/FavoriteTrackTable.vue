<script setup>
import { Disc } from '@lucide/vue'
import { formatTrackTime } from '../utils/formatTrackTime.js'
import HeartIcon from './HeartIcon.vue'
import LyricsFormatBadge from './LyricsFormatBadge.vue'

defineProps({
  tracks: { type: Array, required: true },
})

const dateFormat = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short' })

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateFormat.format(date)
}
</script>

<template>
  <table class="w-full table-fixed text-left text-sm" aria-label="Любимые треки">
    <thead class="text-xs text-muted">
      <tr class="border-b border-divider">
        <th scope="col" class="hidden w-9 px-2 py-3 font-normal @min-[560px]:table-cell">#</th>
        <th scope="col" class="px-2 py-3 font-normal">Название</th>
        <th scope="col" class="hidden w-24 px-2 py-3 font-normal @min-[560px]:table-cell">Добавлено</th>
        <th scope="col" class="hidden w-24 px-2 py-3 font-normal @min-[560px]:table-cell">Текст</th>
        <th scope="col" class="w-14 px-2 py-3 text-right font-normal">Время</th>
        <th scope="col" class="w-9"><span class="sr-only">В любимых</span></th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(track, index) in tracks" :key="track.id" class="border-b border-divider hover:bg-surface">
        <td class="hidden px-2 py-3 text-muted @min-[560px]:table-cell">{{ index + 1 }}</td>
        <td class="px-2 py-3">
          <div class="flex items-center gap-2.5">
            <img v-if="track.cover" :src="track.cover" alt="" width="36" height="36" loading="lazy"
                 class="size-9 shrink-0 rounded-md object-cover" />
            <span v-else class="grid size-9 shrink-0 place-items-center rounded-md bg-surface text-muted">
              <Disc :size="18" aria-hidden="true" />
            </span>
            <div class="min-w-0">
              <p class="truncate font-bold" :title="track.title">{{ track.title }}</p>
              <p class="truncate text-xs text-muted" :title="track.artist">{{ track.artist }}</p>
              <LyricsFormatBadge :format="track.syncType" class="mt-1 @min-[560px]:hidden" />
            </div>
          </div>
        </td>
        <td class="hidden px-2 py-3 text-muted @min-[560px]:table-cell">{{ formatDate(track.timestamp) }}</td>
        <td class="hidden px-2 py-3 @min-[560px]:table-cell"><LyricsFormatBadge :format="track.syncType" /></td>
        <td class="px-2 py-3 text-right text-muted tabular-nums">
          {{ Number.isFinite(track.duration) && track.duration >= 0 ? formatTrackTime(Math.floor(track.duration)) : '—' }}
        </td>
        <td class="py-3 text-center"><HeartIcon :size="16" class="mx-auto" /></td>
      </tr>
    </tbody>
  </table>
</template>
