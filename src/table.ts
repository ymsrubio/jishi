export type SeatCount = 3 | 4

export type Table = {
  settings: { seatCount: SeatCount; turnSeconds: number }
} & ({ phase: 'setup' } | { phase: 'hand'; seat: number; countdown: { endsAt: number } })

export type Action =
  | { type: 'chooseSeats'; seatCount: SeatCount }
  | { type: 'tapSeat'; seat: number }
  | { type: 'tapElsewhere' }
  | { type: 'endHand' }
  | { type: 'chooseTurnLength'; turnSeconds: number }

export function newTable(seatCount: SeatCount = 4, turnSeconds = 15): Table {
  return { phase: 'setup', settings: { seatCount, turnSeconds } }
}

export function act(table: Table, action: Action, now: number): Table {
  const countdown = { endsAt: now + table.settings.turnSeconds * 1000 }
  if (table.phase === 'setup') {
    if (action.type === 'chooseSeats') {
      return { ...table, settings: { ...table.settings, seatCount: action.seatCount } }
    }
    if (action.type === 'chooseTurnLength') {
      return { ...table, settings: { ...table.settings, turnSeconds: action.turnSeconds } }
    }
    if (action.type !== 'tapSeat') return table
    return { settings: table.settings, phase: 'hand', seat: action.seat, countdown }
  }
  if (action.type === 'chooseSeats' || action.type === 'chooseTurnLength') return table
  if (action.type === 'endHand') return { settings: table.settings, phase: 'setup' }
  const seat = (table.seat + 1) % table.settings.seatCount
  return { ...table, seat, countdown }
}

export function remainingMs(table: Table, now: number): number {
  if (table.phase !== 'hand') return 0
  return Math.max(0, table.countdown.endsAt - now)
}
