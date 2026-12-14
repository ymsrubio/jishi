import { expect, test } from 'vitest'
import { act, newTable, remainingMs, timeUp, type Action, type Table } from './table'

const play = (table: Table, ...actions: [Action, number][]) =>
  actions.reduce((t, [action, now]) => act(t, action, now), table)

test("tapping the Dealer's Seat starts a Hand on that Seat with 15 seconds", () => {
  const table = play(newTable(), [{ type: 'tapSeat', seat: 2 }, 1000])
  expect(table).toMatchObject({ phase: 'hand', seat: 2 })
  expect(remainingMs(table, 1000)).toBe(15000)
})

test('a tap passes the Turn through four Seats in order and back to the first', () => {
  let table = play(newTable(), [{ type: 'tapSeat', seat: 2 }, 0])
  const seats = [1, 2, 3, 4].map(() => {
    table = act(table, { type: 'tapElsewhere' }, 0)
    return table.phase === 'hand' && table.seat
  })
  expect(seats).toEqual([3, 0, 1, 2])
})

test('with three Seats the Turn goes from the third back to the first', () => {
  const table = play(newTable(), [{ type: 'chooseSeats', seatCount: 3 }, 0], [{ type: 'tapSeat', seat: 2 }, 0], [{ type: 'tapElsewhere' }, 0])
  expect(table).toMatchObject({ seat: 0, settings: { seatCount: 3 } })
})

test('each new Turn starts again from 15 seconds', () => {
  const table = play(newTable(), [{ type: 'tapSeat', seat: 0 }, 0], [{ type: 'tapElsewhere' }, 9000])
  expect(remainingMs(table, 9000)).toBe(15000)
  expect(remainingMs(table, 13000)).toBe(11000)
})

test('during a Hand a tap on a Seat passes the Turn like any other tap', () => {
  const table = play(newTable(), [{ type: 'tapSeat', seat: 0 }, 0], [{ type: 'tapSeat', seat: 3 }, 0])
  expect(table).toMatchObject({ seat: 1 })
})

test('the Countdown stays at zero once time runs out', () => {
  const table = play(newTable(), [{ type: 'tapSeat', seat: 0 }, 0])
  expect(remainingMs(table, 20000)).toBe(0)
})

test('the number of Seats cannot change during a Hand', () => {
  const table = play(newTable(), [{ type: 'tapSeat', seat: 0 }, 0], [{ type: 'chooseSeats', seatCount: 3 }, 0])
  expect(table).toMatchObject({ seat: 0, settings: { seatCount: 4 } })
})

test('ending a Hand goes back to choosing Seats and keeps the choice', () => {
  const table = play(newTable(3), [{ type: 'tapSeat', seat: 1 }, 0], [{ type: 'endHand' }, 0])
  expect(table).toEqual(newTable(3))
})

test("only a tap on a Seat starts a Hand, and until then there's no Countdown", () => {
  const table = play(newTable(), [{ type: 'tapElsewhere' }, 0])
  expect(table).toEqual(newTable())
  expect(remainingMs(table, 0)).toBe(0)
})

test('time is up only once the Countdown reaches zero, until the next Turn starts', () => {
  let table = play(newTable(), [{ type: 'tapSeat', seat: 0 }, 0])
  expect(timeUp(table, 14999)).toBe(false)
  expect(timeUp(table, 15000)).toBe(true)
  table = act(table, { type: 'tapElsewhere' }, 16000)
  expect(timeUp(table, 16000)).toBe(false)
})

test("time is never up outside a Hand", () => {
  expect(timeUp(newTable(), 99999)).toBe(false)
})
