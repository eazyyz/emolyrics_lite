import { computed, ref, toValue } from 'vue'

const collator = new Intl.Collator('ru', { sensitivity: 'base', numeric: true })
const sortableColumns = new Set(['title', 'date', 'duration'])

/** Numeric seconds, numeric strings, and m:ss / h:mm:ss duration strings. */
export function durationSeconds(value) {
  if (typeof value === 'string' && value.includes(':')) {
    const parts = value.trim().split(':')
    if (parts.length < 2 || parts.length > 3 || parts.some(part => !/^\d+$/.test(part))) return 0
    const numbers = parts.map(Number)
    if (numbers.slice(1).some(part => part >= 60)) return 0
    const seconds = numbers.reduce((total, part) => total * 60 + part, 0)
    return Number.isFinite(seconds) ? seconds : 0
  }
  if (typeof value !== 'number' && typeof value !== 'string') return 0
  const seconds = Number(value)
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : 0
}

export function getTrackDate(track, index, dateField) {
  if (typeof dateField === 'function') return dateField(track, index)
  if (dateField) return track[dateField]
  return track.timestamp ?? track.playedAt ?? track.addedAt ?? track.createdAt
}

function sortValue(track, index, key, dateField) {
  if (key === 'date') {
    const raw = getTrackDate(track, index, dateField)
    if (raw === null || raw === undefined || raw === '') return null
    const time = new Date(raw).getTime()
    return Number.isFinite(time) ? time : null
  }
  if (key === 'duration') return durationSeconds(track.duration) || null
  return String(track[key] || '').trim() || null
}

export function useTrackSorting(tracks, { dateField } = {}) {
  const sort = ref(null)

  function toggleSort(key) {
    if (!sortableColumns.has(key)) return
    if (sort.value?.key !== key) sort.value = { key, direction: 'asc' }
    else if (sort.value.direction === 'asc') sort.value = { key, direction: 'desc' }
    else sort.value = null
  }

  const sortedTracks = computed(() => {
    const source = toValue(tracks)
    if (!sort.value) return source
    const { key, direction } = sort.value
    const multiplier = direction === 'asc' ? 1 : -1
    return source
      .map((track, index) => ({ track, index, value: sortValue(track, index, key, dateField) }))
      .sort((a, b) => {
        // Keep missing metadata last in both directions and preserve ties in source order.
        if (a.value === null) return b.value === null ? a.index - b.index : 1
        if (b.value === null) return -1
        const comparison =
          typeof a.value === 'number' ? a.value - b.value : collator.compare(a.value, b.value)
        return comparison * multiplier || a.index - b.index
      })
      .map(({ track }) => track)
  })

  return { sort, sortedTracks, toggleSort }
}
