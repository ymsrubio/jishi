type Lock = Pick<WakeLockSentinel, 'released' | 'release'>
type Screen = {
  wakeLock?: { request(type: 'screen'): Promise<Lock> }
  visible(): boolean
}

export function screenKeeper(screen: Screen) {
  let wanted = false
  let pending = false
  let lock: Lock | undefined

  async function sync() {
    if (!wanted) {
      const held = lock
      lock = undefined
      await held?.release()
      return
    }
    // The browser drops the lock whenever the page is hidden, so ask again once it is back.
    if (pending || (lock && !lock.released) || !screen.visible()) return
    pending = true
    try {
      lock = await screen.wakeLock?.request('screen')
    } catch {
      // Refused, for example on low battery. The next call asks again.
    }
    pending = false
    if (!wanted) await sync()
  }

  return (keep: boolean) => {
    wanted = keep
    return sync()
  }
}
