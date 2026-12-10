import { ApiError } from './authApi.js'
import { authFetch } from '../stores/auth.js'

export async function fetchPlaylists(signal) {
  const response = await authFetch('/api/playlists', { method: 'GET', signal })
  const data = await response.json().catch(() => null)
  if (!Array.isArray(data?.playlists)) {
    throw new ApiError('Сервер вернул некорректный список плейлистов.', response.status)
  }
  return data.playlists
}

export async function createPlaylist(title, signal) {
  const cleanTitle = title.trim()
  const response = await authFetch('/api/playlists', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: cleanTitle }),
    signal,
  })
  const data = await response.json().catch(() => null)
  if (!data?.playlist?.id) {
    throw new ApiError('Сервер вернул некорректный ответ при создании плейлиста.', response.status)
  }
  return data.playlist
}

export async function renamePlaylist(id, title, signal) {
  const cleanTitle = title.trim()
  const response = await authFetch(`/api/playlists/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: cleanTitle }),
    signal,
  })
  const data = await response.json().catch(() => null)
  if (!data?.playlist?.id) {
    throw new ApiError('Сервер вернул некорректный ответ при обновлении плейлиста.', response.status)
  }
  return data.playlist
}

export async function deletePlaylist(id, signal) {
  const response = await authFetch(`/api/playlists/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    signal,
  })
  return response.json().catch(() => ({ success: true }))
}
