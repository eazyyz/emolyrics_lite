import { computed, ref } from 'vue'

const storageKey = 'emolyrics-lite:favorites'
const favorites = ref(readFavorites())
const tracks = computed(() => [...favorites.value.values()])

function readFavorites() {
  const saved = new Map()
  try {
    const entries = JSON.parse(window.localStorage.getItem(storageKey))
    if (Array.isArray(entries)) {
      for (const track of entries) {
        if (typeof track?.id === 'string' && typeof track.title === 'string' && typeof track.artist === 'string') {
          saved.set(track.id, track)
        }
      }
    }
  } catch {
    // An unavailable or unreadable cache starts with an empty collection.
  }
  return saved
}

function isFavorite(id) {
  return favorites.value.has(id)
}

function toggleFavorite(track) {
  if (!favorites.value.delete(track.id)) {
    favorites.value.set(track.id, { ...track, timestamp: Date.now() })
  }

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(tracks.value))
  } catch {
    // Keep the collection usable for this visit if storage is unavailable.
  }
}

export function useFavoriteTracks() {
  return { tracks, isFavorite, toggleFavorite }
}
