type Store = Pick<Storage, 'getItem' | 'setItem'>
const key = 'jishi.playerNames'

// One entry per Seat, by Seat index; '' or a missing entry is an unnamed Seat.
export type PlayerNames = string[]

export function playerName(names: PlayerNames, seat: number): string {
  return names[seat]?.trim() || `Player ${seat + 1}`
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
