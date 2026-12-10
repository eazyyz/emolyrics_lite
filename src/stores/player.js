import { defineStore } from 'pinia'
import { shallowRef } from 'vue'

export function playerLocation(id) {
  return { name: 'player', params: { trackId: id } }
}

export const usePlayerStore = defineStore('player', () => {
  const queue = shallowRef([])

  function setQueue(tracks) {
    queue.value = Array.isArray(tracks) ? tracks : []
  }

  return { queue, setQueue }
})
