import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import { serve } from '../serve.mjs'
import { check, summary } from './check.mjs'
import { path, input } from './route.mjs'
import { SEED } from '../dist/model.js'
const { server, url } = await serve()
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  console.log('Node ' + process.version + ' Chromium ' + browser.version() + ' seed=' + SEED)
  const p = await browser.newPage({ viewport: { width: 1152, height: 648 } })
  let errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (!r.ok()) errors.push(r.status())
  })
  await mkdir('reports', { recursive: true })
  const press = (k) => p.keyboard.press(k)
  const state = () => p.evaluate(() => window.review.state())
  const advance = (n) => p.evaluate((n) => window.review.frames(n), n)
  async function snap(name) {
    await p.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(1)))),
    )
    await p.screenshot({ path: 'reports/' + name + '.png' })
  }
  await p.goto(url + '/?frames')
  await p.waitForFunction(() => !!window.review, null, { timeout: 5000 })
  check('B01', 0, 'boot', 'title', (await state()).phase)
  await snap('01-title')
  await p.mouse.click(500, 450)
  await snap('02-help')
  await press('Escape')
  await press('Enter')
  const initial = await state()
  check('B01', 0, 'Enter', ['play', 1, 22, 1], [initial.phase, initial.room, initial.x, initial.energy])
  await snap('03-start')
  await p.keyboard.down('ArrowRight')
  await advance(45)
  await press('Escape')
  const saved = await state()
  check('B02', 45, 'Escape', 'pause', saved.phase)
  await snap('04-pause')
  await press('x')
  check('B02', 45, 'wait paused 120', saved, await advance(120))
  await press('Escape')
  let a = await advance(9)
  check('B03', 54, 'fall', ['dead', 1], [a.phase, a.deaths])
  a = await advance(36)
  check('B03', 54, 'respawn +36', [22, 176, 1, 1], [a.x, a.y, a.energy, a.deaths])
  a = await advance(8 * 90)
  check('B04', a.ticks, 'hold right', ['loss', 9], [a.phase, a.deaths])
  await snap('05-loss')
  await p.keyboard.up('ArrowRight')
  await press('Enter')
  check('B04', 0, 'retry', initial, await state())
  await press('z')
  await press('x')
  a = await advance(15)
  check('B05', 15, 'X from ground', [77, 0, 1], [a.x, a.energy, a.uses])
  await press('r')
  check('B05', 0, 'R', initial, await state())
  let held = false,
    frame = 0
  const lengths = [189, 181, 164, 168, 151]
  for (let i = 0; i < 5; i++) {
    if (i) {
      check('B06', frame, 'gate lock', 42, a.arrival)
      a = await advance(42)
      check('B06', frame, 'gate +42', [0, 0, 22], [a.arrival, a.time, a.x])
    }
    let t = 1
    while (t <= lengths[i]) {
      const keys = input(i, t)
      if (i === 0 && t === 50) keys.dash = true
      if (held !== keys.right) {
        if (keys.right) await p.keyboard.down('ArrowRight')
        else await p.keyboard.up('ArrowRight')
        held = keys.right
      }
      if (keys.jump) await press('Space')
      if (keys.dash) await press('x')
      let n = 1
      while (t + n <= lengths[i]) {
        const next = input(i, t + n)
        if (
          next.right !== held ||
          next.jump ||
          next.dash ||
          path[i].some((row) => row[3] === t + n - 1) ||
          [49, 72].includes(t + n - 1)
        )
          break
        n++
      }
      console.log(JSON.stringify({ frame: frame + 1, room: i + 1, local: t, action: keys, steps: n }))
      a = await advance(n)
      frame += n
      t += n
      const landing = path[i].find((row) => row[3] === t - 1)
      if (landing)
        check(
          'B06',
          frame,
          'landing ' + (i + 1) + '-' + (t - 1),
          [i + 1, landing[4], landing[5], 1, path[i].indexOf(landing) + 1],
          [a.room, a.x, a.y, a.energy, a.ground],
        )
      if (t === 50 && i === 0) {
        await snap('06-dash')
      }
      if (t === 73 && i === 0)
        check('B06', frame, 'midair X ignored', [0, 1, 1], [a.energy, a.uses, a.breaks])
      if (t === 73 && i > 0) await snap(String(6 + i).padStart(2, '0') + '-stage' + (i + 1))
    }
  }
  await p.keyboard.up('ArrowRight')
  check('B07', frame, 'five gates', summary, a)
  await snap('11-win')
  await press('r')
  check('B07', 0, 'reset win', initial, await state())
  // Normal clock, no inspection API. Real RAF and keyboard must change the frame.
  await p.goto(url)
  await p.waitForSelector('canvas')
  await p.waitForTimeout(400)
  const pixels = () => p.evaluate(() => document.querySelector('canvas').toDataURL().length)
  await press('Enter')
  await p.waitForTimeout(180)
  const before = await pixels()
  await p.keyboard.down('ArrowRight')
  await p.waitForTimeout(250)
  await p.keyboard.up('ArrowRight')
  await press('Escape')
  await p.waitForTimeout(150)
  const after = await pixels()
  check(
    'B08',
    'RAF',
    'normal page, changed canvas, no browser errors',
    [true, true, []],
    [await p.evaluate(() => !window.review), before !== after, errors],
  )
} finally {
  await browser?.close()
  server.close()
}
