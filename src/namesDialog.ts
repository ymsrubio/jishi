import type { PlayerNames } from './playerNames'

// Lives on <body>, outside #app: its taps are not table taps, and #app turns off text selection,
// which stops typing in iOS Safari.
export function namesDialog(names: PlayerNames, onChange: () => void) {
  const dialog = document.createElement('dialog')
  dialog.className = 'names'
  dialog.setAttribute('aria-label', 'Player names')
  dialog.innerHTML = `
    <form method="dialog">
      ${[1, 2, 3, 4]
        .map((n) => `<label>Seat ${n}<input maxlength="24" autocomplete="off" enterkeyhint="done" placeholder="Player ${n}"></label>`)
        .join('')}
      <button>Done</button>
    </form>
  `
  dialog.addEventListener('click', (event) => event.stopPropagation())
  const inputs = [...dialog.querySelectorAll('input')]
  inputs.forEach((input, seat) => {
    input.addEventListener('input', () => {
      names[seat] = input.value
      onChange()
    })
  })
  document.body.append(dialog)

  return (seatCount: number) => {
    inputs.forEach((input, seat) => {
      input.value = names[seat] ?? ''
      input.parentElement!.hidden = seat >= seatCount
    })
    dialog.showModal()
  }
}
