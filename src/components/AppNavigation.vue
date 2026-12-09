<script setup>
import { Disc, House } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import brandLogo from '../assets/brand-logo-mono.png'
import HeartIcon from './HeartIcon.vue'

const destinations = [
  { label: 'Домой', icon: House, name: 'home' },
  { label: 'Любимые треки', mobileLabel: 'Любимые', icon: HeartIcon, name: 'favorites' },
  { label: 'Плейлисты', icon: Disc, name: 'playlists' },
]
</script>

<template>
  <header class="bg-black max-desktop:contents">
    <RouterLink
      :to="{ name: 'home' }"
      class="flex items-center pr-6 pl-5 focus-visible:outline-offset-[-4px] desktop:mb-1 desktop:min-h-14 desktop:pt-2
             max-desktop:row-start-1 max-desktop:min-h-[calc(56px+env(safe-area-inset-top,0px))]
             max-desktop:justify-center max-desktop:border-b max-desktop:border-divider
             max-desktop:px-5 max-desktop:pt-[env(safe-area-inset-top,0px)]"
    >
      <img :src="brandLogo" alt="EmoLyrics — домой" width="480" height="94" class="h-auto w-[170px] max-desktop:w-[140px]" />
    </RouterLink>

    <nav
      class="grid gap-1 px-3 py-2 max-desktop:row-start-3 max-desktop:min-h-[60px]
             max-desktop:grid-cols-3 max-desktop:border-t max-desktop:border-divider
             max-desktop:p-1.5 max-desktop:pb-[calc(6px+env(safe-area-inset-bottom,0px))]"
      aria-label="Основная навигация"
    >
      <RouterLink
        v-for="destination in destinations"
        :key="destination.name"
        :to="{ name: destination.name }"
        class="flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-[15px]/5 text-muted
               hover:bg-neutral-900 hover:text-white desktop:motion-safe:transition-colors desktop:hover:bg-content aria-[current=page]:bg-surface aria-[current=page]:font-bold
               aria-[current=page]:text-white desktop:aria-[current=page]:bg-neutral-800
               max-desktop:min-h-[46px] max-desktop:flex-col max-desktop:justify-center
               max-desktop:gap-1 max-desktop:p-1 max-desktop:text-[11px] max-desktop:leading-tight"
      >
        <span class="grid size-[18px] shrink-0 place-items-center" aria-hidden="true">
          <component :is="destination.icon" :size="18"
                     :class="{ 'desktop:scale-110': destination.name === 'favorites' }" />
        </span>
        <span :class="{ 'max-desktop:hidden': destination.mobileLabel }">{{ destination.label }}</span>
        <span v-if="destination.mobileLabel" class="hidden max-desktop:inline">{{ destination.mobileLabel }}</span>
      </RouterLink>
    </nav>
  </header>
</template>
