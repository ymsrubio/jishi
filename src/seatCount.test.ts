import { expect, test } from 'vitest'
import { loadSeatCount, saveSeatCount } from './seatCount'

const phone = (saved?: string) => {
  const values = new Map(saved === undefined ? [] : [['jishi.seatCount', saved]])
  const store = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  }
  return () => store
}

test('the last chosen number of Seats is remembered', () => {
  const store = phone()
  saveSeatCount(store, 3)
  expect(loadSeatCount(store)).toBe(3)
})

test('a phone that blocks storage starts at four Seats and still plays', () => {
  const blocked = () => {
    throw new Error('SecurityError')
  }
  let loaded: number | undefined
  expect(() => {
    saveSeatCount(blocked, 3)
    loaded = loadSeatCount(blocked)
  }).not.toThrow()
  expect(loaded).toBe(4)
})
