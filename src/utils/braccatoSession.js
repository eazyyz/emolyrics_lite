/** Braccato shares its theme and playback clock: a modal temporarily owns the renderer. */
export function createBraccatoSession() {
  const views = []
  let active = null

  function reconcile() {
    const next = views.reduce((best, view) =>
      !best || view.priority >= best.priority ? view : best, null)
    if (next === active) return
    active?.stop()
    active = next
    active?.start()
  }

  return {
    register(view) {
      views.push(view)
      reconcile()
      return () => {
        const index = views.indexOf(view)
        if (index === -1) return
        views.splice(index, 1)
        reconcile()
      }
    },
  }
}

export const braccatoSession = createBraccatoSession()
