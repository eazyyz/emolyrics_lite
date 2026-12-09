const isTime = value => Number.isFinite(value) && value >= 0

function seconds(value) {
  if (isTime(value)) return value
  if (isTime(value?.total)) return value.total
  if (value && Number.isFinite(value.minutes) && Number.isFinite(value.seconds)) {
    return value.minutes * 60 + value.seconds + (value.hundredths ?? 0) / 100
  }
  return null
}

function parseRichSync(entries, { variantKey, source }) {
  if (typeof entries === 'string') {
    try { entries = JSON.parse(entries) } catch { return [] }
  }
  if (!Array.isArray(entries)) return []
  const structured = entries.filter(line => Array.isArray(line?.words) && isTime(seconds(line.time)))
  if (structured.length) return structured.map(line => ({
    ...line,
    time: seconds(line.time),
    endTime: seconds(line.endTime),
    text: typeof line.text === 'string' ? line.text : line.words.map(word => word?.text || '').join(''),
    preserveSpacing: line.preserveSpacing ?? source === 'betterlyrics',
    words: line.words.filter(word => typeof word?.text === 'string' && isTime(seconds(word.time)))
      .map(word => ({ ...word, time: seconds(word.time), endTime: seconds(word.endTime) })),
  }))

  // Legacy Musixmatch sends timestamp objects for full lines or a stream
  // of words with explicit newlines between lines.
  const segments = entries.flatMap(item => {
    if (typeof item?.text !== 'string') return []
    const time = seconds(item.time)
    return isTime(time) ? [{ text: item.text, time }] : []
  })
  const explicitNewlines = segments.some(segment => segment.text.includes('\n'))
  if (variantKey !== 'words' && (!explicitNewlines ||
      segments.filter(segment => segment.text.trim().includes(' ')).length > 2)) {
    return segments.map(segment => ({ ...segment, words: [] }))
  }

  const lines = []
  let words = []
  function flush() {
    if (!words.length) return
    const preserveSpacing = words.some(word => /^\s|\s$/.test(word.text))
    lines.push({ text: words.map(word => word.text).join(preserveSpacing ? '' : ' ').trim(),
      time: words[0].time, words, preserveSpacing })
    words = []
  }
  for (const segment of segments) {
    segment.text.split('\n').forEach((text, index) => {
      if (index) flush()
      if (text) words.push({ text, time: segment.time })
    })
  }
  flush()
  return lines
}

function parseLrc(value) {
  if (typeof value !== 'string') return []
  const offset = Number(value.match(/\[offset\s*:\s*([+-]?\d+)\]/i)?.[1] ?? 0) / 1000
  return value.split(/\r?\n/).flatMap(line => {
    const tags = /^\s*(?:\[\d+:\d+(?:[.:]\d+)?\])+/.exec(line)?.[0]
    if (!tags) return []
    const text = line.slice(tags.length).trim()
    if (!text) return []
    return Array.from(tags.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g), ([, minutes, stamp]) => ({
      text, time: Math.max(0, Number(minutes) * 60 + Number(stamp.replace(':', '.')) + offset),
    }))
  })
}

export function prepareLyrics(payload) {
  if (!payload) return { lines: [], plain: [], wordSync: false }

  const rich = payload.variantKey === 'plain' ? [] :
    parseRichSync(payload.richsync, payload).filter(line => line.text.trim() || line.isInstrumental)
  const lrc = payload.variantKey === 'plain' ? [] : parseLrc(payload.lrc)
  const wordSync = rich.some(line => !line.isEmulated && line.words.length)
  const lines = (wordSync || !lrc.length ? rich : lrc).sort((a, b) => a.time - b.time)
  const plainText = payload.plainLyrics || payload.lyrics || payload.text || payload.lrc
  const plain = !lines.length && typeof plainText === 'string'
    ? plainText.split(/\r?\n/).map(line => line.trim()).filter(line => line && !/^\[[a-z]+:/i.test(line))
    : []
  return { lines, plain, wordSync }
}

export function bestPreparedLyrics(payloads) {
  let best = null
  for (const payload of payloads) {
    if (!payload) continue
    const lyrics = prepareLyrics(payload)
    const rank = lyrics.wordSync ? 3 : lyrics.lines.length ? 2 : lyrics.plain.length ? 1 : 0
    const modeled = Boolean(payload.byModel || payload.source === 'lrcred_model')
    if (rank && (!best || rank > best.rank || (rank === best.rank && best.modeled && !modeled))) {
      best = { payload, lyrics, rank, modeled }
    }
  }
  return best
}
