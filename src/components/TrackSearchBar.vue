<script setup>
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Disc, Search, X } from '@lucide/vue'
import { useRequest } from '../composables/useRequest.js'
import { searchTracks } from '../services/catalog.js'
import { useFavoritesStore } from '../stores/favorites.js'
import { playerLocation, usePlayerStore } from '../stores/player.js'
import { formatTrackTime } from '../utils/formatTrackTime.js'
import RequestState from './RequestState.vue'
import HeartIcon from './HeartIcon.vue'

const route = useRoute()
const router = useRouter()
const form = useTemplateRef('form')
const searchInput = useTemplateRef('searchInput')
const query = ref('')
const open = ref(false)
const active = ref(-1)
const favoritesStore = useFavoritesStore()
const playerStore = usePlayerStore()
const { isFavorite, toggleFavorite } = favoritesStore

const term = computed(() => open.value && query.value.trim().length >= 2 ? query.value.trim() : '')
const { data, loading, error, retry } = useRequest(term, async (value, signal) => {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort)
      resolve()
    }, 250)
    function abort() {
      clearTimeout(timer)
      reject(signal.reason)
    }
    signal.addEventListener('abort', abort, { once: true })
  })
  signal.throwIfAborted()
  return searchTracks(value, signal)
}, 'Не удалось найти треки.')
const suggestions = computed(() => data.value ?? [])
const activeId = computed(() => active.value >= 0 ? `search-option-${active.value}` : undefined)
const skeletonRows = [
  { title: 'w-3/5', artist: 'w-2/5' },
  { title: 'w-1/2', artist: 'w-1/3' },
  { title: 'w-2/3', artist: 'w-1/2' },
  { title: 'w-5/12', artist: 'w-1/4' },
  { title: 'w-7/12', artist: 'w-2/5' },
]

watch(() => route.fullPath, () => {
  open.value = false
  query.value = ''
}, { immediate: true })
watch(term, () => { active.value = -1 }, { flush: 'sync' })

function focusSearch() {
  open.value = true
  searchInput.value?.focus()
}

function selectTrack(track) {
  playerStore.setQueue(suggestions.value)
  open.value = false
  query.value = ''
  searchInput.value?.blur()
  router.push(playerLocation(track.id))
}

function submitSearch() {
  const track = suggestions.value[active.value] ?? suggestions.value[0]
  if (track) selectTrack(track)
  else focusSearch()
}

function handleKey(event) {
  if (event.key === 'Escape' && open.value) {
    event.preventDefault()
    open.value = false
    return
  }
  const direction = { ArrowDown: 1, ArrowUp: -1 }[event.key]
  if (!direction) return
  if (!open.value) {
    open.value = true
    return
  }
  if (!suggestions.value.length) return
  event.preventDefault()
  active.value = Math.max(0, Math.min(active.value + direction, suggestions.value.length - 1))
  nextTick(() => document.getElementById(activeId.value)?.scrollIntoView({ block: 'nearest' }))
}

function onFocusOut(event) {
  if (!form.value?.contains(event.relatedTarget)) open.value = false
}

function clear() {
  query.value = ''
  searchInput.value?.focus()
}

function retrySuggestions() {
  searchInput.value?.focus()
  retry()
}

defineExpose({ focus: focusSearch })
</script>

<template>
  <div class="grid place-items-center py-2.5 max-desktop:px-3.5 max-desktop:pt-4 max-desktop:pb-3">
    <form ref="form" class="relative h-10 w-1/2 max-w-[720px] min-w-0 max-desktop:w-full" role="search"
          aria-label="Поиск музыки" @submit.prevent="submitSearch" @focusout="onFocusOut">
      <div class="group absolute inset-x-0 top-0 rounded-t-[20px] bg-[#2a2a2a] text-muted"
           :class="term ? 'rounded-b-xl shadow-xl' : 'rounded-b-[20px]'">
        <div class="flex h-10 min-w-0 items-center pr-2">
          <button type="button" class="grid h-full w-[43px] shrink-0 cursor-pointer place-items-center rounded-full hover:text-white group-focus-within:text-white"
                  aria-label="Поиск треков" @click="focusSearch">
            <Search :size="17" aria-hidden="true" />
          </button>
          <input ref="searchInput" v-model="query" type="text" inputmode="search" autocomplete="off"
                 class="h-full w-full min-w-0 appearance-none border-0 bg-transparent placeholder:text-muted focus-visible:outline-none"
                 aria-label="Поиск по названию трека или исполнителю" placeholder="Трек или исполнитель…"
                 role="combobox" aria-autocomplete="list" :aria-expanded="Boolean(term)"
                 aria-controls="track-suggestions" aria-haspopup="grid" :aria-activedescendant="activeId"
                 @focus="open = true" @input="open = true" @keydown="handleKey" />
          <button v-if="query" type="button" class="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full hover:text-white"
                  aria-label="Очистить поиск" @click="clear"><X :size="17" aria-hidden="true" /></button>
        </div>

        <div v-show="term" class="border-t border-divider p-1">
          <div v-if="loading" aria-busy="true" class="max-h-[min(48dvh,370px)] overflow-hidden">
            <p role="status" class="sr-only">Поиск треков…</p>
            <div v-for="(row, index) in skeletonRows" :key="index" aria-hidden="true"
                 class="flex min-w-0 items-center rounded-lg px-2">
              <div class="flex min-w-0 flex-1 items-center gap-3 py-2">
                <div class="size-[46px] shrink-0 rounded-md bg-white/[0.08] motion-safe:animate-pulse" />
                <div class="min-w-0 flex-1 space-y-1.5">
                  <div class="h-3.5 rounded bg-white/12 motion-safe:animate-pulse" :class="row.title" />
                  <div class="h-3 rounded bg-white/[0.07] motion-safe:animate-pulse" :class="row.artist" />
                </div>
                <div class="h-3 w-8 shrink-0 rounded bg-white/[0.07] motion-safe:animate-pulse" />
              </div>
              <div class="ml-1 grid size-11 shrink-0 place-items-center">
                <div class="size-4 rounded-full bg-white/[0.07] motion-safe:animate-pulse" />
              </div>
            </div>
          </div>
          <RequestState v-else :error="error" @retry="retrySuggestions">
            <p v-if="!suggestions.length && term" class="p-3 text-sm text-muted" role="status">Ничего не найдено</p>
          </RequestState>
          <div id="track-suggestions" role="grid" aria-label="Подсказки поиска"
               class="max-h-[min(48dvh,370px)] overflow-auto overscroll-contain">
            <div v-for="(track, index) in suggestions" :key="track.id" role="row" :aria-selected="index === active"
                 class="flex min-w-0 items-center rounded-lg px-2 hover:bg-white/10 aria-selected:bg-white/15">
              <div :id="`search-option-${index}`" role="gridcell" class="min-w-0 flex-1">
                <button type="button" tabindex="-1" class="flex w-full min-w-0 cursor-pointer items-center gap-3 py-2 text-left"
                        @mousedown.prevent @click="selectTrack(track)">
                  <img v-if="track.cover" :src="track.cover" alt="" class="size-[46px] shrink-0 rounded-md object-cover" />
                  <Disc v-else :size="24" class="size-[46px] shrink-0 p-1.5 text-muted" aria-hidden="true" />
                  <span class="min-w-0 flex-1">
                    <span class="block truncate text-base/5 font-bold text-white">{{ track.title }}</span>
                    <span class="block truncate text-sm/4 text-muted">{{ track.artist }}</span>
                  </span>
                  <span v-if="track.duration" class="shrink-0 text-xs tabular-nums text-muted">{{ formatTrackTime(Math.floor(track.duration)) }}</span>
                </button>
              </div>
              <div role="gridcell" class="shrink-0">
                <button type="button" class="ml-1 grid size-11 cursor-pointer place-items-center rounded-lg text-muted hover:text-white aria-pressed:text-white"
                        :tabindex="index === Math.max(0, active) ? 0 : -1"
                        :aria-label="`В любимых: ${track.title} — ${track.artist}`" :aria-pressed="isFavorite(track.id)"
                        @keydown.esc.prevent.stop="focusSearch(); open = false" @mousedown.prevent @click="toggleFavorite(track)">
                  <HeartIcon :size="17" :filled="isFavorite(track.id)" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  </div>
</template>
