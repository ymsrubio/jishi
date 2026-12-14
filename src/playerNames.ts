type Store = Pick<Storage, 'getItem' | 'setItem'>
const key = 'jishi.playerNames'

// One entry per place at the table (bottom, right, top, left); '' or a missing entry is unnamed.
export type PlayerNames = string[]

// With three Seats the third one is on the left, so its name is the left place's.
export function namePlace(seat: number, seatCount: number): number {
  return seatCount === 3 && seat === 2 ? 3 : seat
}

export function playerName(names: PlayerNames, seat: number, seatCount = 4): string {
  return names[namePlace(seat, seatCount)]?.trim() || `Player ${seat + 1}`
}

export function loadPlayerNames(store: () => Store): PlayerNames {
  try {
    const saved: unknown = JSON.parse(store().getItem(key) ?? '[]')
    return Array.isArray(saved) ? saved.map((name) => (typeof name === 'string' ? name : '')) : []
  } catch {
    return []
  }
}

export function savePlayerNames(store: () => Store, names: PlayerNames): void {
  try {
    store().setItem(key, JSON.stringify(names))
  } catch {
    // Blocked storage only costs the memory of the names.
  }
}
