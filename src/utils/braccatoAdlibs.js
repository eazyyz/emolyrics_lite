/** Use the same start/end/next-word placement as the native lyric styles. */
export function getBraccatoAdlibs(text) {
  if (!/[\p{L}\p{N}]/u.test(text.replace(/\([^()]+\)/g, ''))) return []
  return [...text.matchAll(/\([^()]+\)/g)].map((match) => {
    const from = match.index
    const to = from + match[0].length
    const before = /[\p{L}\p{N}]/u.test(text.slice(0, from).replace(/\([^()]+\)/g, ''))
    const after = /[\p{L}\p{N}]/u.test(text.slice(to).replace(/\([^()]+\)/g, ''))
    return { from, to, position: !before ? 'start' : !after ? 'end' : 'middle' }
  })
}

/** Keep Braccato's animation targets while arranging adlibs like the native styles. */
export function decorateBraccatoAdlibs(mount) {
  if (!mount) return
  const endings = []
  for (const run of mount.querySelectorAll('.blyrics-bidi-run')) {
    if (run.dataset.adlibsDecorated) continue
    run.dataset.adlibsDecorated = 'true'
    const text = run.textContent
    const matches = getBraccatoAdlibs(text)
    if (!matches.length) continue
    let offset = 0
    const entries = [...run.childNodes].map((node) => {
      const start = offset
      offset += node.textContent.length
      return { node, start, end: offset }
    })
    const main = run.closest('.blyrics-line-main, .blyrics-background-line')
    main?.classList.add('emolyrics-has-adlibs')
    let ending = null
    for (const { from, to, position } of matches) {
      const selected = entries.filter(({ start, end }) => start < to && end > from)
      // Sources commonly attach punctuation to the closing bracket: "(echo),".
      // Move that punctuation back to the main vocal, as partitionWords does,
      // without replacing any of the engine's word or letter animation targets.
      if (!selected.length || selected.some(({ start, end }) =>
        /[\p{L}\p{N}]/u.test(text.slice(start, Math.min(end, from)) + text.slice(Math.max(start, to), end)))) continue
      const punctuation = selected.map(({ start, end }) =>
        text.slice(start, Math.min(end, from)) + text.slice(Math.max(start, to), end)).join('').trim()
      if (punctuation) {
        const previous = entries.filter(({ node, end }) => end <= from && node.nodeType === 1 && node.parentNode === run).at(-1)?.node
        const following = entries.find(({ node, start }) => start >= to && node.nodeType === 1 && node.parentNode === run)?.node
        const target = previous || following
        if (target) {
          const walker = run.ownerDocument.createTreeWalker(target, 4)
          const leaves = []
          let leaf
          while ((leaf = walker.nextNode())) leaves.push(leaf)
          const destination = previous ? leaves.at(-1) : leaves[0]
          if (destination) destination.nodeValue = previous
            ? destination.nodeValue.trimEnd() + punctuation : punctuation + destination.nodeValue
        }
      }
      const adlib = position === 'end' && ending ? ending : run.ownerDocument.createElement('span')
      if (adlib === ending) {
        adlib.appendChild(run.ownerDocument.createTextNode(' '))
      } else {
        adlib.className = `emolyrics-adlib emolyrics-adlib-${position}`
        run.insertBefore(adlib, selected[0].node)
      }
      if (position === 'end') ending = adlib
      for (const { node, start } of selected) {
        const walker = run.ownerDocument.createTreeWalker(node, 4)
        let leaf
        let index = start
        while ((leaf = walker.nextNode())) {
          const value = leaf.nodeValue
          leaf.nodeValue = value.split('').filter((_, i) => index + i > from && index + i < to - 1).join('')
          index += value.length
        }
        adlib.appendChild(node)
      }
      main?.classList.add(`emolyrics-has-${position}-adlib`)
      if (position === 'middle') {
        const target = entries.find(({ node, start }) => start >= to && node.nodeType === 1 &&
          node.parentNode === run && /[\p{L}\p{N}]/u.test(node.textContent) && !node.textContent.startsWith('('))?.node
        if (target) {
          const anchor = run.ownerDocument.createElement('span')
          anchor.className = 'emolyrics-adlib-anchor'
          run.insertBefore(anchor, target)
          // Keep source order when a wrapped line displays the middle vocal inline.
          // These remain the same word/letter nodes used by the animation engine.
          anchor.append(adlib, run.ownerDocument.createTextNode(' '), target)
        }
      }
    }
    if (ending && main) endings.push({ ending, main })
  }
  // Batch measurements after every line has been decorated to avoid one layout
  // pass per line, including when the full song is rebuilt after a seek.
  const widths = new Map()
  for (const { ending, main } of endings) {
    widths.set(main, Math.max(widths.get(main) || 0, ending.scrollWidth))
  }
  for (const [main, width] of widths) {
    main.style.setProperty('--emolyrics-end-adlib-width', `${width}px`)
  }
}
