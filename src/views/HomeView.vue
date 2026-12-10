<script setup>
import { ArrowRight, ChevronRight, Play, Trash2 } from '@lucide/vue'
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import listenPlaylistIcon from '../assets/listen-playlist.png'
import listenSearchIcon from '../assets/listen-search.png'
import vinylArtwork from '../assets/vinyl-placeholder.webp'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import HeartIcon from '../components/HeartIcon.vue'
import { durationSeconds } from '../composables/useTrackSorting.js'
import { isCatalogTrackId } from '../services/catalog.js'
import { useFavoritesStore } from '../stores/favorites.js'
import { playerLocation, usePlayerStore } from '../stores/player.js'
import { formatTrackTime } from '../utils/formatTrackTime.js'

const emit = defineEmits(['focus-search'])
const router = useRouter()
const favoritesStore = useFavoritesStore()
const playerStore = usePlayerStore()
const { tracks: favoriteTracks } = storeToRefs(favoritesStore)
const { toggleFavorite, clearFavorites } = favoritesStore
const clearDialogOpen = ref(false)
const playableFavorites = computed(() => favoriteTracks.value.filter(track => isCatalogTrackId(track.id)))

const listeningActions = [
  {
    id: 'search',
    activate: () => emit('focus-search'),
    title: 'Найти трек',
    description: 'Поиск по названию трека или исполнителю',
    icon: listenSearchIcon,
    theme: { '--card-accent': '109 48 255', '--card-title-end': '#c5aaff' },
  },
  {
    id: 'playlists',
    activate: () => router.push({ name: 'playlists' }),
    title: 'Плейлисты',
    description: 'Создание и управление вашими подборками',
    icon: listenPlaylistIcon,
    theme: { '--card-accent': '236 72 153', '--card-title-end': '#ffa3d9' },
  },
]

function formatTrackCount(count) {
  const mod100 = count % 100
  const mod10 = count % 10
  if (mod100 >= 11 && mod100 <= 19) return `${count} треков`
  if (mod10 === 1) return `${count} трек`
  if (mod10 >= 2 && mod10 <= 4) return `${count} трека`
  return `${count} треков`
}

function formatDuration(value) {
  const seconds = durationSeconds(value)
  return seconds > 0 ? formatTrackTime(Math.floor(seconds)) : ''
}

function trackLocation(track) {
  return isCatalogTrackId(track.id) ? playerLocation(track.id) : null
}

function syncPlaybackQueue() {
  playerStore.setQueue(playableFavorites.value)
}

function playFavorites() {
  const queue = playableFavorites.value
  if (!queue.length) return
  playerStore.setQueue(queue)
  router.push(playerLocation(queue[0].id))
}

function confirmClearFavorites() {
  clearFavorites()
  clearDialogOpen.value = false
}

function useFallbackArtwork(event) {
  const image = event.currentTarget
  if (image.getAttribute('src') !== vinylArtwork) image.src = vinylArtwork
}
</script>

<template>
  <div class="@container">
    <h1 class="mb-6 text-[32px] font-bold max-desktop:mb-5 max-desktop:text-[26px]">Главная</h1>

    <div class="mb-8 grid grid-cols-2 gap-[22px] desktop:auto-rows-fr @max-[740px]:grid-cols-1 @max-[740px]:gap-4">
      <button
        type="button"
        v-for="action in listeningActions"
        :key="action.id"
        :style="action.theme"
        @click="action.activate()"
        class="flex cursor-pointer items-center gap-[22px] rounded-3xl border border-(--control-border)
               bg-[rgb(var(--card-accent)/8%)] p-6 text-left text-white
               hover:border-(--control-border-hover) hover:bg-[rgb(var(--card-accent)/15%)]
               desktop:min-h-32 desktop:border-[rgb(var(--card-accent)/49%)] desktop:bg-[rgb(var(--card-accent)/16%)]
               desktop:hover:border-(--control-border-hover) desktop:hover:bg-[rgb(var(--card-accent)/23%)]
               @max-[740px]:gap-[18px] @max-[740px]:p-5 @max-[380px]:gap-3 @max-[380px]:p-4"
      >
        <span
          class="grid size-[68px] shrink-0 place-items-center rounded-[18px]
                 border border-[rgb(var(--card-accent)/25%)] bg-[rgb(var(--card-accent)/12%)]
                 shadow-[0_0_15px_rgb(var(--card-accent)/20%)]
                 desktop:border-[rgb(var(--card-accent)/40%)] desktop:bg-[rgb(var(--card-accent)/22%)]
                 @max-[740px]:size-[60px]"
        >
          <img :src="action.icon" alt="" width="34" height="34" class="h-auto w-[48%] brightness-0 invert" />
        </span>
        <span>
          <span
            class="mb-1.5 block bg-[linear-gradient(135deg,#fff,var(--card-title-end))] bg-clip-text
                   text-[20px] font-bold text-transparent @max-[740px]:text-lg"
          >{{ action.title }}</span>
          <span class="block text-sm/[1.35] text-muted">{{ action.description }}</span>
        </span>
        <ArrowRight :size="21" class="ml-auto shrink-0 opacity-40 desktop:opacity-65" aria-hidden="true" />
      </button>
    </div>

    <section
      v-if="favoriteTracks.length"
      aria-labelledby="home-favorites-title"
      class="mt-1.5 flex flex-col gap-3"
    >
      <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-white/[0.07] pb-2">
        <div class="flex min-w-0 items-center gap-2.5">
          <RouterLink
            :to="{ name: 'favorites' }"
            class="group/heading flex min-w-0 items-center gap-1.5 rounded-md
                   focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <h2
              id="home-favorites-title"
              class="truncate bg-[linear-gradient(135deg,#fff,#ffa3d9)] bg-clip-text text-[20px] font-bold
                     tracking-[-0.3px] text-transparent motion-safe:transition-opacity group-hover/heading:opacity-85"
            >
              Любимые треки
            </h2>
            <ChevronRight
              :size="18"
              :stroke-width="2.5"
              class="mt-px shrink-0 text-white/45 motion-safe:transition-[transform,color]
                     group-hover/heading:translate-x-[3px] group-hover/heading:text-white"
              aria-hidden="true"
            />
          </RouterLink>
          <span
            class="shrink-0 rounded-full border border-[#ec4899]/25 bg-[#ec4899]/12 px-2 py-0.5
                   text-xs font-semibold text-[#ffa3d9] tabular-nums"
          >
            {{ formatTrackCount(favoriteTracks.length) }}
          </span>
        </div>

        <div class="flex shrink-0 items-center gap-2.5">
          <button
            v-if="playableFavorites.length"
            type="button"
            class="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/12
                   bg-white/[0.08] px-3.5 py-1.5 text-[13px] font-semibold text-white
                   motion-safe:transition-colors hover:border-[#6d30ff]/60 hover:bg-[#6d30ff]/35"
            title="Воспроизвести всё"
            @click="playFavorites"
          >
            <Play :size="13" fill="currentColor" class="ml-px shrink-0" aria-hidden="true" />
            <span>Слушать</span>
          </button>

          <button
            type="button"
            class="grid size-8 cursor-pointer place-items-center rounded-[10px] border border-white/[0.06]
                   bg-white/[0.03] text-white/45 motion-safe:transition-colors
                   hover:border-red-500/25 hover:bg-red-500/12 hover:text-[#ff8a8a]"
            aria-label="Очистить любимые треки"
            title="Очистить список"
            @click="clearDialogOpen = true"
          >
            <Trash2 :size="15" aria-hidden="true" />
          </button>
        </div>
      </div>

      <ul
        class="grid grid-cols-1 gap-1 @[560px]:grid-cols-2 @[560px]:gap-x-3.5 @[560px]:gap-y-1.5
               @[900px]:grid-cols-3 @[900px]:gap-x-[18px] @[900px]:gap-y-2"
      >
        <li
          v-for="track in favoriteTracks"
          :key="track.id"
          class="group relative flex min-w-0 items-center gap-3 rounded-[10px] border border-transparent
                 px-2.5 py-[7px] motion-safe:transition-colors hover:bg-white/[0.07] active:bg-white/[0.11]
                 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-white
                 max-desktop:px-1.5 max-desktop:py-1.5"
        >
          <div
            class="relative size-[42px] shrink-0 overflow-hidden rounded-lg bg-white/[0.05]
                   shadow-[0_3px_8px_rgba(0,0,0,0.35)] max-desktop:size-[38px]"
          >
            <img
              :src="track.cover || vinylArtwork"
              alt=""
              width="42"
              height="42"
              loading="lazy"
              class="block size-full object-cover"
              @error="useFallbackArtwork"
            />
            <span
              v-if="trackLocation(track)"
              class="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/45
                     text-white opacity-0 motion-safe:transition-opacity
                     group-hover:opacity-100 group-has-[a:focus-visible]:opacity-100"
              aria-hidden="true"
            >
              <Play :size="14" fill="currentColor" class="ml-0.5" />
            </span>
          </div>

          <div class="flex min-w-0 flex-1 flex-col justify-center text-left">
            <RouterLink
              v-if="trackLocation(track)"
              :to="trackLocation(track)"
              class="truncate text-[14px]/[1.3] font-bold text-white max-desktop:text-[13px]
                     after:absolute after:inset-0 after:rounded-[10px] after:content-['']
                     focus-visible:outline-none"
              :title="track.title"
              @click="syncPlaybackQueue"
            >
              {{ track.title }}
            </RouterLink>
            <p
              v-else
              class="truncate text-[14px]/[1.3] font-bold text-white max-desktop:text-[13px]"
              :title="track.title"
            >
              {{ track.title }}
            </p>
            <p class="mt-0.5 truncate text-[12px]/[1.2] text-white/55 max-desktop:text-[11px]" :title="track.artist">
              {{ track.artist }}
            </p>
          </div>

          <div class="relative z-[1] ml-auto flex shrink-0 items-center gap-2">
            <button
              type="button"
              class="relative flex size-7 cursor-pointer items-center justify-center rounded-full border-0
                     bg-transparent text-[#ff3366] after:absolute after:-inset-1.5 after:content-['']
                     motion-safe:transition-[color,transform] motion-safe:hover:scale-[1.18]
                     focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              title="Удалить из любимых"
              :aria-label="`Удалить из любимых: ${track.title} — ${track.artist}`"
              aria-pressed="true"
              @click="toggleFavorite(track)"
            >
              <HeartIcon :size="16" filled />
            </button>

            <span
              v-if="formatDuration(track.duration)"
              class="min-w-[34px] text-right text-xs text-white/45 tabular-nums"
            >
              {{ formatDuration(track.duration) }}
            </span>
          </div>
        </li>
      </ul>
    </section>

    <ConfirmDialog
      :open="clearDialogOpen"
      title="Очистить любимые треки?"
      message="Вы уверены, что хотите удалить все треки из списка любимых? Это действие нельзя отменить."
      confirm-label="Очистить"
      danger
      @confirm="confirmClearFavorites"
      @cancel="clearDialogOpen = false"
    />
  </div>
</template>
