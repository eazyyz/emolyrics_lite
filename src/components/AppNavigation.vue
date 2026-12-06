<script setup>
import { CirclePlay, Disc, House } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import brandLogo from '../assets/brand-logo.webp'
import HeartIcon from './HeartIcon.vue'

const destinations = [
  { label: 'Домой', icon: House, name: 'home' },
  { label: 'Слушать сейчас', mobileLabel: 'Слушать', icon: CirclePlay, name: 'listen' },
  { label: 'Любимые треки', mobileLabel: 'Любимые', icon: HeartIcon, name: 'favorites' },
  { label: 'Плейлисты', icon: Disc, name: 'playlists' },
]
</script>

<template>
  <header class="app-navigation">
    <RouterLink :to="{ name: 'home' }" class="logo-area">
      <img :src="brandLogo" alt="EmoLyrics" width="480" height="94" />
    </RouterLink>

    <nav class="navigation-links" aria-label="Основная навигация">
      <RouterLink
        v-for="destination in destinations"
        :key="destination.name"
        :to="{ name: destination.name }"
        :class="['nav-item', { 'has-mobile-label': destination.mobileLabel }]"
      >
        <component :is="destination.icon" :size="18" aria-hidden="true" />
        <span class="nav-label">{{ destination.label }}</span>
        <span v-if="destination.mobileLabel" class="nav-label-mobile">{{ destination.mobileLabel }}</span>
      </RouterLink>
    </nav>
  </header>
</template>
