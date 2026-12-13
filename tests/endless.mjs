import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { selectSubject } from './subjects.mjs'
import { frames } from '../src/frames.ts'

mkdirSync('test-output', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] })
const page = await browser.newPage({
  viewport: { width: 1280, height: 800 },
  offline: true,
  reducedMotion: 'reduce',
})
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 200))
})
const shot = (name) => page.screenshot({ path: 'test-output/ride-' + name + '.png' })

// Seek the production WebAssembly paths while paused. Read the actual WebGL
// camera transform without exposing debug controls in the playable file.
await page.addInitScript(() => {
  const wasm = WebAssembly.instantiate
  WebAssembly.instantiate = async (...args) => {
    const { module, instance } = await wasm(...args)
    const sim = instance.exports
    return { module, instance: { exports: { ...sim, sample: (t) => sim.sample(window.tripTime ?? t) } } }
  }
  const gl = WebGL2RenderingContext.prototype
  const get = gl.getUniformLocation,
    set = gl.uniformMatrix4fv
  const views = new WeakSet()
  gl.getUniformLocation = function (program, key) {
    const loc = get.call(this, program, key)
    if (key === 'viewMatrix' && loc) views.add(loc)
    return loc
  }
  gl.uniformMatrix4fv = function (loc, transpose, m, ...args) {
    if (views.has(loc) && m[6] > 0.2) {
      const pos = (i) => -m[i] * m[12] - m[i + 1] * m[13] - m[i + 2] * (m[14] + 800)
      window.focusPoint = [pos(0), pos(4), pos(8)]
    }
    return set.call(this, loc, transpose, m, ...args)
  }
})
async function checkFocus(x, z, tolerance = 0.12) {
  await page
    .waitForFunction(
      ([x, z, tolerance]) => {
        const p = window.focusPoint
        return p && Math.abs(p[0] - x) < tolerance && Math.abs(p[2] - z) < tolerance
      },
      [x, z, tolerance],
      { timeout: 3300 },
    )
    .catch(async (e) => {
      console.log('Wanted', x, z, 'got', await page.evaluate(() => window.focusPoint), errors)
      throw e
    })
}
const [cx, , cz, az, , extent] = frames[0]
async function pan(dx, dz) {
  const a = (az * Math.PI) / 180,
    step = extent * 0.058
  const left = Math.round((dx * Math.cos(a) - dz * Math.sin(a)) / step)
  const down = Math.round((dx * Math.sin(a) + dz * Math.cos(a)) / step)
  await page.evaluate(
    ([left, down]) => {
      // Interleave the two screen axes to travel straight along the coast.
      const steps = Math.max(Math.abs(left), Math.abs(down))
      for (let i = 1; i <= steps; i++)
        for (const [n, key] of [
          [left, left > 0 ? 'd' : 'a'],
          [down, down > 0 ? 's' : 'w'],
        ])
          if (Math.round((n * i) / steps) !== Math.round((n * (i - 1)) / steps))
            document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
    },
    [left, down],
  )
  await checkFocus(cx + dx, cz + dz, 6)
}
try {
  for (const [direction, subject] of [
    [1, 'taxi'],
    [-1, 'westbound'],
  ]) {
    await page.goto(pathToFileURL('Porto Rosa.html').href)
    await page.click('#enter')
    await page.waitForSelector('body[data-ready]')
    await page.click('#places')
    await checkFocus(cx, cz)
    // The westbound taxi starts behind a hotel from the postcard angle.
    const tilt = direction < 0 ? 8 : 0
    for (let i = 0; i < tilt; i++) await page.keyboard.press('ArrowUp')
    const offset = await selectSubject(page, subject, tilt * 5)
    await checkFocus(offset, 2.2 * direction)
    // One frame at each sample is enough for exact absolute-time sampling.
    assert.ok(await page.isVisible('#hint'))
    await page.click('#places')
    await page.click('#motion')
    assert.ok(await page.isHidden('#hint'), 'Play guidance remained after the ride started')
    for (const t of [17, 17.5, 17.8, 18, 18.3, 19, 19.5, 20, 36, 66, 135, 318]) {
      await page.evaluate((t) => {
        window.tripTime = t
      }, t)
      await checkFocus(offset + direction * 6.8 * t, 2.2 * direction)
      assert.equal(await page.textContent('#place'), 'Yellow taxi')
      if ([18, 36, 318].includes(t)) await shot(subject + '-' + t)
    }
    await page.click('#home')
    await checkFocus(cx, cz)
    console.log(subject, '2162 m and reset passed')
  }
  await page.goto(pathToFileURL('Porto Rosa.html').href)
  await page.click('#enter')
  await page.waitForSelector('body[data-ready]')
  await page.keyboard.press('h')
  for (const [x, z, name] of [
    [157, 2, 'east'],
    [-145, 0, 'west'],
    [50, 132, 'quay'],
    [-780, -32, 'beach'],
    [952, 0, 'boulevard'],
    [-2400, 1800, 'inland'],
  ]) {
    await page.keyboard.press('r')
    await checkFocus(cx, cz)
    await pan(x - cx, z - cz)
    await shot(name)
  }
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowDown')
  await page.keyboard.press('-')
  await page.waitForTimeout(250)
  await shot('low')
  await page.keyboard.press('r')
  await checkFocus(cx, cz)
  await shot('reset')
  assert.deepEqual(errors, [])
  console.log('Both seams, inner harbour, coast, inland pan, low orbit and reset passed')
} finally {
  await browser.close()
}
