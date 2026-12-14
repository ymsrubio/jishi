import { expect, test } from 'vitest'
import { loadPlayerNames, playerName, savePlayerNames } from './playerNames'

const phone = (saved?: string) => {
  const values = new Map(saved === undefined ? [] : [['jishi.playerNames', saved]])
  const store = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  }
  return () => store
}

test('unnamed Seats show Player 1 to Player 4', () => {
  const names = loadPlayerNames(phone())
  expect([0, 1, 2, 3].map((seat) => playerName(names, seat))).toEqual(['Player 1', 'Player 2', 'Player 3', 'Player 4'])
})

test('a saved Player name is shown on its own Seat', () => {
  const store = phone()
  savePlayerNames(store, ['', 'Mei', '', ''])
  const names = loadPlayerNames(store)
  expect([0, 1].map((seat) => playerName(names, seat))).toEqual(['Player 1', 'Mei'])
})

test('with three Seats each Player keeps the name for their place at the table', () => {
  const names = ['Ann', 'Bo', 'Cy', 'Dee']
  expect([0, 1, 2].map((seat) => playerName(names, seat, 3))).toEqual(['Ann', 'Bo', 'Dee'])
})

test('three unnamed Seats are still Player 1 to Player 3', () => {
  expect([0, 1, 2].map((seat) => playerName([], seat, 3))).toEqual(['Player 1', 'Player 2', 'Player 3'])
})

test('a name of only spaces counts as unnamed, and spaces around a name are dropped', () => {
  expect(playerName(['   ', ' Mei '], 0)).toBe('Player 1')
  expect(playerName(['   ', ' Mei '], 1)).toBe('Mei')
})

test.each(['not json', '{"0":"Mei"}', 'null', '[1,null]'])('saved junk %s leaves Seats unnamed', (junk) => {
  const names = loadPlayerNames(phone(junk))
  expect([0, 1].map((seat) => playerName(names, seat))).toEqual(['Player 1', 'Player 2'])
})

test('a phone that blocks storage still plays with unnamed Seats', () => {
  const blocked = () => {
    throw new Error('SecurityError')
  }
  expect(() => savePlayerNames(blocked, ['Mei'])).not.toThrow()
  expect(playerName(loadPlayerNames(blocked), 0)).toBe('Player 1')
})
