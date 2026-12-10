const DEFAULT_TIMEOUT = 15000

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function createTimeoutSignal(signal, timeout = DEFAULT_TIMEOUT) {
  const timeoutSignal = AbortSignal.timeout(timeout)
  return signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal
}

export async function parseErrorMessage(response, fallback) {
  const payload = await response.clone().json().catch(() => null)
  const message = payload?.message || payload?.error
  if (typeof message === 'string' && message.trim()) return message.trim()
  if (response.status === 401) return 'Сессия истекла. Войдите в аккаунт снова.'
  if (response.status === 404) return 'Запрошенные данные не найдены.'
  if (response.status === 429) return 'Слишком много запросов. Повторите чуть позже.'
  if (response.status >= 500) return 'Сервер временно недоступен. Попробуйте ещё раз.'
  return fallback || `Ошибка запроса (HTTP ${response.status})`
}

export async function apiFetch(url, options = {}, { timeout = DEFAULT_TIMEOUT } = {}) {
  const { signal, ...rest } = options
  try {
    return await fetch(url, {
      ...rest,
      credentials: 'include',
      signal: createTimeoutSignal(signal, timeout),
    })
  } catch (err) {
    if (signal?.aborted) throw err
    if (err?.name === 'TimeoutError') {
      throw new ApiError('Сервер не ответил вовремя. Повторите попытку.', 0)
    }
    throw new ApiError('Не удалось связаться с сервером. Проверьте подключение и повторите.', 0)
  }
}

export async function loginRequest({ email, password }, signal) {
  const response = await apiFetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim(), password }),
    signal,
  })

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response, 'Не удалось войти в аккаунт.'), response.status)
  }

  const data = await response.json().catch(() => null)
  if (!data?.user?.id || typeof data.accessToken !== 'string' || !data.accessToken) {
    throw new ApiError('Сервер вернул некорректный ответ авторизации.', response.status)
  }
  return data
}

export async function fetchCurrentUser(accessToken, signal) {
  const response = await apiFetch('/api/auth/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  })

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response, 'Не удалось проверить сессию.'), response.status)
  }

  const data = await response.json().catch(() => null)
  if (!data?.user?.id) {
    throw new ApiError('Сервер вернул некорректные данные пользователя.', response.status)
  }
  return data.user
}

export async function refreshSessionRequest(accessToken = '', signal) {
  const headers = { 'Content-Type': 'application/json' }
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`

  const response = await apiFetch('/api/auth/refresh', {
    method: 'POST',
    headers,
    body: JSON.stringify({}),
    signal,
  })

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response, 'Сессия истекла. Войдите снова.'), response.status)
  }

  const data = await response.json().catch(() => null)
  if (!data?.user?.id || typeof data.accessToken !== 'string' || !data.accessToken) {
    throw new ApiError('Не удалось обновить сессию.', response.status)
  }
  return data
}

export async function logoutRequest(accessToken = '') {
  const headers = { 'Content-Type': 'application/json' }
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`

  const response = await apiFetch('/api/auth/logout', {
    method: 'POST',
    headers,
    body: JSON.stringify({}),
  })

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response, 'Не удалось завершить сессию на сервере.'), response.status)
  }
  return response.json().catch(() => ({ success: true }))
}
