import { computed, ref, shallowRef, watch } from 'vue'
import { fetchLyricsVariants } from '../services/playerApi.js'

export const lyricsSourceLabels = {
  betterlyrics: 'Better Lyrics',
  betterlyrics_qq: 'QQ Music',
  lrclib: 'LRCLIB',
  lyricsplus: 'LyricsPlus',
  lrcred: 'lrc.red',
  musixmatch: 'Musixmatch',
  genius: 'Genius',
  legacy_cache: 'Сохранённый текст',
}
export const lyricsFormatLabels = { words: 'По словам', lines: 'По строкам', plain: 'Без таймингов' }

export function useLyricsVariants(track) {
  const sources = shallowRef([])
  const loading = ref(false)
  const error = ref('')
  const attempt = ref(0)
  const options = computed(() => sources.value.flatMap(row =>
    Object.keys(lyricsFormatLabels).flatMap(format => {
      const match = row.variants?.find(variant => variant.variantKey === format && variant.payload)
      return match ? [{ key: `${row.source}:${format}`, source: row.source,
        format, payload: match.payload }] : []
    }),
  ))

  watch([track, attempt], async ([item], previous, onCleanup) => {
    const controller = new AbortController()
    let timer
    onCleanup(() => { controller.abort(); clearTimeout(timer) })
    const forced = item === previous?.[0]
    if (!forced) sources.value = []
    loading.value = Boolean(item)
    error.value = ''
    if (!item) return
    const started = Date.now()
    async function read(first) {
      try {
        const bundle = await fetchLyricsVariants(item, controller.signal, {
          resolve: first, refresh: first && forced,
        })
        if (controller.signal.aborted) return
        sources.value = bundle.sources
        if (bundle.pending && Date.now() - started < 180000) {
          timer = setTimeout(() => read(false), 1800)
          return
        }
        if (bundle.pending || bundle.sources.some(source => source.status === 'error')) {
          error.value = 'Некоторые источники пока недоступны.'
        }
      } catch {
        if (controller.signal.aborted) return
        error.value = 'Не удалось загрузить источники текста.'
      }
      loading.value = false
    }
    await read(true)
  }, { immediate: true, flush: 'sync' })

  return { sources, options, loading, error, retry: () => { attempt.value++ } }
}

const storageKey = 'emolyrics-lite:lyrics-choices'
function readChoices() {
  try {
    const entries = JSON.parse(localStorage.getItem(storageKey))
    return new Map(Array.isArray(entries) ? entries : [])
  } catch {
    return new Map()
  }
}

export function readLyricsChoice(id) {
  const value = readChoices().get(id)
  return typeof value === 'string' && /^[a-z_]+:(words|lines|plain)$/.test(value) ? value : ''
}

export function writeLyricsChoice(id, value) {
  try {
    const entries = readChoices()
    entries.delete(id)
    if (value) entries.set(id, value)
    localStorage.setItem(storageKey, JSON.stringify([...entries].slice(-128)))
  } catch { /* Playback is independent of local storage availability. */ }
}
