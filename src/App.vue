<script setup>
import { ref, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppNavigation from './components/AppNavigation.vue'
import TrackSearchBar from './components/TrackSearchBar.vue'

const route = useRoute()
const main = ref(null)

watch(() => route.path, () => main.value?.scrollTo(0, 0))
</script>

<template>
  <div class="grid h-dvh grid-cols-[280px_minmax(0,1fr)] max-[769px]:grid-cols-1 max-[769px]:grid-rows-[auto_minmax(0,1fr)_auto]">
    <AppNavigation />

    <div class="grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)] max-[769px]:row-start-2">
      <TrackSearchBar :home="route.name === 'home'" />

      <main ref="main" class="app-scroll overflow-auto px-4 pt-6 pb-8 min-[1024px]:px-8 max-[769px]:px-3.5 max-[769px]:pt-4 max-[769px]:pb-[18px]">
        <RouterView />
      </main>
    </div>
  </div>
</template>
