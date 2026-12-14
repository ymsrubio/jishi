#!/usr/bin/env node
// Builds nothing: run `npm run build` first. The in-app browser cannot register service workers.
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const port = 4199
const url = `http://localhost:${port}/jishi/`
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const profile = mkdtempSync(join(tmpdir(), 'jishi-verify-'))
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const up = () => fetch(url).then(() => true, () => false)
async function until(check, what) {
  for (let i = 0; i < 100; i++) {
    if (await check()) return
    await sleep(200)
  }
  throw new Error(`timed out waiting for ${what}`)
}

if (await up()) throw new Error(`port ${port} is already in use`)
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort'])
const browser = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'])
try {
  const debug = await new Promise((resolve, reject) => {
    browser.stderr.on('data', (data) => {
      const found = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(data)
      if (found) resolve(found[1])
    })
    setTimeout(() => reject(new Error('Chrome did not start')), 15000)
  })
  await until(up, 'the preview server')
  const [page] = (await (await fetch(`http://127.0.0.1:${debug}/json/list`)).json()).filter((t) => t.type === 'page')
  const socket = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((resolve) => (socket.onopen = resolve))
  let id = 0
  const waiting = new Map()
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    waiting.get(message.id)?.(message.result)
  }
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      waiting.set(++id, resolve)
      socket.send(JSON.stringify({ id, method, params }))
    })
  const read = async (expression) =>
    (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }))?.result?.value
  const seats = () => read(`document.querySelectorAll('[data-seat]').length`)

  await send('Page.navigate', { url })
  await until(async () => (await seats()) === 4, 'the first load')
  await until(() => read(`navigator.serviceWorker.getRegistration().then((r) => r?.active?.state === 'activated')`), 'the service worker')
  server.kill()
  await until(async () => !(await up()), 'the server to stop')
  await read(`window.__old = true`)
  await send('Page.reload')
  await until(async () => !(await read(`window.__old === true`)) && (await seats()) === 4, 'the offline reload')
  console.log('OK offline reload shows the four Seats with the server stopped')
} catch (error) {
  console.log(`FAIL ${error.message}`)
  process.exitCode = 1
} finally {
  server.kill()
  browser.kill()
  await sleep(500)
  rmSync(profile, { recursive: true, force: true })
}
