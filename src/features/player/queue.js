import { shallowRef } from 'vue'

export const playbackQueue = shallowRef([])

export function playerLocation(id) {
  return { name: 'player', params: { trackId: id } }
}
