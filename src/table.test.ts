import { expect, test } from 'vitest'
import { act, newTable, remainingMs, seatWind, timeUp, type Action, type Table } from './table'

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

test("on a Call, tapping the caller's Seat moves the Turn there with a fresh Countdown", () => {
  const table = play(newTable(), [{ type: 'tapSeat', seat: 0 }, 0], [{ type: 'tapSeat', seat: 2 }, 9000])
  expect(table).toMatchObject({ seat: 2 })
  expect(remainingMs(table, 9000)).toBe(15000)
})

test("after a Call, Turns continue in mahjong order from the caller's Seat", () => {
  const table = play(newTable(), [{ type: 'tapSeat', seat: 0 }, 0], [{ type: 'tapSeat', seat: 2 }, 0], [{ type: 'tapElsewhere' }, 0])
  expect(table).toMatchObject({ seat: 3 })
})

test('tapping the current Seat passes the Turn to the next Seat with a fresh Countdown', () => {
  const table = play(newTable(), [{ type: 'tapSeat', seat: 1 }, 0], [{ type: 'tapSeat', seat: 1 }, 9000])
  expect(table).toMatchObject({ seat: 2 })
  expect(remainingMs(table, 9000)).toBe(15000)
})

test.each([3, 4] as const)('with %i Seats, tapping the current Seat passes the Turn from the last Seat to the first', (seatCount) => {
  const last = seatCount - 1
  const table = play(newTable(seatCount), [{ type: 'tapSeat', seat: last }, 0], [{ type: 'tapSeat', seat: last }, 9000])
  expect(table).toMatchObject({ seat: 0 })
  expect(remainingMs(table, 9000)).toBe(15000)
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

const onSeat1 = () => play(newTable(), [{ type: 'tapSeat', seat: 1 }, 0])

test('pausing freezes the Countdown', () => {
  const table = play(onSeat1(), [{ type: 'pause' }, 6000])
  expect(remainingMs(table, 60000)).toBe(9000)
})

test('resuming continues the same Seat from the time that was left', () => {
  const table = play(onSeat1(), [{ type: 'pause' }, 6000], [{ type: 'resume' }, 60000])
  expect(table).toMatchObject({ seat: 1 })
  expect(remainingMs(table, 60000)).toBe(9000)
  expect(remainingMs(table, 64000)).toBe(5000)
})

test('while paused no tap changes the Seat or restarts the Countdown', () => {
  const paused = play(onSeat1(), [{ type: 'pause' }, 6000])
  expect(act(paused, { type: 'tapElsewhere' }, 7000)).toEqual(paused)
  expect(act(paused, { type: 'tapSeat', seat: 1 }, 7000)).toEqual(paused)
  expect(act(paused, { type: 'tapSeat', seat: 3 }, 7000)).toEqual(paused)
})

test('after Resume, a Call gives the caller the Turn with a fresh Countdown', () => {
  const table = play(onSeat1(), [{ type: 'pause' }, 6000], [{ type: 'resume' }, 7000], [{ type: 'tapSeat', seat: 3 }, 8000])
  expect(table).toMatchObject({ seat: 3 })
  expect(remainingMs(table, 8000)).toBe(15000)
})

test('time is up only once the Countdown reaches zero, until the next Turn starts', () => {
  let table = play(newTable(), [{ type: 'tapSeat', seat: 0 }, 0])
  expect(timeUp(table, 14999)).toBe(false)
  expect(timeUp(table, 15000)).toBe(true)
  table = act(table, { type: 'tapElsewhere' }, 16000)
  expect(timeUp(table, 16000)).toBe(false)
})

test('a Countdown paused at zero does not alert, and alerts again on Resume', () => {
  const paused = play(onSeat1(), [{ type: 'pause' }, 15000])
  expect(timeUp(paused, 20000)).toBe(false)
  expect(timeUp(act(paused, { type: 'resume' }, 20000), 20000)).toBe(true)
})

test("time is never up outside a Hand", () => {
  expect(timeUp(newTable(), 99999)).toBe(false)
})

test('a Turn Length chosen before play sets where each Countdown starts', () => {
  const table = play(newTable(), [{ type: 'chooseTurnLength', turnSeconds: 30 }, 0], [{ type: 'tapSeat', seat: 0 }, 0])
  expect(remainingMs(table, 0)).toBe(30000)
})

test('the Turn Length cannot change during a Hand', () => {
  const table = play(newTable(), [{ type: 'tapSeat', seat: 0 }, 0], [{ type: 'chooseTurnLength', turnSeconds: 30 }, 0])
  expect(table).toMatchObject({ seat: 0, settings: { turnSeconds: 15 } })
})

test('a phone can start from a remembered Turn Length', () => {
  const table = play(newTable(4, 20), [{ type: 'tapSeat', seat: 0 }, 0])
  expect(remainingMs(table, 0)).toBe(20000)
})

const windsOf = (table: Table) => Array.from({ length: table.settings.seatCount }, (_, seat) => seatWind(table, seat))

test("the Dealer's Seat is East and the other winds follow in Turn order", () => {
  const table = play(newTable(), [{ type: 'tapSeat', seat: 2 }, 0])
  expect(windsOf(table)).toEqual(['西 West', '北 North', '東 East', '南 South'])
})

test('with three Seats there is no North', () => {
  const table = play(newTable(3), [{ type: 'tapSeat', seat: 1 }, 0])
  expect(windsOf(table)).toEqual(['西 West', '東 East', '南 South'])
})

test('winds stay put through Turns, Calls and Pause', () => {
  const start = play(newTable(), [{ type: 'tapSeat', seat: 1 }, 0])
  const later = play(start, [{ type: 'tapElsewhere' }, 0], [{ type: 'tapSeat', seat: 3 }, 0], [{ type: 'pause' }, 0], [{ type: 'resume' }, 0])
  expect(windsOf(later)).toEqual(windsOf(start))
})

test('no Seat has a wind before a Hand, and the next Dealer gets East', () => {
  const ended = play(newTable(), [{ type: 'tapSeat', seat: 1 }, 0], [{ type: 'endHand' }, 0])
  expect(windsOf(ended)).toEqual(['', '', '', ''])
  expect(seatWind(act(ended, { type: 'tapSeat', seat: 3 }, 0), 3)).toBe('東 East')
})
