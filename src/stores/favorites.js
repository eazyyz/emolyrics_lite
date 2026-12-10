import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

function isValidTrack(track) {
  return typeof track?.id === 'string' && typeof track.title === 'string' && typeof track.artist === 'string'
}

export const useFavoritesStore = defineStore(
  'favorites',
  () => {
    const tracks = ref([])
    const favoriteIds = computed(() => new Set(tracks.value.map(track => track.id)))

    function isFavorite(id) {
      return favoriteIds.value.has(id)
    }

    function toggleFavorite(track) {
      const index = tracks.value.findIndex(item => item.id === track.id)
      if (index === -1) {
        tracks.value.push({ ...track, timestamp: Date.now() })
      } else {
        tracks.value.splice(index, 1)
      }
    }

    function clearFavorites() {
      tracks.value = []
    }

    return { tracks, favoriteIds, isFavorite, toggleFavorite, clearFavorites }
  },
  {
    persist: {
      key: 'emolyrics-lite:favorites',
      pick: ['tracks'],
      serializer: {
        serialize: state => JSON.stringify(state.tracks ?? []),
        deserialize: raw => {
          try {
            const parsed = JSON.parse(raw)
            const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.tracks) ? parsed.tracks : []
            const unique = new Map()
            for (const track of list) {
              if (isValidTrack(track)) unique.set(track.id, track)
            }
            return { tracks: [...unique.values()] }
          } catch {
            return { tracks: [] }
          }
        },
      },
    },
  },
)
