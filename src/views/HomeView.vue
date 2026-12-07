<script setup>
import { ArrowRight, Clock } from '@lucide/vue'
import { useTemplateRef } from 'vue'
import listenPlaylistIcon from '../assets/listen-playlist.png'
import listenSearchIcon from '../assets/listen-search.png'
import LibraryEmptyState from '../components/LibraryEmptyState.vue'
import PlaylistImportDialog from '../components/PlaylistImportDialog.vue'

const emit = defineEmits(['focus-search'])
const importDialog = useTemplateRef('importDialog')

const listeningActions = [
  {
    id: 'search',
    activate: () => emit('focus-search'),
    title: 'Найти трек',
    description: 'Поиск текста, пословесное караоке и воспроизведение',
    icon: listenSearchIcon,
  },
  {
    id: 'import',
    activate: () => importDialog.value?.show(),
    title: 'Импортировать плейлист',
    description: 'Добавление плейлиста по ссылке',
    icon: listenPlaylistIcon,
  },
]
</script>

<template>
  <div class="home-content">
    <h1>Главная</h1>

    <div class="listening-actions">
      <button
        type="button"
        v-for="action in listeningActions"
        :key="action.id"
        :aria-haspopup="action.id === 'import' ? 'dialog' : undefined"
        @click="action.activate()"
        :class="['listening-card cursor-pointer text-left', { 'listening-card-playlist': action.id === 'import' }]"
      >
        <span class="listening-icon"><img :src="action.icon" alt="" width="34" height="34" /></span>
        <span class="listening-card-text">
          <span class="listening-card-title">{{ action.title }}</span>
          <span class="listening-card-description">{{ action.description }}</span>
        </span>
        <ArrowRight :size="21" class="listening-arrow" aria-hidden="true" />
      </button>
    </div>

    <section class="library-section" aria-labelledby="recently-played-title">
      <h2 id="recently-played-title">Недавно слушали</h2>
      <LibraryEmptyState
        inline-on-desktop
        title="История прослушиваний пока пуста."
        description="Все прослушанные вами треки будут автоматически появляться здесь."
      >
        <template #icon><Clock :size="48" :stroke-width="1.8" class="min-[769px]:size-5" /></template>
      </LibraryEmptyState>
    </section>
    <PlaylistImportDialog ref="importDialog" />
  </div>
</template>
