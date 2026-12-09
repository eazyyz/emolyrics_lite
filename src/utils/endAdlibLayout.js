/** Position ending vocals without moving the renderer's timed word/letter nodes. */
export function createEndAdlibLayout(root, { kind = 'native', getActiveScale = () => 1.06, onLayout } = {}) {
  const win = root.ownerDocument.defaultView
  const braccato = kind === 'braccato'
  const groupSelector = braccato
    ? '.emolyrics-has-end-adlib' : '.line-inner.has-end-adlib'
  const endSelector = braccato ? '.emolyrics-adlib-end' : '.adlib-end'
  const middleSelector = braccato ? '.emolyrics-adlib-middle' : '.middle-adlib-text'
  const observed = new Set()
  let frame = 0
  let destroyed = false

  const schedule = () => {
    if (!destroyed && !frame) frame = win.requestAnimationFrame(() => {
      frame = 0
      refresh()
    })
  }
  const observer = new win.ResizeObserver(schedule)

  function refresh() {
    if (destroyed || !root.isConnected) return
    const bounds = root.closest('.output-area') || root.parentElement || root
    const middleRuns = []
    let wrappingChanged = false
    if (braccato) {
      // Match the native renderer: wrapped main vocals include middle adlibs
      // inline. Measure the main words alone so the inline vocal's added width
      // cannot keep this mode enabled after the card becomes wide again.
      const candidates = [...root.querySelectorAll('.emolyrics-has-middle-adlib')].map((group) => {
        const wasWrapped = group.hasAttribute('data-adlib-wrapped')
        group.removeAttribute('data-adlib-wrapped')
        return { group, wasWrapped }
      })
      const wrapping = candidates.map(({ group, wasWrapped }) => {
        const run = group.querySelector(':scope > .blyrics-bidi-run:not(.blyrics-highlight-run)')
        if (run) middleRuns.push(run)
        const words = [...(run?.querySelectorAll('.blyrics-word-group') || [])]
          .filter((word) => !word.closest('.emolyrics-adlib'))
        const tops = words.map((word) => word.getBoundingClientRect().top)
        const threshold = parseFloat(win.getComputedStyle(group).fontSize) * 0.5
        return { group, wasWrapped, wrapped: tops.length > 1 && Math.max(...tops) - Math.min(...tops) > threshold }
      })
      for (const { group, wrapped, wasWrapped } of wrapping) {
        group.toggleAttribute('data-adlib-wrapped', wrapped)
        if (wrapped !== wasWrapped) wrappingChanged = true
      }
    }
    const groups = [...root.querySelectorAll(groupSelector)].map((group) => {
      const anchor = braccato
        ? group.querySelector(':scope > .blyrics-bidi-run:not(.blyrics-highlight-run)') : group
      const text = braccato ? anchor : group.querySelector('.line-text-main')
      const end = anchor?.querySelector(endSelector)
      const line = group.closest(braccato ? '.blyrics--line' : '.line')
      return { group, anchor, text, end, line }
    }).filter(({ end, line, text }) => end && line && text)

    // Observe text, not our reserved padding, so adding a row cannot feed a resize loop.
    const nextObserved = new Set([root, bounds, ...middleRuns, ...groups.map(({ text }) => text)])
    for (const element of observed) if (!nextObserved.has(element)) {
      observer.unobserve(element)
      observed.delete(element)
    }
    for (const element of nextObserved) if (!observed.has(element)) {
      observer.observe(element)
      observed.add(element)
    }

    // Measure natural widths in one batch; the previous constrained width must not
    // decide whether a vocal can return to its original position after a resize.
    for (const { group } of groups) {
      group.dataset.endAdlibLayout = 'measuring'
      group.style.setProperty('--end-adlib-width', 'max-content')
    }
    const boundsBox = bounds.getBoundingClientRect()
    const plans = groups.map(({ group, anchor, text, end, line }) => {
      const lineBox = line.getBoundingClientRect()
      const anchorBox = anchor.getBoundingClientRect()
      const textBox = text.getBoundingClientRect()
      const endBox = end.getBoundingClientRect()
      const lineStyle = win.getComputedStyle(line)
      const scale = line.offsetWidth ? lineBox.width / line.offsetWidth : 1
      if (!scale || !anchorBox.width) return null
      const activeScale = Math.max(1, Number(getActiveScale()) || 1, scale)
      const origin = parseFloat(lineStyle.transformOrigin) || 0
      const baseLeft = lineBox.left - origin * (1 - scale)
      const anchorLeft = (anchorBox.left - lineBox.left) / scale
      const projectedLeft = baseLeft + origin * (1 - activeScale) + anchorLeft * activeScale
      const safeLeft = (boundsBox.left + 16 - projectedLeft) / activeScale
      const safeRight = (boundsBox.right - 16 - projectedLeft) / activeScale
      const available = Math.max(1, safeRight - safeLeft)
      const naturalWidth = Math.ceil(endBox.width / scale)
      const width = Math.min(naturalWidth, available)
      const mainWidth = anchorBox.width / scale
      const gap = parseFloat(win.getComputedStyle(end).fontSize) * 0.15
      const mainBottom = (textBox.bottom - anchorBox.top) / scale
      const inlineMiddle = braccato ? group.hasAttribute('data-adlib-wrapped') : group.classList.contains('is-wrapped')
      const middles = inlineMiddle ? [] : [...anchor.querySelectorAll(middleSelector)].map((middle) => {
        const box = middle.getBoundingClientRect()
        return { left: (box.left - anchorBox.left) / scale, right: (box.right - anchorBox.left) / scale,
          top: (box.top - anchorBox.top) / scale, bottom: (box.bottom - anchorBox.top) / scale }
      })
      const beside = middles.length > 0
      const preferredLeft = beside ? mainWidth + gap * 2 : mainWidth - width
      const fits = naturalWidth <= available && preferredLeft >= safeLeft && preferredLeft + width <= safeRight
      const left = fits ? preferredLeft : Math.max(safeLeft, Math.min(mainWidth - width, safeRight - width))
      let top = mainBottom
      let mode = fits && beside ? 'side' : 'below'
      for (const middle of middles) {
        if (left < middle.right + gap && left + width > middle.left - gap && middle.bottom > top - gap) {
          top = Math.max(top, middle.bottom + gap)
          mode = 'stacked'
        }
      }
      return { group, end, width, left, top, mode, mainBottom, scale, gap,
        minimumSpace: parseFloat(win.getComputedStyle(group).fontSize) * 0.85 }
    }).filter(Boolean)

    for (const { group, width, left, top, mode } of plans) {
      group.dataset.endAdlibLayout = mode
      group.style.setProperty('--end-adlib-width', `${width}px`)
      group.style.setProperty('--end-adlib-left', `${left}px`)
      group.style.setProperty('--end-adlib-top', `${top}px`)
    }
    // Only the now-wrapped height determines the space before the next lyric.
    const spaces = plans.map(({ end, scale, top, mainBottom, gap, minimumSpace }) =>
      Math.max(minimumSpace, top - mainBottom + end.getBoundingClientRect().height / scale + gap))
    let changed = wrappingChanged
    plans.forEach(({ group }, index) => {
      const space = `${Math.ceil(spaces[index] * 64) / 64}px`
      if (group.style.getPropertyValue('--end-adlib-space') !== space) changed = true
      group.style.setProperty('--end-adlib-space', space)
    })
    if (changed) onLayout?.()
  }

  win.addEventListener('resize', schedule)
  root.ownerDocument.fonts?.addEventListener('loadingdone', schedule)
  root.ownerDocument.fonts?.ready.then(schedule)
  refresh()
  return {
    refresh,
    schedule,
    destroy() {
      destroyed = true
      win.cancelAnimationFrame(frame)
      observer.disconnect()
      win.removeEventListener('resize', schedule)
      root.ownerDocument.fonts?.removeEventListener('loadingdone', schedule)
    },
  }
}
