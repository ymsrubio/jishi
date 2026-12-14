import './style.css'
import { loadSeatCount, saveSeatCount } from './seatCount'
import { loadTurnLength, parseTurnLength, presets, saveTurnLength } from './turnLength'
import { act, newTable, remainingMs, type Action, type SeatCount } from './table'

// Listed counterclockwise from the bottom edge, so the next Seat is mahjong order on screen.
const places: Record<SeatCount, string[]> = {
  3: ['bottom', 'right', 'left'],
  4: ['bottom', 'right', 'top', 'left'],
}

const storage = () => localStorage
let table = newTable(loadSeatCount(storage), loadTurnLength(storage))

const app = document.querySelector<HTMLElement>('#app')!
app.innerHTML = `
  <button type="button" class="end" data-end>End Hand</button>
  ${places[4]
    .map((_, seat) => `<button type="button" class="seat" data-seat="${seat}"><span></span></button>`)
    .join('')}
  <div class="center">
    <div class="choices" role="group" aria-label="Number of Seats">
      <button type="button" data-count="3">3 Seats</button>
      <button type="button" data-count="4">4 Seats</button>
    </div>
    <form class="length" novalidate>
      <span id="length-name">Turn Length (seconds)</span>
      <div class="presets" role="group" aria-labelledby="length-name">
        ${presets.map((seconds) => `<button type="button" data-seconds="${seconds}">${seconds}</button>`).join('')}
      </div>
      <input type="text" inputmode="numeric" autocomplete="off" enterkeyhint="done"
        placeholder="Custom" aria-label="Custom Turn Length in seconds" aria-describedby="length-error" />
      <small id="length-error" role="alert"></small>
    </form>
    <p></p>
  </div>
`

const seats = [...app.querySelectorAll<HTMLButtonElement>('[data-seat]')]
const choices = [...app.querySelectorAll<HTMLButtonElement>('[data-count]')]
const group = app.querySelector<HTMLElement>('.choices')!
const hint = app.querySelector<HTMLElement>('p')!
const end = app.querySelector<HTMLButtonElement>('[data-end]')!
const length = app.querySelector<HTMLFormElement>('.length')!
const lengthChoices = [...length.querySelectorAll<HTMLButtonElement>('[data-seconds]')]
const custom = length.querySelector<HTMLInputElement>('input')!
const error = length.querySelector<HTMLElement>('[role="alert"]')!

function showCustom() {
  const { turnSeconds } = table.settings
  custom.value = presets.includes(turnSeconds) ? '' : String(turnSeconds)
  custom.removeAttribute('aria-invalid')
  error.textContent = ''
}

function chooseTurnLength(turnSeconds: number) {
  table = act(table, { type: 'chooseTurnLength', turnSeconds }, Date.now())
  saveTurnLength(storage, turnSeconds)
  showCustom()
  render()
}

custom.addEventListener('change', () => {
  if (custom.value.trim() === '') return showCustom()
  const turnSeconds = parseTurnLength(custom.value)
  if (turnSeconds !== null) return chooseTurnLength(turnSeconds)
  custom.setAttribute('aria-invalid', 'true')
  error.textContent = 'Use 1 to 600 whole seconds'
})

length.addEventListener('submit', (event) => {
  event.preventDefault()
  custom.blur()
})

function render() {
  const { seatCount } = table.settings
  const setup = table.phase === 'setup'
  seats.forEach((button, seat) => {
    const place = places[seatCount][seat]
    const current = table.phase === 'hand' && table.seat === seat
    button.hidden = place === undefined
    button.dataset.place = place
    button.toggleAttribute('aria-current', current)
    const text = current ? String(Math.ceil(remainingMs(table, Date.now()) / 1000)) : `Seat ${seat + 1}`
    const label = button.firstElementChild!
    if (label.textContent !== text) label.textContent = text
  })
  for (const choice of choices) {
    choice.setAttribute('aria-pressed', String(Number(choice.dataset.count) === seatCount))
  }
  for (const choice of lengthChoices) {
    choice.setAttribute('aria-pressed', String(Number(choice.dataset.seconds) === table.settings.turnSeconds))
  }
  group.hidden = !setup
  length.hidden = !setup
  end.hidden = setup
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
  const preset = (event.target as Element).closest<HTMLElement>('[data-seconds]')
  if (preset) return chooseTurnLength(Number(preset.dataset.seconds))
  const action = actionFor(event.target as Element)
  table = act(table, action, Date.now())
  if (action.type === 'chooseSeats') saveSeatCount(storage, table.settings.seatCount)
  render()
})

setInterval(render, 100)
showCustom()
render()
