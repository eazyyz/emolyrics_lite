import { apiRequest } from './playerApi.js'

const videoIdPattern = /^[\w-]{11}$/
const text = value => value?.simpleText || value?.runs?.map(run => run.text).join('') || value?.content || ''
const normalize = value => value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const presentation = /\b(?:official|music|audio|video|lyrics?|visuali[sz]er|remaster(?:ed)?|hd|hq|4k|1080p)\b|официальн\S*|клип|аудио/giu

function titleKey(title, identity) {
  const identityWords = new Set(normalize(identity).split(' '))
  const cleanTitle = title.replace(/\s*[([]\d{4}\s+remaster(?:ed)?(?:\s+version)?[\])]/gi, '')
  return normalize(cleanTitle.replace(presentation, word => identityWords.has(normalize(word)) ? word : ''))
}

function readVideo(item) {
  const video = item.videoRenderer
  if (video) {
    return { id: video.videoId, title: text(video.title), artist: text(video.ownerText || video.shortBylineText),
      duration: text(video.lengthText).split(':').reduce((seconds, part) => seconds * 60 + Number(part), 0) }
  }
  const lockup = item.lockupViewModel
  if (lockup?.contentType !== 'LOCKUP_CONTENT_TYPE_VIDEO') return null
  const metadata = lockup.metadata?.lockupMetadataViewModel
  const rows = metadata?.metadata?.contentMetadataViewModel?.metadataRows || []
  const overlays = lockup.contentImage?.thumbnailViewModel?.overlays || []
  const duration = overlays.flatMap(overlay => overlay.thumbnailOverlayBadgeViewModel?.thumbnailBadges || [])
    .map(badge => badge.thumbnailBadgeViewModel?.text).find(value => /^\d+(?::\d{2}){1,2}$/.test(value || ''))
  return {
    id: lockup.contentId, title: text(metadata?.title),
    artist: text(rows[0]?.metadataParts?.[0]?.text || rows[0]?.elements?.[0]?.defaultMetadata?.text),
    duration: duration?.split(':').reduce((seconds, part) => seconds * 60 + Number(part), 0) || 0,
  }
}

const versionMarkers = /\b(live|remix|cover|acoustic|instrumental|sp(?:ed|eed)\s*up|slowed|remaster(?:ed)?|radio\s*edit|demo|karaoke|extended|mono|stereo)\b/g
const recordingVersion = title => [...new Set(normalize(title).match(versionMarkers))].sort().join(',')

function videoScore(video, track) {
  if (!video?.title || !videoIdPattern.test(video.id || '') || video.artist === 'GILL LYRICS') return -1
  const parts = video.title.split(/\s+[-–—|]\s+/)
  const title = parts.length > 1 ? parts.slice(1).join(' - ') : video.title
  const channel = parts.length > 1 ? parts[0] : video.artist
  if (recordingVersion(title) !== recordingVersion(track.title)) return -1

  const expectedTitle = titleKey(track.title, track.title)
  const candidateTitle = titleKey(title, track.title)
  if (candidateTitle !== expectedTitle) return -1

  // Topic uploads can list a single credited artist in the channel name.
  // Match the recording by title, version and duration and use the channel for ranking.
  const difference = video.duration && track.duration ? Math.abs(video.duration - track.duration) : 0
  if (difference > Math.max(4, track.duration * 0.03)) return -1
  const artists = track.artist.split(/\s*(?:&|,|;|\bfeat\.?\s|\bft\.?\s)\s*/i).map(normalize).filter(Boolean)
  const uploader = normalize(channel.replace(/\s*-?\s*Topic$|VEVO$/gi, ''))
  const credits = artists.filter(artist => uploader === artist || uploader.startsWith(artist + ' ')).length
  return credits * 10 + (video.duration ? 4 - difference : 0)
}

function searchSections(html) {
  const json = html.match(/\bytInitialData\s*=\s*(\{[\s\S]*?\})\s*;?\s*<\/script>/)?.[1]
  if (!json) throw new Error('YouTube search data missing')
  return JSON.parse(json).contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents ?? []
}

async function searchPage(query, signal) {
  const params = new URLSearchParams({ search_query: query })
  try {
    const response = await fetch(`/yt-search/results?${params}`, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(3000)]),
    })
    if (!response.ok) throw new Error(`YouTube HTTP ${response.status}`)
    return searchSections(await response.text())
  } catch {
    signal.throwIfAborted()
    const response = await apiRequest('proxy', {
      site: 'youtube', path: '/results', search_query: query,
    }, signal, { timeout: 12000 })
    return searchSections(await response.text())
  }
}

async function searchVideos(track, signal) {
  const query = `${track.artist} ${track.title}`
  for (const search of [`${query} audio`, query]) {
    const sections = await searchPage(search, signal)
    const candidates = sections.flatMap(section => section.itemSectionRenderer?.contents || [])
      .map(readVideo)
      .map(video => ({ video, score: videoScore(video, track) }))
      .filter(candidate => candidate.score >= 0)
      .sort((a, b) => b.score - a.score)
    if (candidates.length) return candidates[0].video.id
  }
  return null
}

async function matchRecording(track, signal) {
  if (!track.duration || track.duration < 10) return null
  const response = await apiRequest('catalog/youtube-music/match', {
    artist: track.artist, title: track.title, duration: String(Math.round(track.duration * 1000) / 1000),
    ...(track.album ? { album: track.album } : {}),
  }, signal, { timeout: 6000 })
  const data = await response.json()
  const match = data?.match
  if (data.provider !== 'youtube_music' || match?.resultType !== 'song' || !videoIdPattern.test(match.videoId || '')) return null
  return { id: match.videoId, title: match.title || track.title, artist: match.artist || track.artist }
}

export async function findYouTubeVideo(track, signal) {
  const catalog = await matchRecording(track, signal).catch(() => null)
  signal.throwIfAborted()
  return catalog?.id ?? await searchVideos(track, signal)
}
