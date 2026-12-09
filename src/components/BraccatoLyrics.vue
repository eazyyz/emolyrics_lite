<script setup>
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { createLyricsRenderer, resetPlaybackClock } from '@braccato/core'
import '@braccato/core/styles/variables.css'
import '@braccato/core/styles/lyrics.css'
import '@braccato/core/styles/instrumental.css'
import { decorateBraccatoAdlibs } from '../utils/braccatoAdlibs.js'
import { toBraccatoLyrics } from '../utils/braccatoLyrics.js'
import { braccatoSession } from '../utils/braccatoSession.js'
import { buildBraccatoTheme, getBraccatoLineWordDelay } from '../utils/braccatoSettings.js'
import { createPlaybackSeek } from '../utils/playbackSeek.js'
import { createEndAdlibLayout } from '../utils/endAdlibLayout.js'
import '../assets/endAdlibLayout.css'

const props = defineProps({
  lines: { type: Array, required: true },
  currentTime: { type: Number, default: 0 },
  isPlaying: { type: Boolean, default: false },
  playbackRate: { type: Number, default: 1 },
  wordSync: { type: Boolean, default: true },
  preview: { type: Boolean, default: false },
  smoothScroll: { type: Boolean, default: true },
  scrollElement: { type: Object, default: null },
  config: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['seek', 'scroll-state'])
const mount = ref(null)
const lyrics = computed(() => toBraccatoLyrics(props.lines, {
  wordSync: props.wordSync,
  lineWordDelay: getBraccatoLineWordDelay(props.config),
}))
const theme = computed(() => buildBraccatoTheme({
  ...props.config,
  wholeWordHighlight: props.config.wholeWordHighlight && props.wordSync,
}))
const playbackSeek = createPlaybackSeek()
let displayedTime = props.currentTime
let renderer = null
let release = null
let endAdlibLayout = null

function renderTime(time) {
  // Braccato skips a paused tick at exactly zero; still draw the first word at track start.
  renderer?.tick(time === 0 ? Number.EPSILON : time, {
    isPlaying: props.isPlaying,
    smoothScroll: props.smoothScroll,
    playbackRate: props.playbackRate,
  })
}

function tick() {
  displayedTime = playbackSeek.accept(props.currentTime) ?? displayedTime
  renderTime(displayedTime)
}

function seek(time, notify = true) {
  playbackSeek.begin(time)
  displayedTime = time
  // Drop the old line's exit animations before drawing the destination, in the same frame.
  resetPlaybackClock()
  renderer?.setLyrics(lyrics.value)
  decorateBraccatoAdlibs(mount.value)
  renderer?.resumeAutoscroll()
  renderTime(time)
  endAdlibLayout?.refresh()
  if (notify) emit('seek', time)
}

function setLyrics() {
  renderer?.setLyrics(lyrics.value)
  decorateBraccatoAdlibs(mount.value)
  tick()
  endAdlibLayout?.refresh()
}

onMounted(() => {
  endAdlibLayout = createEndAdlibLayout(mount.value, {
    kind: 'braccato',
    getActiveScale: () => Math.min(1.1, Number(props.config.activeScale) || 1.04),
    onLayout: () => renderer?.relayout(),
  })
  release = braccatoSession.register({
    priority: props.preview ? 1 : 0,
    start() {
      resetPlaybackClock()
      renderer = createLyricsRenderer({
        document: mount.value.ownerDocument,
        window: mount.value.ownerDocument.defaultView,
        mount: mount.value,
        host: {
          getScrollElement: () => props.scrollElement,
          seek,
          setResumeAffordanceVisible: (visible) => emit('scroll-state', visible),
        },
      })
      // App offsets are already applied to the input. Keep the engine's clock exact.
      renderer.setTheme(theme.value)
      setLyrics()
    },
    stop() {
      renderer?.destroy()
      renderer = null
      emit('scroll-state', false)
    },
  })
  document.addEventListener('visibilitychange', onVisibilityChange)
})

function onScroll() {
  renderer?.noteUserScroll()
}

watch(() => props.scrollElement, (element, previous) => {
  previous?.removeEventListener('scroll', onScroll)
  element?.addEventListener('scroll', onScroll, { passive: true })
}, { immediate: true, flush: 'post' })

function onVisibilityChange() {
  renderer?.noteVisibilityChange()
  tick()
}

watch(lyrics, () => {
  playbackSeek.clear()
  setLyrics()
})
watch(theme, () => {
  if (!renderer) return
  renderer.setTheme(theme.value)
  setLyrics()
})
watch(() => [props.currentTime, props.isPlaying, props.smoothScroll, props.playbackRate], tick)

function resumeAutoscroll() {
  renderer?.resumeAutoscroll()
  tick()
}

function relayout() {
  endAdlibLayout?.refresh()
  renderer?.relayout()
  tick()
}

defineExpose({ resumeAutoscroll, relayout, seek })
onBeforeUnmount(() => {
  endAdlibLayout?.destroy()
  props.scrollElement?.removeEventListener('scroll', onScroll)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  release?.()
})
</script>

<template>
  <div
    class="braccato-view"
    :class="{ 'braccato-preview': preview, 'whole-word-highlight': config.wholeWordHighlight && wordSync }"
    @wheel.passive="onScroll"
    @touchmove.passive="onScroll"
  >
    <div ref="mount" class="braccato-mount" />
  </div>
</template>

<style scoped>
.braccato-view {
  --blyrics-font-size: calc(var(--lyrics-font-size, 18px) * 2.1);
  --blyrics-font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', sans-serif;
  --blyrics-padding: 0.55em;
  --blyrics-richsync-timing-offset: 0s;
  --blyrics-lyric-active-color: #fff;
  --blyrics-lyric-inactive-color: rgba(255, 255, 255, 0.3);
  min-height: 100%;
  padding-inline: 30px;
  text-align: left;
}

.braccato-view :deep(.blyrics-container) {
  padding-top: var(--blyrics-padding-top, 2rem);
}

.braccato-view :deep(.blyrics--line) {
  transition: filter var(--emolyrics-line-duration, 350ms) ease;
}

.braccato-view :deep(.blyrics-container:not([data-sync='none']) .blyrics--line:not(.blyrics--active)) {
  filter: blur(var(--emolyrics-inactive-blur, 2px));
}

.braccato-view :deep(.blyrics-container[data-sync='none']) {
  --blyrics-lyric-inactive-color: rgba(255, 255, 255, 0.85);
}

.braccato-view :deep(.blyrics--line:hover),
.braccato-view :deep(.blyrics-user-scrolling .blyrics--line) {
  filter: none;
}

.braccato-preview {
  --blyrics-font-size: 18px;
  padding-inline: 16px;
}

@media (max-width: 768px) {
  .braccato-view:not(.braccato-preview) {
    --blyrics-font-size: clamp(20px, 5.5vw, 28px);
    padding-inline: 14px;
  }
}
</style>

<style scoped>
.braccato-view :deep(.emolyrics-adlib) {
  position: absolute;
  font-size: 0.8em;
  line-height: 1.2;
  white-space: nowrap;
  opacity: 0.5;
  font-weight: inherit;
  transition: opacity var(--emolyrics-line-duration, 350ms) ease;
}
.braccato-view :deep(.blyrics--active .emolyrics-adlib),
.braccato-view :deep(.blyrics-highlight-run .emolyrics-adlib) {
  opacity: 0.85;
}
.braccato-view :deep(.emolyrics-has-adlibs) {
  width: fit-content;
  max-width: 100%;
}
.braccato-view :deep(.emolyrics-has-start-adlib) {
  padding-top: 0.85em;
}
.braccato-view :deep(.emolyrics-has-end-adlib) {
  min-width: min(100%, var(--emolyrics-end-adlib-width, 0px));
}
.braccato-view :deep(.emolyrics-has-end-adlib),
.braccato-view :deep(.emolyrics-has-middle-adlib) {
  padding-bottom: 0.85em;
}
.braccato-view :deep(.emolyrics-has-start-adlib > .blyrics-highlight-run) {
  top: 0.85em;
}
.braccato-view :deep(.emolyrics-adlib-start) {
  bottom: 100%;
  left: 0;
}
.braccato-view :deep(.emolyrics-adlib-end) {
  top: 100%;
  right: 0;
}
.braccato-view :deep(.emolyrics-has-adlibs > .blyrics-bidi-run) {
  position: relative;
}
.braccato-view :deep(.emolyrics-has-adlibs > .blyrics-highlight-run) {
  position: absolute;
}
.braccato-view :deep(.emolyrics-has-middle-adlib.emolyrics-has-end-adlib .emolyrics-adlib-end) {
  right: auto;
  left: calc(100% + 0.3em);
}
.braccato-view :deep(.emolyrics-adlib-anchor) {
  position: relative;
  display: inline-block;
  white-space: nowrap;
}
.braccato-view :deep(.emolyrics-adlib-middle) {
  top: 100%;
  left: calc(50% - 20px);
  transform: translateX(-50%);
}
.braccato-view.whole-word-highlight :deep(.blyrics-word-highlight) {
  background-image: none !important;
  color: var(--blyrics-lyric-active-color);
}
.braccato-view.whole-word-highlight :deep(.blyrics-word-highlight .blyrics--letter) {
  mask-image: none !important;
  -webkit-mask-image: none !important;
}
</style>
