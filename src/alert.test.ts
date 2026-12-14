import { expect, test } from 'vitest'
import { createAlert } from './alert'

test('the alert sounds once when time runs out and is silenced once when it clears', () => {
  const heard: string[] = []
  const alert = createAlert({ ring: () => heard.push('ring'), silence: () => heard.push('silence') })
  for (const up of [false, true, true, false, false, true]) alert(up)
  expect(heard).toEqual(['ring', 'silence', 'ring'])
})
