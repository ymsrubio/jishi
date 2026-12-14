import { namePlace, type PlayerNames } from './playerNames'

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
  inputs.forEach((input, place) => {
    input.addEventListener('input', () => {
      names[place] = input.value
      onChange()
    })
  })
  document.body.append(dialog)

  return (seatCount: number) => {
    const places = Array.from({ length: seatCount }, (_, seat) => namePlace(seat, seatCount))
    inputs.forEach((input, place) => {
      const seat = places.indexOf(place)
      input.parentElement!.hidden = seat === -1
      input.parentElement!.firstChild!.textContent = `Seat ${seat + 1}`
      input.placeholder = `Player ${seat + 1}`
      input.value = names[place] ?? ''
    })
    dialog.showModal()
  }
}
