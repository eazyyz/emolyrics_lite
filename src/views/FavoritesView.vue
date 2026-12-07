<script setup>
import { computed, ref } from 'vue'
import { Play, Shuffle } from '@lucide/vue'
import FavoriteTrackTable from '../components/FavoriteTrackTable.vue'
import HeartIcon from '../components/HeartIcon.vue'
import LibraryEmptyState from '../components/LibraryEmptyState.vue'
import LibraryPageHeader from '../components/LibraryPageHeader.vue'

const props = defineProps({
  tracks: { type: Array, default: () => [] },
  playTracks: { type: Function, default: undefined },
})

defineEmits(['focus-search'])

const query = ref('')
const visibleTracks = computed(() => {
  const search = query.value.trim().toLocaleLowerCase('ru')
  if (!search) return props.tracks

  return props.tracks.filter(({ title, artist }) =>
    `${title ?? ''} ${artist ?? ''}`.toLocaleLowerCase('ru').includes(search),
  )
})
</script>

<template>
  <div class="w-full">
    <LibraryPageHeader
      title="Любимые треки"
      label="Плейлист"
      description="Ваша персональная коллекция"
      cover-class="min-[769px]:border-0 min-[769px]:bg-[linear-gradient(135deg,#450af5,#8b5cf6,#ec4899)]"
      stack-on-mobile
    >
      <template #icon><HeartIcon :size="54" /></template>
    </LibraryPageHeader>

    <LibraryEmptyState
      v-if="!tracks.length"
      title="У вас пока нет любимых треков."
      description="Добавляйте треки в любимые, нажимая на сердечко в плеере во время прослушивания."
    >
      <template #icon><HeartIcon :size="48" /></template>
      <template #actions>
        <button type="button" class="control-action library-action border-white bg-white text-black"
                @click="$emit('focus-search')">Найти музыку</button>
      </template>
    </LibraryEmptyState>

    <section v-else class="@container" aria-label="Коллекция треков">
      <div class="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button" class="control-action size-10 rounded-full p-0 max-[769px]:enabled:bg-white max-[769px]:enabled:text-black"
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
        <input
          v-model="query" type="search" class="control-field search-field flex-[1_1_210px] text-sm"
          aria-label="Поиск по любимым трекам" placeholder="Поиск по названию…"
        />
      </div>
      <FavoriteTrackTable v-if="visibleTracks.length" :tracks="visibleTracks" />
      <div v-else class="flex flex-wrap items-center gap-3 border-y border-divider py-5">
        <p role="status" class="text-muted">По этому запросу ничего не найдено</p>
        <button type="button" class="control-action" @click="query = ''">Сбросить поиск</button>
      </div>
      <p class="mt-3 text-sm text-muted">Всего треков: {{ tracks.length }}</p>
    </section>
  </div>
</template>
