<script setup>
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { loadYouTubeApi } from '../features/player/youtubeApi.js'

const props = defineProps({ id: { type: String, required: true }, volume: { type: Number, default: 100 } })
const emit = defineEmits(['ready', 'time', 'duration', 'playing', 'paused', 'buffering', 'ended', 'blocked', 'error', 'native-player'])
const container = useTemplateRef('container')
const nativePlayer = ref(false)
let player
let interval
let readyTimeout
let destroyed = false
let ready = false

function applyVolume(value) {
  if (!ready) return
  player?.setVolume?.(value)
  if (value > 0 && player?.isMuted?.()) player.unMute?.()
}

watch(() => props.volume, applyVolume)

function sample() {
  const time = player?.getCurrentTime?.()
  const duration = player?.getDuration?.()
  if (Number.isFinite(time) && time >= 0) emit('time', time)
  if (Number.isFinite(duration) && duration > 0) emit('duration', duration)
}

function fail(message) {
  if (destroyed) return
  clearTimeout(readyTimeout)
  emit('error', message)
}

function showNativePlayer() {
  if (destroyed) return
  clearTimeout(readyTimeout)
  nativePlayer.value = true
  emit('native-player')
}

onMounted(async () => {
  try {
    const api = await loadYouTubeApi()
    if (destroyed) return
    const target = document.createElement('div')
    container.value.append(target)
    readyTimeout = setTimeout(() => fail('Видеоплеер YouTube не ответил.'), 15000)
    player = new api.Player(target, {
      videoId: props.id,
      width: '100%',
      height: '100%',
      playerVars: {
        playsinline: 1,
        rel: 0,
        // The original player omits an HTTP localhost origin for YouTube embeds.
        ...(window.location.protocol === 'https:' ? { origin: window.location.origin } : {}),
      },
      events: {
        onReady({ target: instance }) {
          if (destroyed) return
          clearTimeout(readyTimeout)
          const iframe = instance.getIframe?.()
          if (iframe) iframe.title = 'Видео YouTube'
          ready = true
          applyVolume(props.volume)
          sample()
          interval = setInterval(sample, 125)
          emit('ready')
        },
        onStateChange({ data }) {
          if (destroyed) return
          sample()
          if (data === 0) emit('ended')
          if (data === 1) emit('playing')
          if (data === 2) emit('paused')
          if (data === 3) emit('buffering')
        },
        onAutoplayBlocked() {
          if (!destroyed) emit('blocked')
        },
        onError({ data: code }) {
          if (code === 101 || code === 150) fail('YouTube запретил встраивание этого видео.')
          else if (code === 100) fail('Это видео недоступно на YouTube.')
          else if (code === 153) fail('YouTube отклонил запрос встроенного плеера.')
          else fail('Не удалось воспроизвести это видео YouTube.')
        },
      },
    })
  } catch { showNativePlayer() }
})

onBeforeUnmount(() => {
  destroyed = true
  clearTimeout(readyTimeout)
  clearInterval(interval)
  player?.destroy()
})

defineExpose({
  play: () => player?.playVideo(),
  pause: () => player?.pauseVideo(),
  seek: time => player?.seekTo(time, true),
})
</script>

<template>
  <div class="youtube-video block size-full [&_iframe]:block [&_iframe]:size-full">
    <iframe v-if="nativePlayer" :src="`https://www.youtube.com/embed/${id}?playsinline=1&rel=0`"
            title="Видео YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen />
    <div v-else ref="container" class="size-full" />
  </div>
</template>
