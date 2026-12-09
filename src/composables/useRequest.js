import { ref, shallowRef, watch } from 'vue'

export function useRequest(key, load, errorText) {
  const data = shallowRef(null)
  const loading = ref(false)
  const error = ref('')
  const attempt = ref(0)

  watch([key, attempt], async ([value], _, onCleanup) => {
    const controller = new AbortController()
    onCleanup(() => controller.abort())
    data.value = null
    error.value = ''
    loading.value = Boolean(value)
    if (!value) return

    try {
      const result = await load(value, controller.signal)
      if (!controller.signal.aborted) data.value = result
    } catch {
      if (!controller.signal.aborted) error.value = errorText
    } finally {
      if (!controller.signal.aborted) loading.value = false
    }
  }, { immediate: true, flush: 'sync' })

  return { data, loading, error, retry: () => { attempt.value++ } }
}
