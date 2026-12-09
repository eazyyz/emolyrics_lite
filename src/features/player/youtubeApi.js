let pending

export function loadYouTubeApi() {
  if (typeof window.YT?.Player === 'function') return Promise.resolve(window.YT)
  if (pending) return pending

  pending = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const previous = window.onYouTubeIframeAPIReady
    const timeout = setTimeout(() => finish(new Error('YouTube API timeout')), 15000)
    // The widget can expose Player before our global callback runs.
    const poll = setInterval(checkReady, 150)
    let finished = false
    function finish(error) {
      if (finished) return
      finished = true
      clearTimeout(timeout)
      clearInterval(poll)
      script.onerror = null
      script.onload = null
      if (window.onYouTubeIframeAPIReady === ready) window.onYouTubeIframeAPIReady = previous
      if (error) {
        script.remove()
        reject(error)
      } else {
        resolve(window.YT)
      }
    }
    function checkReady() {
      if (typeof window.YT?.Player === 'function') finish()
    }
    function ready() {
      checkReady()
      previous?.()
    }
    window.onYouTubeIframeAPIReady = ready
    script.onerror = () => finish(new Error('YouTube API unavailable'))
    script.onload = checkReady
    script.src = 'https://www.youtube.com/iframe_api'
    document.head.append(script)
  }).finally(() => { pending = null })

  return pending
}
