import { expect, test, vi } from 'vitest'
import { createAlert, phoneDevice } from './alert'

test('the alert sounds once when time runs out and is silenced once when it clears', () => {
  const heard: string[] = []
  const alert = createAlert({ ring: () => heard.push('ring'), silence: () => heard.push('silence') })
  for (const up of [false, true, true, false, false, true]) alert(up)
  expect(heard).toEqual(['ring', 'silence', 'ring'])
})

test('a phone that cannot start audio still takes taps', () => {
  vi.stubGlobal('AudioContext', undefined)
  expect(() => phoneDevice().unlock()).not.toThrow()
  vi.unstubAllGlobals()
})
