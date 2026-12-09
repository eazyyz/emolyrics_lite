const catalogOrigin = 'https://itunes.apple.com'
const storefront = { country: 'RU', lang: 'ru_ru' }
let callbackSequence = 0

function requestCatalog(path, params, signal) {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted()
    const callback = `itunes_${Date.now()}_${++callbackSequence}`
    const query = new URLSearchParams({ ...storefront, ...params, callback })
    const script = document.createElement('script')
    function finish(error, data) {
      clearTimeout(timer)
      signal.removeEventListener('abort', abort)
      script.remove()
      delete window[callback]
      if (error) reject(error)
      else resolve(data)
    }
    function abort() {
      finish(signal.reason)
    }
    const timer = setTimeout(() => finish(new Error('iTunes timeout')), 8000)
    window[callback] = data => finish(null, data)
    script.onerror = () => finish(new Error('iTunes request failed'))
    signal.addEventListener('abort', abort, { once: true })
    script.src = `${catalogOrigin}/${path}?${query}`
    document.head.append(script)
  })
}

function normalizeTracks(data) {
  if (!Array.isArray(data?.results)) throw new Error('Invalid iTunes response')

  const tracks = new Map()
  for (const item of data.results) {
    if (item.kind !== 'song' || !item.trackId || !item.trackName || !item.artistName) continue
    const id = `itunes-${item.trackId}`
    tracks.set(id, {
      id,
      title: item.trackName,
      artist: item.artistName,
      album: item.collectionName || '',
      cover: item.artworkUrl100 || item.artworkUrl60 || '',
      duration: (item.trackTimeMillis || 0) / 1000,
    })
  }
  return [...tracks.values()]
}

export function isCatalogTrackId(id) {
  return typeof id === 'string' && /^itunes-\d+$/.test(id)
}

export async function searchTracks(query, signal) {
  const term = query.replace(/\s[-–—]\s/g, ' ').replace(/\s+/g, ' ').trim()
  return normalizeTracks(await requestCatalog('search', { term, entity: 'song', limit: 20 }, signal))
}

export async function lookupTrack(id, signal) {
  if (!isCatalogTrackId(id)) return null
  const tracks = normalizeTracks(await requestCatalog('lookup', { id: id.slice(7), entity: 'song' }, signal))
  return tracks.find(track => track.id === id) ?? null
}
