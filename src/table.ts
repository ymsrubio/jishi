export type SeatCount = 3 | 4

// A running Countdown is a deadline; a paused one is the time left.
type Countdown = { endsAt: number } | { remainingMs: number }

export type Table = {
  settings: { seatCount: SeatCount; turnSeconds: number }
} & ({ phase: 'setup' } | { phase: 'hand'; dealer: number; seat: number; countdown: Countdown })

export type Action =
  | { type: 'chooseSeats'; seatCount: SeatCount }
  | { type: 'tapSeat'; seat: number }
  | { type: 'tapElsewhere' }
  | { type: 'endHand' }
  | { type: 'pause' }
  | { type: 'resume' }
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
    return { settings: table.settings, phase: 'hand', dealer: action.seat, seat: action.seat, countdown }
  }
  if (action.type === 'chooseSeats' || action.type === 'chooseTurnLength') return table
  if (action.type === 'endHand') return { settings: table.settings, phase: 'setup' }
  if (action.type === 'pause') {
    return { ...table, countdown: { remainingMs: remainingMs(table, now) } }
  }
  if (action.type === 'resume') {
    return { ...table, countdown: { endsAt: now + remainingMs(table, now) } }
  }
  // Only Resume or End Hand act on a paused table.
  if ('remainingMs' in table.countdown) return table
  const isCall = action.type === 'tapSeat' && action.seat !== table.seat
  const seat = isCall ? action.seat : (table.seat + 1) % table.settings.seatCount
  return { ...table, seat, countdown }
}

const winds = ['東 East', '南 South', '西 West', '北 North']

// The Dealer is East, and the winds follow in Turn order. No Seat has one outside a Hand.
export function seatWind(table: Table, seat: number): string {
  if (table.phase !== 'hand') return ''
  const { seatCount } = table.settings
  return winds[(seat - table.dealer + seatCount) % seatCount] ?? ''
}

export function isPaused(table: Table): boolean {
  return table.phase === 'hand' && 'remainingMs' in table.countdown
}

export function remainingMs(table: Table, now: number): number {
  if (table.phase !== 'hand') return 0
  if ('remainingMs' in table.countdown) return table.countdown.remainingMs
  return Math.max(0, table.countdown.endsAt - now)
}

export function timeUp(table: Table, now: number): boolean {
  return table.phase === 'hand' && !isPaused(table) && remainingMs(table, now) === 0
}
