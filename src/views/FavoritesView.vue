<script setup>
import { storeToRefs } from 'pinia'
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { Play, Search, Shuffle, X } from '@lucide/vue'
import FavoriteTrackTable from '../components/FavoriteTrackTable.vue'
import HeartIcon from '../components/HeartIcon.vue'
import LibraryEmptyState from '../components/LibraryEmptyState.vue'
import LibraryPageHeader from '../components/LibraryPageHeader.vue'
import { useTrackSorting } from '../composables/useTrackSorting.js'
import { isCatalogTrackId } from '../services/catalog.js'
import { useFavoritesStore } from '../stores/favorites.js'
import { usePlayerStore } from '../stores/player.js'
import { filterTracks } from '../utils/filterTracks.js'

defineProps({
  playTracks: { type: Function, default: undefined },
})

defineEmits(['focus-search'])

const query = ref('')
const filterInput = useTemplateRef('filterInput')
const findMusicButton = useTemplateRef('findMusicButton')
const resetButton = useTemplateRef('resetButton')
const favoritesStore = useFavoritesStore()
const playerStore = usePlayerStore()
const { tracks } = storeToRefs(favoritesStore)
const { sort, sortedTracks, toggleSort } = useTrackSorting(tracks, { dateField: 'timestamp' })
const visibleTracks = computed(() => filterTracks(sortedTracks.value, query.value))

watch(() => tracks.value.length, length => {
  if (!length) {
    query.value = ''
    sort.value = null
  }
}, { flush: 'sync' })

function resetFilter() {
  query.value = ''
  filterInput.value?.focus()
}

function syncPlaybackQueue() {
  playerStore.setQueue(visibleTracks.value.filter(track => isCatalogTrackId(track.id)))
}

async function afterFavoriteToggle(hadFocus) {
  if (!hadFocus) return

  await nextTick()
  const focusTarget = findMusicButton.value ?? resetButton.value ?? filterInput.value
  focusTarget?.focus()
}
</script>

<template>
  <div class="w-full">
    <LibraryPageHeader
      title="Любимые треки"
      label="Плейлист"
      description="Ваша персональная коллекция"
      cover-class="desktop:border-0 desktop:bg-[linear-gradient(135deg,#450af5,#8b5cf6,#ec4899)]"
    >
      <template #icon><HeartIcon :size="54" /></template>
    </LibraryPageHeader>

    <LibraryEmptyState
      v-if="!tracks.length"
      title="У вас пока нет любимых треков."
      description="Нажмите на сердечко рядом с треком в результатах поиска."
    >
      <template #icon><HeartIcon :size="48" /></template>
      <template #actions>
        <button ref="findMusicButton" type="button" class="control-action library-action border-white bg-white text-black"
                @click="$emit('focus-search')">Найти музыку</button>
      </template>
    </LibraryEmptyState>

    <section v-else aria-label="Коллекция треков">
      <div class="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <div class="flex shrink-0 items-center gap-2">
          <button
            type="button" class="control-action size-10 rounded-full p-0 max-desktop:enabled:bg-white max-desktop:enabled:text-black"
            aria-label="Воспроизвести всё" :disabled="!playTracks || !visibleTracks.length"
            @click="playTracks(visibleTracks, { shuffle: false })"
          >
            <Play :size="18" fill="currentColor" aria-hidden="true" />
          </button>
          <button
            type="button" class="control-action size-10 rounded-full p-0"
            aria-label="Перемешать и воспроизвести" :disabled="!playTracks || !visibleTracks.length"
            @click="playTracks(visibleTracks, { shuffle: true })"
          >
            <Shuffle :size="18" aria-hidden="true" />
          </button>
        </div>
        <div
          class="group flex h-10 min-w-0 flex-[1_1_210px] max-w-[380px] max-desktop:max-w-none items-center
                 rounded-full border border-white/10 bg-white/[0.06] motion-safe:transition-colors
                 hover:border-white/20 hover:bg-white/[0.08]
                 focus-within:border-white/25 focus-within:bg-white/10
                 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-white"
        >
          <Search
            :size="16"
            class="pointer-events-none ml-3.5 shrink-0 text-white/40 motion-safe:transition-colors group-focus-within:text-white"
            aria-hidden="true"
          />
          <input
            ref="filterInput"
            v-model="query"
            type="text"
            inputmode="search"
            autocomplete="off"
            class="h-full w-full min-w-0 appearance-none border-0 bg-transparent px-2.5 text-sm text-white
                   placeholder:text-white/45 focus-visible:outline-none"
            aria-label="Поиск по любимым трекам"
            placeholder="Поиск в любимых…"
            @keydown.esc="query && resetFilter()"
          />
          <button
            v-if="query"
            type="button"
            class="mr-1 grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-white/50
                   motion-safe:transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Очистить поиск"
            title="Очистить поиск"
            @click="resetFilter"
          >
            <X :size="16" aria-hidden="true" />
          </button>
        </div>
      </div>
      <FavoriteTrackTable v-if="visibleTracks.length" :tracks="visibleTracks" :sort="sort"
                          @favorite-toggle="afterFavoriteToggle" @open-track="syncPlaybackQueue"
                          @sort-change="toggleSort" />
      <div v-else class="flex flex-wrap items-center gap-3 border-y border-divider py-5">
        <p role="status" class="text-muted">По этому запросу ничего не найдено</p>
        <button ref="resetButton" type="button" class="control-action" @click="resetFilter">Сбросить поиск</button>
      </div>
      <p class="mt-3 text-sm text-muted" :role="query.trim() ? 'status' : undefined">
        <template v-if="query.trim()">Найдено {{ visibleTracks.length }} из {{ tracks.length }}</template>
        <template v-else>Всего треков: {{ tracks.length }}</template>
      </p>
    </section>
  </div>
</template>
