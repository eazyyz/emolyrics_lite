<script setup>
import { useFavoriteTracks } from '../composables/useFavoriteTracks.js'
import { playerLocation } from '../features/player/queue.js'
import { isCatalogTrackId } from '../services/catalog.js'
import TrackTable from './TrackTable.vue'

defineProps({
  tracks: { type: Array, required: true },
  sort: { type: Object, default: null },
})

const emit = defineEmits(['favorite-toggle', 'open-track', 'sort-change'])
const { isFavorite, toggleFavorite } = useFavoriteTracks()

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
