<script setup>
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, toRef, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import BraccatoLyrics from '../components/BraccatoLyrics.vue'
import PlaybackControls from '../components/PlaybackControls.vue'
import PlayerLoader from '../components/PlayerLoader.vue'
import LyricsSourcePicker from '../components/LyricsSourcePicker.vue'
import RequestState from '../components/RequestState.vue'
import YouTubeVideo from '../components/YouTubeVideo.vue'
import { lyricsFormatLabels, lyricsSourceLabels, readLyricsChoice, useLyricsVariants, writeLyricsChoice } from '../composables/useLyricsVariants.js'
import { useRequest } from '../composables/useRequest.js'
import { isCatalogTrackId, lookupTrack } from '../services/catalog.js'
import { fetchLyrics } from '../services/playerApi.js'
import { findYouTubeVideo } from '../services/youtube.js'
import { useFavoritesStore } from '../stores/favorites.js'
import { playerLocation, usePlayerStore } from '../stores/player.js'
import { DEFAULT_BRACCATO_CONFIG } from '../utils/braccatoSettings.js'
import { createPlaybackSeek } from '../utils/playbackSeek.js'
import { bestPreparedLyrics, prepareLyrics } from '../utils/prepareLyrics.js'

const props = defineProps({
  trackId: { type: String, required: true },
  visible: Boolean,
})
const emit = defineEmits(['focus-search', 'select-track'])
const router = useRouter()
const favorites = useFavoritesStore()
const playerStore = usePlayerStore()
const trackId = toRef(props, 'trackId')
const queueIndex = computed(() => playerStore.queue.findIndex(item => item.id === trackId.value))
const previousTrack = computed(() => queueIndex.value > 0 ? playerStore.queue[queueIndex.value - 1] : null)
const nextTrack = computed(() => queueIndex.value >= 0 ? playerStore.queue[queueIndex.value + 1] : null)
const queuedTrack = computed(() => playerStore.queue[queueIndex.value])
const { data: restoredTrack, loading: trackLoading, error: trackError, retry: retryTrack } = useRequest(
  () => queuedTrack.value ? '' : trackId.value,
  async (id, signal) => {
    if (!isCatalogTrackId(id)) return null
    return favorites.tracks.find(item => item.id === id) ?? await lookupTrack(id, signal)
  },
  'Не удалось открыть трек.',
)
const track = computed(() => queuedTrack.value ?? restoredTrack.value)

const lyricsChoice = ref('')
const chosenLyrics = shallowRef(null)
const lyricsPicker = useTemplateRef('lyricsPicker')
const { sources: lyricsSources, options: lyricsOptions, loading: variantsLoading, error: variantsError, retry: retryVariants } =
  useLyricsVariants(track)
const { data: defaultLyrics, loading: lyricsLoading, error: lyricsError, retry: retryLyrics } =
  useRequest(track, async (item, signal) => {
    const saved = readLyricsChoice(item.id)
    if (saved) {
      const restored = await fetchLyrics(item, signal, saved)
      if (restored) return { payload: restored, key: saved }
    }
    return { payload: await fetchLyrics(item, signal), key: '' }
  }, 'Не удалось загрузить текст песни.')
const automaticLyrics = computed(previous => {
  const best = bestPreparedLyrics([defaultLyrics.value?.payload, ...lyricsOptions.value.map(option => option.payload)])
  if (!best) return null
  const { payload } = best
  if (payload.cacheRevision && previous && previous.track === track.value &&
      previous.payload.source === payload.source && previous.payload.variantKey === payload.variantKey &&
      previous.payload.cacheRevision === payload.cacheRevision) return previous
  return { ...best, track: track.value }
})
const manualLyrics = computed(() => chosenLyrics.value ?? (defaultLyrics.value?.key ? defaultLyrics.value.payload : null))
const lyricsPayload = computed(() => manualLyrics.value ?? automaticLyrics.value?.payload)
const lyrics = computed(() => manualLyrics.value ? prepareLyrics(manualLyrics.value) : automaticLyrics.value?.lyrics ?? prepareLyrics(null))
const waitingForLyrics = computed(() => !lyricsPayload.value && (lyricsLoading.value || variantsLoading.value))
const textError = computed(() => !lyricsPayload.value ? lyricsError.value || variantsError.value : '')
const currentLyricsKey = computed(() => lyricsChoice.value || defaultLyrics.value?.key || '')
const activePayloadKey = computed(() => currentLyricsKey.value ||
  `${lyricsPayload.value?.source}:${lyricsPayload.value?.variantKey || (lyrics.value.wordSync ? 'words' : 'lines')}`)
const sourceRows = computed(() => lyricsSources.value.map(source => {
  const options = lyricsOptions.value.filter(option => option.source === source.source)
  return {
    ...source,
    id: source.source,
    name: lyricsSourceLabels[source.source] || source.source,
    option: options[0],
    status: options.length ? 'found' : source.status === 'found' ? 'missing' : source.status,
    variants: options.map(option => ({ variantKey: option.format, option })),
  }
}))
const currentLyricsSource = computed(() => {
  const source = lyricsPayload.value?.source === 'lrcred_model' ? 'lrcred' : lyricsPayload.value?.source
  const format = lyrics.value.wordSync ? 'words' : lyrics.value.lines.length ? 'lines' : lyrics.value.plain.length ? 'plain' : ''
  return { source, format, sync: lyricsFormatLabels[format], name: lyricsSourceLabels[source] || 'Источник текста',
    byModel: Boolean(lyricsPayload.value?.byModel) }
})

function chooseLyrics(option) {
  lyricsChoice.value = option?.key ?? ''
  chosenLyrics.value = option?.payload ?? null
  writeLyricsChoice(track.value.id, lyricsChoice.value)
  if (!option) retryLyrics()
}

function retryText() {
  retryLyrics()
  retryVariants()
}

const { data: videoId, loading: mediaLoading, error: mediaError, retry: retryMedia } =
  useRequest(track, findYouTubeVideo, 'Не удалось найти видео YouTube.')

const player = useTemplateRef('player')
const renderer = useTemplateRef('renderer')
const lyricsScroll = useTemplateRef('lyricsScroll')
const heading = useTemplateRef('heading')
const elapsed = ref(0)
const mediaDuration = ref(0)
const duration = computed(() => mediaDuration.value || track.value?.duration || 0)
const ready = ref(false)
const volume = ref(100)
const requested = ref(false)
const playing = ref(false)
const buffering = ref(false)
const embedError = ref('')
const nativeVideo = ref(false)
const mediaVersion = ref(0)
const showResume = ref(false)
const lyricsOffset = ref(0)
const lyricsTime = computed(() => Math.max(0, elapsed.value - lyricsOffset.value))

function setLyricsOffset(value) {
  if (Number.isFinite(value)) lyricsOffset.value = Math.max(-30, Math.min(30, Math.round(value * 100) / 100))
  renderer.value?.seek(lyricsTime.value, false)
}

const playbackSeek = createPlaybackSeek()
let watchdog
let lastProgress = 0

function resetVideo() {
  clearTimeout(watchdog)
  ready.value = false
  playing.value = false
  buffering.value = false
  elapsed.value = 0
  mediaDuration.value = 0
  embedError.value = ''
  nativeVideo.value = false
  playbackSeek.clear()
  renderer.value?.seek(0, false)
  mediaVersion.value++
}

watch(trackId, () => {
  lyricsPicker.value?.close()
  lyricsChoice.value = ''
  chosenLyrics.value = null
  showResume.value = false
  lyricsOffset.value = 0
  resetVideo()
}, { flush: 'sync' })
watch(videoId, resetVideo, { flush: 'sync' })

function retryVideo() {
  if ((embedError.value || nativeVideo.value) && videoId.value) resetVideo()
  else retryMedia()
}

function failPlayback(message) {
  clearTimeout(watchdog)
  embedError.value = message
  playing.value = false
  requested.value = false
  ready.value = false
  buffering.value = false
}

function play() {
  requested.value = true
  buffering.value = true
  watchPlaybackProgress()
  player.value?.play()
}

function watchPlaybackProgress() {
  lastProgress = performance.now()
  clearTimeout(watchdog)
  watchdog = setTimeout(() => failPlayback('YouTube не смог загрузить продолжение видео.'), 20000)
}

function onReady() {
  ready.value = true
  if (requested.value) play()
}

function onPlaying() {
  requested.value = true
  playing.value = true
  buffering.value = false
  watchPlaybackProgress()
}

function onPaused() {
  clearTimeout(watchdog)
  requested.value = false
  playing.value = false
  buffering.value = false
}

function onEnded() {
  playing.value = false
  if (nextTrack.value) move(nextTrack.value)
  else onPaused()
}

function togglePlay() {
  if (requested.value || playing.value) {
    player.value?.pause()
    onPaused()
  } else play()
}

function acceptTime(value) {
  const position = playbackSeek.accept(value)
  if (position !== null) {
    if (requested.value && position > elapsed.value) {
      watchPlaybackProgress()
      if (playing.value) buffering.value = false
    }
    elapsed.value = position
  }
  if (requested.value && performance.now() - lastProgress > 1200) buffering.value = true
}

function seek(time, fromLyrics = false) {
  if (!ready.value || !duration.value) return
  const position = Math.min(duration.value, Math.max(0, time))
  playbackSeek.begin(position)
  elapsed.value = position
  if (requested.value) watchPlaybackProgress()
  if (!fromLyrics) renderer.value?.seek(lyricsTime.value, false)
  player.value?.seek(position)
}

function move(destination) {
  if (!destination) return
  if (props.visible) router.push(playerLocation(destination.id))
  else emit('select-track', destination.id)
}

watch(() => props.visible, async visible => {
  if (!visible) {
    lyricsPicker.value?.close()
    return
  }
  await nextTick()
  renderer.value?.relayout()
  heading.value?.focus({ preventScroll: true })
}, { immediate: true, flush: 'post' })
onBeforeUnmount(() => clearTimeout(watchdog))
</script>

<template>
  <section class="mx-auto flex min-h-full w-[94%] max-w-[1100px] flex-col gap-5 max-desktop:w-full max-desktop:gap-3.5"
           aria-labelledby="lyrics-title">
    <RequestState :loading="trackLoading" :error="trackError" @retry="retryTrack">
      <template #loading>
        <div class="grid gap-3.5">
          <div class="text-[20px] font-bold invisible select-none" aria-hidden="true">Текст песни</div>
          <div class="flex min-h-[clamp(330px,56dvh,590px)] items-center justify-center max-desktop:min-h-[clamp(270px,47dvh,400px)]">
            <PlayerLoader />
          </div>
        </div>
      </template>
      <div v-if="!track"
           class="output-area relative grid min-h-[250px] flex-1 place-content-center gap-4 overflow-hidden
                  rounded-[30px] border border-white/6 bg-white/[0.025] px-[39px] py-6 text-center
                  shadow-[inset_0_1px_1px_rgb(255_255_255/6%)] max-desktop:px-6">
        <h1 id="lyrics-title" ref="heading" tabindex="-1">Трек по этой ссылке недоступен.</h1>
        <button type="button" class="control-action mx-auto" @click="$emit('focus-search')">Найти трек</button>
      </div>
      <template v-else>
        <section class="grid gap-3.5" aria-labelledby="lyrics-title">
          <h1 id="lyrics-title" class="text-[20px] font-bold" ref="heading" tabindex="-1">Текст песни</h1>
          <div class="output-area relative flex min-h-[clamp(330px,56dvh,590px)] flex-1 items-center overflow-hidden
                      rounded-[30px] border border-white/6 bg-white/[0.025] px-[39px] py-6
                      shadow-[inset_0_1px_1px_rgb(255_255_255/6%)]
                      max-desktop:min-h-[clamp(270px,47dvh,400px)] max-desktop:px-6">
            <RequestState :loading="waitingForLyrics" :error="textError" @retry="retryText">
              <template #loading>
                <PlayerLoader />
              </template>
              <div v-if="lyrics.lines.length || lyrics.plain.length" ref="lyricsScroll"
                   class="no-scrollbar absolute inset-0 overflow-x-hidden overflow-y-auto overscroll-contain
                          wrap-anywhere max-desktop:[--blyrics-padding-top:0.75rem]">
                <BraccatoLyrics v-if="lyrics.lines.length" :key="track.id + ':' + activePayloadKey" ref="renderer"
                  :lines="lyrics.lines" :word-sync="lyrics.wordSync" :current-time="lyricsTime"
                  :is-playing="playing && !buffering" :scroll-element="lyricsScroll" :config="DEFAULT_BRACCATO_CONFIG"
                  @seek="seek($event + lyricsOffset, true)" @scroll-state="showResume = $event" />
                <div v-else class="grid gap-[clamp(16px,3.5vh,38px)] p-[clamp(18px,4vw,40px)]">
                  <p v-for="(line, index) in lyrics.plain" :key="index"
                     class="font-[system-ui,sans-serif] text-[clamp(24px,3vw,38px)]/[1.4] font-bold
                            tracking-[-0.017em] text-white max-desktop:text-[21px]">{{ line }}</p>
                </div>
              </div>
              <p v-else class="w-full text-center text-muted">Текст песни недоступен.</p>
            </RequestState>
            <button v-if="showResume && lyrics.lines.length" type="button"
                    class="absolute bottom-[18px] left-1/2 z-[1] inline-flex min-h-[38px] w-max
                           max-w-[calc(100%-24px)] -translate-x-1/2 cursor-pointer items-center justify-center
                           gap-2 rounded-full border border-divider bg-surface px-3.5 text-[13px] font-bold
                           text-white hover:bg-[#242424]"
                    @click="renderer?.resumeAutoscroll()">Вернуться к текущей строке</button>
          </div>
        </section>

        <LyricsSourcePicker ref="lyricsPicker" :rows="sourceRows" :active-key="activePayloadKey"
                            :preferred="currentLyricsKey || 'auto'" :current="currentLyricsSource"
                            :loading="variantsLoading" :error="variantsError" :offset="lyricsOffset"
                            @refresh="retryVariants"
                            @choose="chooseLyrics" @offset="setLyricsOffset" />

        <section class="mx-auto grid w-[min(100%,680px)] gap-3" aria-label="Видео YouTube">
            <div class="grid aspect-video min-w-0 items-center overflow-hidden rounded-[18px] border
                        border-divider bg-[#080808] [&>:not(.youtube-video):not(.video-loader)]:m-3">
              <RequestState v-if="!videoId || embedError" :loading="mediaLoading"
                            :error="embedError || mediaError || (!mediaLoading ? 'Подходящего видео YouTube пока нет.' : '')" @retry="retryVideo">
                <template #loading>
                  <PlayerLoader class="video-loader" compact />
                </template>
              </RequestState>
              <YouTubeVideo v-else :key="`${videoId}:${mediaVersion}`" ref="player" :id="videoId" :volume="volume"
                            @ready="onReady" @time="acceptTime" @duration="mediaDuration = $event"
                            @playing="onPlaying" @paused="onPaused" @buffering="buffering = true" @ended="onEnded"
                            @blocked="onPaused" @error="failPlayback($event)" @native-player="nativeVideo = true" />
            </div>
            <div v-if="nativeVideo" class="flex flex-wrap items-center gap-2 text-sm text-muted">
              <p role="status">Видео можно запустить в плеере YouTube. Синхронизация текста пока недоступна.</p>
              <button type="button" class="control-action" @click="retryVideo">Повторить подключение</button>
            </div>
            <p v-else-if="videoId && !embedError && (!ready || buffering)" class="text-sm text-muted" role="status">
              {{ ready ? 'Загружаем видео…' : 'Подключение к YouTube…' }}
            </p>
        </section>

      </template>
    </RequestState>
    <button v-if="trackError" type="button" class="control-action self-start" @click="$emit('focus-search')">Найти трек</button>
    <Teleport v-if="track" defer to="#player-dock">
      <PlaybackControls :track="track" :elapsed="elapsed" :duration="duration" :playing="playing || requested"
                        :ready="ready" :favorite="favorites.isFavorite(track.id)" v-model:volume="volume"
                        :previous="Boolean(previousTrack)" :next="Boolean(nextTrack)"
                        @favorite="favorites.toggleFavorite(track)" @seek="seek"
                        @toggle-play="togglePlay" @previous="move(previousTrack)" @next="move(nextTrack)" />
    </Teleport>
  </section>
</template>
