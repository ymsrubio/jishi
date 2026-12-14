import { expect, test } from 'vitest'
import { loadTurnLength, parseTurnLength, saveTurnLength } from './turnLength'

test('a custom Turn Length is a whole number of seconds from 1 to 600', () => {
  expect(['1', '45', ' 90 ', '600'].map(parseTurnLength)).toEqual([1, 45, 90, 600])
})

test('a custom value that makes no sense is rejected', () => {
  const nonsense = ['', '  ', '0', '-5', '12.5', '601', 'abc', '1e2', '0x1f']
  expect(nonsense.map(parseTurnLength)).toEqual(nonsense.map(() => null))
})

const phone = (saved?: string) => {
  const values = new Map(saved === undefined ? [] : [['jishi.turnSeconds', saved]])
  const store = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  }
  return () => store
}

test('the last chosen Turn Length is remembered', () => {
  const store = phone()
  saveTurnLength(store, 45)
  expect(loadTurnLength(store)).toBe(45)
})

test('a phone with nothing usable saved starts at 15 seconds', () => {
  expect([undefined, 'junk', '0'].map((saved) => loadTurnLength(phone(saved)))).toEqual([15, 15, 15])
})

test('a phone that blocks storage starts at 15 seconds and still plays', () => {
  const blocked = () => {
    throw new Error('SecurityError')
  }
  let loaded: number | undefined
  expect(() => {
    saveTurnLength(blocked, 30)
    loaded = loadTurnLength(blocked)
  }).not.toThrow()
  expect(loaded).toBe(15)
})
