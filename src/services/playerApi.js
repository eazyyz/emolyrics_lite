export async function apiRequest(path, params, signal, { missing = false, timeout = 20000 } = {}) {
  const response = await fetch(`/api/${path}?${new URLSearchParams(params)}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(timeout)]),
  })
  if (missing && response.status === 404) return null
  if (!response.ok) throw new Error(`API HTTP ${response.status}`)
  return response
}

function recordingParams(track) {
  const params = { a: track.artist, t: track.title }
  if (track.duration > 0) params.d = String(track.duration)
  if (track.album) params.al = track.album
  return params
}

export async function fetchLyrics(track, signal, choice = '') {
  const [source, variant] = choice.split(':')
  const response = await apiRequest('lyrics', {
    ...recordingParams(track), format: 'richsync', ...(variant ? { source, variant } : {}),
  }, signal, { missing: true })
  return response ? response.json() : null
}

export async function fetchLyricsVariants(track, signal, { resolve, refresh }) {
  const response = await apiRequest('lyrics/variants', {
    ...recordingParams(track), resolve: resolve ? '1' : '0', refresh: refresh ? '1' : '0',
  }, signal)
  const data = await response.json()
  if (!Array.isArray(data?.sources)) throw new Error('Invalid lyrics variants response')
  return data
}
