<script setup>
import { ref, useTemplateRef, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppNavigation from './components/AppNavigation.vue'
import PageHistoryNavigation from './components/PageHistoryNavigation.vue'
import TrackSearchBar from './components/TrackSearchBar.vue'

const route = useRoute()
const main = ref(null)
const searchBar = useTemplateRef('searchBar')

watch(() => route.path, () => main.value?.scrollTo(0, 0))
</script>

<template>
  <div class="grid h-dvh grid-cols-[250px_minmax(0,1fr)] max-[769px]:grid-cols-1 max-[769px]:grid-rows-[auto_minmax(0,1fr)_auto]">
    <AppNavigation />

    <div class="grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)] max-[769px]:row-start-2">
      <header class="relative">
        <PageHistoryNavigation />
        <TrackSearchBar ref="searchBar" />
      </header>

      <main ref="main" class="app-scroll overflow-auto px-4 pt-6 pb-8 min-[1024px]:px-8
                    min-[769px]:ml-2 min-[769px]:rounded-tl-[18px] min-[769px]:bg-content
                    min-[769px]:[border:0.0625rem_solid_hsla(0,0%,100%,.06)]
                    max-[769px]:px-3.5 max-[769px]:pt-4 max-[769px]:pb-[18px]">
        <RouterView @focus-search="searchBar?.focus()" />
      </main>
    </div>
  </div>
</template>
