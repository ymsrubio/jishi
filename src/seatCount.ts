import type { SeatCount } from './table'

type Store = Pick<Storage, 'getItem' | 'setItem'>
const key = 'jishi.seatCount'

export function loadSeatCount(store: () => Store): SeatCount {
  try {
    return store().getItem(key) === '3' ? 3 : 4
  } catch {
    return 4
  }
}

export function saveSeatCount(store: () => Store, seatCount: SeatCount): void {
  try {
    store().setItem(key, String(seatCount))
  } catch {
    // Blocked storage only costs the memory of the choice.
  }
}
