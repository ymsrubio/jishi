import { describe, expect, it } from 'vitest'
import { screenKeeper } from './wakeLock'

function fakeScreen() {
  const locks: { released: boolean; release(): Promise<void> }[] = []
  const screen = {
    shown: true,
    refuse: false,
    held: () => locks.filter((lock) => !lock.released).length,
    requests: () => locks.length,
    dropAll: () => locks.forEach((lock) => (lock.released = true)),
    visible: () => screen.shown,
    wakeLock: {
      async request() {
        if (screen.refuse) throw new Error('NotAllowedError')
        const lock = {
          released: false,
          async release() {
            lock.released = true
          },
        }
        locks.push(lock)
        return lock
      },
    },
  }
  return screen
}

describe('screenKeeper', () => {
  it('holds one lock while wanted and releases it after', async () => {
    const screen = fakeScreen()
    const keep = screenKeeper(screen)
    await keep(true)
    await keep(true)
    expect([screen.requests(), screen.held()]).toEqual([1, 1])
    await keep(false)
    expect(screen.held()).toBe(0)
  })

  it('asks again after the browser drops the lock, once the page is visible', async () => {
    const screen = fakeScreen()
    const keep = screenKeeper(screen)
    await keep(true)
    screen.dropAll()
    screen.shown = false
    await keep(true)
    expect(screen.held()).toBe(0)
    screen.shown = true
    await keep(true)
    expect(screen.held()).toBe(1)
  })

  it('releases a lock that arrives after it stopped being wanted', async () => {
    const screen = fakeScreen()
    const keep = screenKeeper(screen)
    const asking = keep(true)
    await keep(false)
    await asking
    expect([screen.requests(), screen.held()]).toEqual([1, 0])
  })

  it('tries again on the next call after a refusal', async () => {
    const screen = fakeScreen()
    const keep = screenKeeper(screen)
    screen.refuse = true
    await keep(true)
    screen.refuse = false
    await keep(true)
    expect(screen.held()).toBe(1)
  })

  it('does nothing on a phone without wake lock', async () => {
    const keep = screenKeeper({ visible: () => true })
    await keep(true)
    await keep(false)
  })
})
