import { mkdir } from 'node:fs/promises'
await mkdir('reports', { recursive: true })
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'
let b = await chromium.launch()
console.log('Clean dev smoke • Node', process.version, '• Chromium', b.version())
try {
  for (const dir of ['starter', 'solution']) {
    const child = spawn('npm', ['run', 'dev'], {
      cwd: '../' + dir,
      detached: true,
      env: { ...process.env, PORT: '0' },
    })
    try {
      let url = await new Promise((resolve, reject) => {
        child.stdout.on('data', (chunk) => {
          const r = chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+/)
          if (r) resolve(r[0])
        })
        child.stderr.on('data', (err) => console.error(err.toString()))
        child.on('exit', () => reject(Error('unexpected exit')))
      })
      let p = await b.newPage({ viewport: { width: 1152, height: 648 } })
      let errors = []
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('response', (r) => {
        if (!r.ok()) errors.push(r.status())
      })
      await p.goto(url)
      await p.waitForSelector('canvas')
      await p.waitForTimeout(500)
      if (dir === 'solution') await p.keyboard.press('Enter')
      await p.waitForTimeout(160)
      const eyeX = () =>
        p.evaluate(() => {
          const ctx = document.querySelector('canvas').getContext('2d')
          const pixels = ctx.getImageData(0, 468, 240, 61).data
          const x = []
          for (let i = 0; i < pixels.length; i += 4)
            if (pixels[i] === 116 && pixels[i + 1] === 255 && pixels[i + 2] === 255)
              x.push((i / 4) % 240)
          return Math.min(...x)
        })
      const start = await eyeX()
      await p.keyboard.down('ArrowRight')
      await p.waitForTimeout(240)
      await p.keyboard.up('ArrowRight')
      await p.waitForTimeout(60)
      const end = await eyeX()
      await p.screenshot({ path: 'reports/' + dir + '-dev.png' })
      console.log(
        dir,
        'npm run dev, ArrowRight held 240ms • expected eye x increases within 240px, zero page/network errors • actual',
        start,
        end,
        JSON.stringify(errors),
      )
      assert.ok(start < end && end < 240)
      assert.deepEqual(errors, [])
      await p.close()
    } finally {
      process.kill(-child.pid, 'SIGTERM')
    }
  }
} finally {
  await b.close()
}
