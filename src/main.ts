import './style.css'
import { createAlert, phoneDevice } from './alert'
import { namesDialog } from './namesDialog'
import { loadPlayerNames, playerName, savePlayerNames } from './playerNames'
import { loadSeatCount, saveSeatCount } from './seatCount'
import { act, isPaused, newTable, remainingMs, seatWind, timeUp, type Action, type SeatCount } from './table'
import { loadTurnLength, parseTurnLength, presets, saveTurnLength } from './turnLength'
import { screenKeeper } from './wakeLock'

// Listed counterclockwise from the bottom edge, so the next Seat is mahjong order on screen.
const places: Record<SeatCount, string[]> = {
  3: ['bottom', 'right', 'left'],
  4: ['bottom', 'right', 'top', 'left'],
}

const storage = () => localStorage
let table = newTable(loadSeatCount(storage), loadTurnLength(storage))
const device = phoneDevice()
const alert = createAlert(device)
const names = loadPlayerNames(storage)
const keepAwake = screenKeeper({
  wakeLock: navigator.wakeLock,
  visible: () => document.visibilityState === 'visible',
})

const app = document.querySelector<HTMLElement>('#app')!
app.innerHTML = `
  <button type="button" class="corner" data-end>End Hand</button>
  <button type="button" class="corner" data-names>Names</button>
  ${places[4]
    .map((_, seat) => `<button type="button" class="seat" data-seat="${seat}"><span class="label"><small></small><span></span></span></button>`)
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
    <button type="button" class="pause"></button>
  </div>
`

const seats = [...app.querySelectorAll<HTMLButtonElement>('[data-seat]')]
const choices = [...app.querySelectorAll<HTMLButtonElement>('[data-count]')]
const group = app.querySelector<HTMLElement>('.choices')!
const hint = app.querySelector<HTMLElement>('p')!
const end = app.querySelector<HTMLButtonElement>('[data-end]')!
const pause = app.querySelector<HTMLButtonElement>('.pause')!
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
const editNames = app.querySelector<HTMLButtonElement>('[data-names]')!
const openNames = namesDialog(names, () => {
  savePlayerNames(storage, names)
  render()
})
editNames.addEventListener('click', () => openNames(table.settings.seatCount))

function render() {
  const { seatCount } = table.settings
  const setup = table.phase === 'setup'
  const paused = isPaused(table)
  seats.forEach((button, seat) => {
    const place = places[seatCount][seat]
    const current = table.phase === 'hand' && table.seat === seat
    button.hidden = place === undefined
    button.dataset.place = place
    button.toggleAttribute('aria-current', current)
    const text = current ? String(Math.ceil(remainingMs(table, Date.now()) / 1000)) : playerName(names, seat, seatCount)
    const [wind, value] = button.firstElementChild!.children
    const windText = seatWind(table, seat)
    if (wind.textContent !== windText) wind.textContent = windText
    if (value.textContent !== text) value.textContent = text
    value.toggleAttribute('data-long', current && text.length > 2)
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
  app.toggleAttribute('data-paused', paused)
  pause.hidden = setup
  const pauseLabel = paused ? 'Resume' : 'Pause'
  if (pause.textContent !== pauseLabel) pause.textContent = pauseLabel
  pause.dataset.action = paused ? 'resume' : 'pause'
  hint.textContent = setup ? "Tap the Dealer's Seat to start" : paused ? 'Paused' : "Tap here to pass the Turn. On a Call, tap the caller's Seat"
  const up = timeUp(table, Date.now())
  document.documentElement.toggleAttribute('data-time-up', up)
  alert(up)
  editNames.hidden = !setup
}

function actionFor(target: Element): Action {
  const seat = target.closest<HTMLElement>('[data-seat]')
  if (seat) return { type: 'tapSeat', seat: Number(seat.dataset.seat) }
  const choice = target.closest<HTMLElement>('[data-count]')
  if (choice) return { type: 'chooseSeats', seatCount: choice.dataset.count === '3' ? 3 : 4 }
  if (target.closest('[data-end]')) return { type: 'endHand' }
  const toggle = target.closest<HTMLElement>('.pause')
  if (toggle) return { type: toggle.dataset.action === 'resume' ? 'resume' : 'pause' }
  return { type: 'tapElsewhere' }
}

document.addEventListener('click', (event) => {
  device.unlock()
  const preset = (event.target as Element).closest<HTMLElement>('[data-seconds]')
  if (preset) return chooseTurnLength(Number(preset.dataset.seconds))
  const action = actionFor(event.target as Element)
  if (action.type === 'tapSeat' && custom.hasAttribute('aria-invalid')) return
  table = act(table, action, Date.now())
  if (action.type === 'chooseSeats') saveSeatCount(storage, table.settings.seatCount)
  render()
  keepAwake(table.phase === 'hand')
})

document.addEventListener('visibilitychange', () => keepAwake(table.phase === 'hand'))

if (import.meta.env.PROD) navigator.serviceWorker?.register(`${import.meta.env.BASE_URL}sw.js`)

setInterval(render, 100)
showCustom()
render()
