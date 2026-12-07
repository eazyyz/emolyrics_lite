<script setup>
import { CirclePlay, Disc, House } from '@lucide/vue'
import { RouterLink, useRoute } from 'vue-router'
import brandLogo from '../assets/brand-logo-mono.png'
import HeartIcon from './HeartIcon.vue'

const route = useRoute()

const destinations = [
  { label: 'Домой', icon: House, name: 'home' },
  { label: 'Слушать сейчас', mobileLabel: 'Слушать', icon: CirclePlay, name: 'listen' },
  { label: 'Любимые треки', mobileLabel: 'Любимые', icon: HeartIcon, name: 'favorites' },
  { label: 'Плейлисты', icon: Disc, name: 'playlists' },
]
</script>

<template>
  <header class="border-r border-divider bg-black max-[769px]:contents">
    <RouterLink
      :to="{ name: 'home' }"
      class="flex min-h-[60px] items-center px-5 focus-visible:outline-offset-[-4px]
             max-[769px]:row-start-1 max-[769px]:min-h-[calc(56px+env(safe-area-inset-top,0px))]
             max-[769px]:justify-center max-[769px]:border-b max-[769px]:border-divider
             max-[769px]:pt-[env(safe-area-inset-top,0px)]"
    >
      <img :src="brandLogo" alt="EmoLyrics — домой" width="480" height="94" class="h-auto w-[156px] max-[769px]:w-[140px]" />
    </RouterLink>

    <nav
      class="grid gap-1 px-3 py-2 max-[769px]:row-start-3 max-[769px]:min-h-[60px]
             max-[769px]:grid-cols-4 max-[769px]:border-t max-[769px]:border-divider
             max-[769px]:p-1.5 max-[769px]:pb-[calc(6px+env(safe-area-inset-bottom,0px))]"
      aria-label="Основная навигация"
    >
      <RouterLink
        v-for="destination in destinations"
        :key="destination.name"
        :to="{ name: destination.name }"
        :data-section-active="route.name === 'listen-playlist' && destination.name === 'listen' || undefined"
        class="flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted
               hover:bg-neutral-900 hover:text-white aria-[current=page]:bg-surface aria-[current=page]:font-bold
               aria-[current=page]:text-white data-[section-active=true]:bg-surface data-[section-active=true]:text-white
               max-[769px]:min-h-[46px] max-[769px]:flex-col max-[769px]:justify-center
               max-[769px]:gap-1 max-[769px]:p-1 max-[769px]:text-[11px] max-[769px]:leading-tight"
      >
        <component :is="destination.icon" :size="18" class="shrink-0" aria-hidden="true" />
        <span :class="{ 'max-[769px]:hidden': destination.mobileLabel }">{{ destination.label }}</span>
        <span v-if="destination.mobileLabel" class="hidden max-[769px]:inline">{{ destination.mobileLabel }}</span>
      </RouterLink>
    </nav>
  </header>
</template>
