<script setup>
import { onMounted, ref, useTemplateRef, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppNavigation from './components/AppNavigation.vue'
import AuthDialog from './components/AuthDialog.vue'
import PageHistoryNavigation from './components/PageHistoryNavigation.vue'
import TrackSearchBar from './components/TrackSearchBar.vue'
import { useAuthStore } from './stores/auth.js'
import PlayerView from './views/PlayerView.vue'

const route = useRoute()
const main = ref(null)
const searchBar = useTemplateRef('searchBar')
const activeTrackId = ref(null)
const authStore = useAuthStore()

onMounted(() => {
  authStore.restoreSession()
})

watch(() => route.path, () => main.value?.scrollTo(0, 0))
watch(() => [route.name, route.params.trackId], ([name, id]) => {
  if (name === 'player') activeTrackId.value = String(id ?? '')
}, { immediate: true })

function openSearch() {
  searchBar.value?.focus()
}
</script>

<template>
  <div class="grid h-dvh grid-cols-[250px_minmax(0,1fr)] max-desktop:grid-cols-1 max-desktop:grid-rows-[auto_minmax(0,1fr)_auto]">
    <AppNavigation />

    <div class="grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)] max-desktop:row-start-2">
      <header class="relative z-40">
        <PageHistoryNavigation />
        <TrackSearchBar ref="searchBar" />
      </header>

      <div class="grid min-h-0 min-w-0 grid-rows-[minmax(0,1fr)_auto]
                  desktop:ml-2 desktop:rounded-tl-[18px] desktop:bg-content
                  desktop:[box-shadow:inset_0_0_0_1px_hsla(0,0%,100%,.06)]">
        <main ref="main" class="app-scroll overflow-auto px-4 pt-6 pb-8 lg:px-8
                      max-desktop:px-3.5 max-desktop:pt-4 max-desktop:pb-[18px]">
          <RouterView v-slot="{ Component }">
            <component :is="Component" v-if="route.name !== 'player'" @focus-search="openSearch" />
          </RouterView>
          <PlayerView v-if="activeTrackId !== null" v-show="route.name === 'player'"
                      :track-id="activeTrackId" :visible="route.name === 'player'"
                      @focus-search="openSearch" @select-track="activeTrackId = $event" />
        </main>
        <div id="player-dock" class="min-w-0 has-[.player-bar]:mt-2 has-[.player-bar]:mb-3.5
                                    ml-2 mr-2.5 max-desktop:has-[.player-bar]:mt-1
                                    max-desktop:has-[.player-bar]:mb-2"></div>
      </div>
    </div>

    <AuthDialog />
  </div>
</template>
