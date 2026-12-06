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
  <div class="app-shell">
    <AppNavigation />

    <div class="app-workspace">
      <TrackSearchBar />

      <main ref="main" class="main-content">
        <RouterView />
      </main>
    </div>
  </div>
</template>
