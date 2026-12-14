import './style.css'
import { namesDialog } from './namesDialog'
import { loadPlayerNames, playerName, savePlayerNames } from './playerNames'
import { loadSeatCount, saveSeatCount } from './seatCount'
import { act, newTable, remainingMs, type Action, type SeatCount } from './table'

// Listed counterclockwise from the bottom edge, so the next Seat is mahjong order on screen.
const places: Record<SeatCount, string[]> = {
  3: ['bottom', 'right', 'left'],
  4: ['bottom', 'right', 'top', 'left'],
}

const storage = () => localStorage
let table = newTable(loadSeatCount(storage))
const names = loadPlayerNames(storage)

const app = document.querySelector<HTMLElement>('#app')!
app.innerHTML = `
  <button type="button" class="corner" data-end>End Hand</button>
  <button type="button" class="corner" data-names>Names</button>
  ${places[4]
    .map((_, seat) => `<button type="button" class="seat" data-seat="${seat}"><span></span></button>`)
    .join('')}
  <div class="center">
    <div class="choices" role="group" aria-label="Number of Seats">
      <button type="button" data-count="3">3 Seats</button>
      <button type="button" data-count="4">4 Seats</button>
    </div>
    <p></p>
  </div>
`

const seats = [...app.querySelectorAll<HTMLButtonElement>('[data-seat]')]
const choices = [...app.querySelectorAll<HTMLButtonElement>('[data-count]')]
const group = app.querySelector<HTMLElement>('.choices')!
const hint = app.querySelector<HTMLElement>('p')!
const end = app.querySelector<HTMLButtonElement>('[data-end]')!
const editNames = app.querySelector<HTMLButtonElement>('[data-names]')!
const openNames = namesDialog(names, () => {
  savePlayerNames(storage, names)
  render()
})
editNames.addEventListener('click', () => openNames(table.settings.seatCount))

function render() {
  const { seatCount } = table.settings
  const setup = table.phase === 'setup'
  seats.forEach((button, seat) => {
    const place = places[seatCount][seat]
    const current = table.phase === 'hand' && table.seat === seat
    button.hidden = place === undefined
    button.dataset.place = place
    button.toggleAttribute('aria-current', current)
    const text = current ? String(Math.ceil(remainingMs(table, Date.now()) / 1000)) : playerName(names, seat)
    const label = button.firstElementChild!
    if (label.textContent !== text) label.textContent = text
  })
  for (const choice of choices) {
    choice.setAttribute('aria-pressed', String(Number(choice.dataset.count) === seatCount))
  }
  group.hidden = !setup
  end.hidden = setup
  editNames.hidden = !setup
  hint.textContent = setup ? "Tap the Dealer's Seat to start" : 'Tap to pass the Turn'
}

function actionFor(target: Element): Action {
  const seat = target.closest<HTMLElement>('[data-seat]')
  if (seat) return { type: 'tapSeat', seat: Number(seat.dataset.seat) }
  const choice = target.closest<HTMLElement>('[data-count]')
  if (choice) return { type: 'chooseSeats', seatCount: choice.dataset.count === '3' ? 3 : 4 }
  if (target.closest('[data-end]')) return { type: 'endHand' }
  return { type: 'tapElsewhere' }
}

document.addEventListener('click', (event) => {
  const action = actionFor(event.target as Element)
  table = act(table, action, Date.now())
  if (action.type === 'chooseSeats') saveSeatCount(storage, table.settings.seatCount)
  render()
})

setInterval(render, 100)
render()
