import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  ApiError,
  apiFetch,
  fetchCurrentUser,
  loginRequest,
  logoutRequest,
  parseErrorMessage,
  refreshSessionRequest,
} from '../services/authApi.js'

const STORAGE_KEY = 'emolyrics-lite:session'

function readStoredSession() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    const user = typeof parsed.user?.id === 'string' ? parsed.user : null
    const accessToken = typeof parsed.accessToken === 'string' ? parsed.accessToken : ''
    if (!user && !accessToken && !parsed.active) return null
    return { user, accessToken, active: true }
  } catch {
    return null
  }
}

function writeStoredSession(session) {
  try {
    if (!session) {
      window.localStorage.removeItem(STORAGE_KEY)
      return
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      user: session.user,
      accessToken: session.accessToken,
      active: true,
    }))
  } catch {
    // Keep session usable in memory if localStorage is unavailable.
  }
}

export const useAuthStore = defineStore('auth', () => {
  const initialSession = readStoredSession()
  const user = ref(initialSession?.user ?? null)
  const accessToken = ref(initialSession?.accessToken ?? '')
  const restoring = ref(Boolean(initialSession))
  const authDialogOpen = ref(false)
  const loggingOut = ref(false)

  let sessionVersion = 0
  let pendingRefresh = null
  let restorePromise = null

  const isAuthenticated = computed(() => Boolean(user.value?.id && accessToken.value))
  const displayName = computed(() => (
    user.value?.profile?.username?.trim()
    || user.value?.email
    || 'Профиль'
  ))

  function applySession(nextUser, nextToken) {
    user.value = nextUser
    accessToken.value = nextToken
    writeStoredSession({ user: nextUser, accessToken: nextToken })
  }

  function clearSession() {
    sessionVersion += 1
    user.value = null
    accessToken.value = ''
    writeStoredSession(null)
  }

  function openAuthDialog() {
    authDialogOpen.value = true
  }

  function closeAuthDialog() {
    authDialogOpen.value = false
  }

  async function refreshSession() {
    const version = sessionVersion
    const initialToken = accessToken.value
    if (pendingRefresh && pendingRefresh.version === version) {
      return pendingRefresh.promise
    }

    const operation = { version, promise: null }
    operation.promise = (async () => {
      try {
        const data = await refreshSessionRequest(initialToken)
        if (sessionVersion !== version) return false
        applySession(data.user, data.accessToken)
        return true
      } catch (err) {
        if (sessionVersion !== version) return false
        if (err instanceof ApiError && [401, 403, 409].includes(err.status)) {
          clearSession()
        }
        return false
      } finally {
        if (pendingRefresh === operation) pendingRefresh = null
      }
    })()

    pendingRefresh = operation
    return operation.promise
  }

  async function restoreSession() {
    if (restorePromise) return restorePromise

    const saved = readStoredSession()
    if (!saved) {
      restoring.value = false
      return false
    }

    const version = sessionVersion
    restoring.value = true

    restorePromise = (async () => {
      try {
        if (saved.accessToken) {
          try {
            const freshUser = await fetchCurrentUser(saved.accessToken)
            if (sessionVersion !== version) return false
            applySession(freshUser, saved.accessToken)
            return true
          } catch (err) {
            if (sessionVersion !== version) return false
            if (!(err instanceof ApiError) || ![401, 403].includes(err.status)) {
              return Boolean(user.value && accessToken.value)
            }
          }
        }

        if (sessionVersion !== version) return false
        return await refreshSession()
      } finally {
        if (sessionVersion === version) restoring.value = false
        restorePromise = null
      }
    })()

    return restorePromise
  }

  async function login({ email, password }) {
    sessionVersion += 1
    const version = sessionVersion
    const data = await loginRequest({ email, password })
    if (sessionVersion !== version) return null
    applySession(data.user, data.accessToken)
    restoring.value = false
    closeAuthDialog()
    return data.user
  }

  async function logout() {
    if (loggingOut.value) return
    loggingOut.value = true
    const token = accessToken.value
    clearSession()
    restoring.value = false
    try {
      await logoutRequest(token)
    } catch {
      // Local session is already cleared; server session will expire naturally if unreachable.
    } finally {
      loggingOut.value = false
    }
  }

  async function authFetch(url, options = {}) {
    const version = sessionVersion
    const send = async (token) => {
      const headers = new Headers(options.headers || {})
      if (token) headers.set('Authorization', `Bearer ${token}`)
      return apiFetch(url, { ...options, headers })
    }

    let token = accessToken.value
    if (!token) {
      const refreshed = await refreshSession()
      if (!refreshed || sessionVersion !== version) {
        throw new ApiError('Войдите в аккаунт, чтобы продолжить.', 401)
      }
      token = accessToken.value
    }

    let response = await send(token)
    if (response.status === 401 && !options.signal?.aborted && sessionVersion === version) {
      const refreshed = (accessToken.value && accessToken.value !== token) || (await refreshSession())
      if (refreshed && !options.signal?.aborted && sessionVersion === version) {
        response = await send(accessToken.value)
      }
    }

    if (response.status === 401 && sessionVersion === version) {
      clearSession()
    }

    if (!response.ok) {
      throw new ApiError(await parseErrorMessage(response), response.status)
    }

    return response
  }

  return {
    user,
    accessToken,
    isAuthenticated,
    displayName,
    restoring,
    loggingOut,
    authDialogOpen,
    openAuthDialog,
    closeAuthDialog,
    login,
    logout,
    restoreSession,
    authFetch,
  }
})

export function authFetch(url, options = {}) {
  return useAuthStore().authFetch(url, options)
}
