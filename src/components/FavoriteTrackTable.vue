<script setup>
import { useFavoritesStore } from '../stores/favorites.js'
import { playerLocation } from '../stores/player.js'
import { isCatalogTrackId } from '../services/catalog.js'
import TrackTable from './TrackTable.vue'

defineProps({
  tracks: { type: Array, required: true },
  sort: { type: Object, default: null },
})

const emit = defineEmits(['favorite-toggle', 'open-track', 'sort-change'])
const favoritesStore = useFavoritesStore()
const { isFavorite, toggleFavorite } = favoritesStore

function toggleTrack({ track, hadFocus }) {
  toggleFavorite(track)
  emit('favorite-toggle', hadFocus)
}

function trackLocation(track) {
  return isCatalogTrackId(track.id) ? playerLocation(track.id) : null
}
</script>

<template>
  <TrackTable :tracks="tracks" :sort="sort" sortable label="Любимые треки" show-date date-field="timestamp"
              :is-favorite="isFavorite" :track-location="trackLocation" @favorite-toggle="toggleTrack"
              @open-track="$emit('open-track')" @sort-change="$emit('sort-change', $event)" />
</template>
