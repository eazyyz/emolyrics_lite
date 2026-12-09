/** Ignore provider snapshots still describing the position before an asynchronous seek. */
export function createPlaybackSeek({ now = () => performance.now(), settleMs = 1800 } = {}) {
  let pending = null
  return {
    begin(time) {
      pending = { time, started: now() }
    },
    clear() {
      pending = null
    },
    accept(time) {
      if (!Number.isFinite(time) || time < 0) return null
      if (!pending) return time
      const elapsed = now() - pending.started
      if (elapsed >= settleMs) {
        pending = null
        return time
      }
      // Keep the guard after the optimistic timeupdate too: it is not a provider acknowledgement.
      if (time < pending.time - 0.001 || time > pending.time + elapsed / 1000 * 2 + 0.1) return null
      return Math.max(pending.time, time)
    },
  }
}
