export const presets = [10, 15, 20, 30]

export function parseTurnLength(text: string): number | null {
  const seconds = /^\s*\d+\s*$/.test(text) ? Number(text) : 0
  return seconds >= 1 && seconds <= 600 ? seconds : null
}

type Store = Pick<Storage, 'getItem' | 'setItem'>

const key = 'jishi.turnSeconds'

export function loadTurnLength(store: () => Store): number {
  try {
    return parseTurnLength(store().getItem(key) ?? '') ?? 15
  } catch {
    return 15
  }
}

export function saveTurnLength(store: () => Store, turnSeconds: number): void {
  try {
    store().setItem(key, String(turnSeconds))
  } catch {
    // Blocked storage only costs the memory of the choice.
  }
}
