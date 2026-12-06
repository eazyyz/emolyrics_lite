<script setup>
import { ArrowRight, Clock } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import listenPlaylistIcon from '../assets/listen-playlist.png'
import listenSearchIcon from '../assets/listen-search.png'
import LibraryEmptyState from '../components/LibraryEmptyState.vue'

const listeningActions = [
  {
    route: 'listen',
    title: 'Слушать сейчас',
    description: 'Поиск текста, пословесное караоке и воспроизведение',
    icon: listenSearchIcon,
  },
  {
    route: 'listen-playlist',
    title: 'Слушать плейлист',
    description: 'Импорт плейлиста, поиск текстов и воспроизведение',
    icon: listenPlaylistIcon,
  },
]
</script>

<template>
  <div class="home-content">
    <h1>Главная</h1>

    <div class="listening-actions">
      <RouterLink
        v-for="action in listeningActions"
        :key="action.route"
        :to="{ name: action.route }"
        :class="['listening-card', { 'listening-card-playlist': action.route === 'listen-playlist' }]"
      >
        <span class="listening-icon"><img :src="action.icon" alt="" width="34" height="34" /></span>
        <div class="listening-card-text">
          <h2>{{ action.title }}</h2>
          <p>{{ action.description }}</p>
        </div>
        <ArrowRight :size="21" class="listening-arrow" aria-hidden="true" />
      </RouterLink>
    </div>

    <section class="library-section" aria-labelledby="recently-played-title">
      <h2 id="recently-played-title">Недавно слушали</h2>
      <LibraryEmptyState
        title="История прослушиваний пока пуста."
        description="Все прослушанные вами треки будут автоматически появляться здесь."
      >
        <template #icon><Clock :size="48" :stroke-width="1.8" /></template>
      </LibraryEmptyState>
    </section>
  </div>
</template>
