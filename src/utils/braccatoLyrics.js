const toMs = (seconds) => Math.round(seconds * 1000)
const isTime = (value) => Number.isFinite(value) && value >= 0

/** Pass line-only lyrics through so Braccato creates and animates its own words. */
export function toBraccatoLyrics(lines, { wordSync = true, lineWordDelay = 50 } = {}) {
  const lyrics = (lines || []).map((line, index, allLines) => {
    const start = isTime(line.time) ? line.time : 0
    const words = (line.words || []).filter((word) =>
      typeof word.text === 'string' && isTime(word.time))
    const wordEnd = Math.max(start, ...words.map((word) =>
      isTime(word.endTime) ? word.endTime : word.time))
    const nextStart = allLines.slice(index + 1).find((next) =>
      isTime(next.time) && next.time > start)?.time
    const end = isTime(line.endTime) && line.endTime > start
      ? Math.max(line.endTime, wordEnd)
      : wordEnd > start ? wordEnd : nextStart ?? start + 5
    const lyric = {
      startTimeMs: toMs(start),
      durationMs: isTime(line.time) ? toMs(end - start) : 0,
      words: line.text || '',
    }

    if (line.agent) lyric.agent = line.agent
    if (line.isCountdown || line.isInstrumental) lyric.isInstrumental = true
    if (wordSync && !line.isEmulated && !lyric.isInstrumental && isTime(line.time) && words.length) {
      lyric.parts = words.map((word, wordIndex) => {
        const endTime = isTime(word.endTime) && word.endTime >= word.time
          ? word.endTime : Math.max(word.time, words[wordIndex + 1]?.time ?? end)
        // Older word-sync sources omit separators; TTML syllables preserve them verbatim.
        const separator = !line.preserveSpacing && wordIndex < words.length - 1 &&
          !/\s$/.test(word.text) && !/^\s/.test(words[wordIndex + 1].text) ? ' ' : ''
        return {
          startTimeMs: toMs(word.time),
          durationMs: toMs(endTime - word.time),
          words: word.text + separator,
          ...(word.isBackground || line.isBackground ? { isBackground: true } : {}),
        }
      })
    }
    return lyric
  })
  return attachStandaloneAdlibs(lyrics, lineWordDelay)
}

// Match the native line reveal when a line without word timings joins another line.
function lineParts(lyric, delay) {
  if (lyric.parts) return lyric.parts
  let wordIndex = 0
  return (lyric.words.match(/\s+|\S+/gu) || []).map((words) => {
    const startTimeMs = lyric.startTimeMs + wordIndex * delay
    if (words.trim()) wordIndex++
    return { words, startTimeMs, durationMs: 0 }
  })
}

function attachStandaloneAdlibs(lyrics, delay) {
  const result = []
  for (const lyric of lyrics) {
    const previous = result.at(-1)
    const standalone = /^\s*\([^()]+\)\s*[,.;:!?-]*\s*$/.test(lyric.words)
    const hasMainVocal = previous && /[\p{L}\p{N}]/u.test(previous.words.replace(/\([^()]+\)/g, ''))
    if (!standalone || !hasMainVocal || lyric.isInstrumental || previous.isInstrumental ||
        lyric.startTimeMs < previous.startTimeMs) {
      result.push(lyric)
      continue
    }
    const timed = previous.durationMs > 0 || lyric.durationMs > 0
    const parts = timed ? [
      ...lineParts(previous, delay),
      { words: ' ', startTimeMs: lyric.startTimeMs, durationMs: 0 },
      // Our adlib layout positions these parts below the parent instead of the
      // engine's separate background-vocal row. Keep the source flags untouched.
      ...lineParts(lyric, delay).map((part) => ({ ...part, isBackground: false })),
    ] : undefined
    const end = Math.max(previous.startTimeMs + previous.durationMs, lyric.startTimeMs + lyric.durationMs)
    result[result.length - 1] = {
      ...previous,
      words: `${previous.words.trimEnd()} ${lyric.words.trim()}`,
      durationMs: timed ? end - previous.startTimeMs : 0,
      ...(parts ? { parts } : {}),
    }
  }
  return result
}
