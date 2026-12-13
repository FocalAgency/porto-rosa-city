import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const base = process.env.TEST_URL || pathToFileURL('Porto Rosa.html').href
const b = await chromium.launch({
  channel: 'chrome',
  args: ['--use-angle=metal', '--enable-gpu', '--autoplay-policy=no-user-gesture-required'],
})
const errors = []
mkdirSync('test-output', { recursive: true })
try {
  const p = await b.newPage({
    viewport: { width: 375, height: 812 },
    reducedMotion: 'reduce',
    hasTouch: true,
    offline: base.startsWith('file:'),
  })
  p.setDefaultTimeout(10000)
  p.on('pageerror', (e) => errors.push(e.message))
  const click = (id) => p.tap('#' + id)
  const player = () =>
    p.evaluate(() => {
      const a = document.querySelector('#airplay')
      return { playing: !a.paused, time: a.currentTime, duration: a.duration, loop: a.loop }
    })
  await p.goto(base)
  await p.waitForSelector('#enter:visible')
  assert.equal(await p.getAttribute('#tune', 'aria-pressed'), 'true')
  await p.waitForFunction(() => document.querySelector('#airplay').currentTime > 0.15)
  assert.equal(await p.textContent('#hourLabel'), '00:00')
  assert.equal(await p.inputValue('#localHour'), '0')
  assert.equal(await p.getAttribute('#localHour', 'aria-valuetext'), '00:00')
  const title = await player()
  await click('enter')
  await p.waitForFunction(() => document.querySelector('#airplay').currentTime > 0.2)
  const fm = await player()
  assert.ok(fm.time >= title.time)
  assert.ok(fm.playing && fm.duration > 238 && fm.duration < 240 && fm.loop)
  await click('sound')
  assert.equal(await p.getAttribute('#station', 'aria-pressed'), 'true')
  assert.equal(await p.inputValue('#music'), '40')
  assert.match(await p.innerText('#radio'), /Porto Rosa Keeps the Night/)
  await p.screenshot({ path: 'test-output/radio-mobile.png' })
  await p.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  const issues = await p.evaluate(async () =>
    (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })).violations.map(
      (v) => [v.id, v.nodes.map((n) => n.target)],
    ),
  )
  assert.deepEqual(issues, [])
  await p.evaluate(() => {
    const a = document.querySelector('#airplay')
    a.currentTime = a.duration - 0.35
  })
  await p.waitForFunction(() => {
    const a = document.querySelector('#airplay')
    return a.currentTime < 3 && !a.paused
  })
  await click('listen')
  assert.ok(!(await player()).playing)
  await click('listen')
  await p.waitForFunction(() => !document.querySelector('#airplay').paused)
  await p.reload()
  await p.waitForFunction(() => document.querySelector('#airplay').currentTime > 0.15)
  await click('tune')
  await click('enter')
  await click('sound')
  assert.ok(!(await player()).playing)
  assert.equal(await p.inputValue('#music'), '0')
  await click('station')
  assert.ok((await player()).playing)
  assert.equal(await p.inputValue('#music'), '40')
  await p.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function (...args) {
      HTMLMediaElement.prototype.play = play
      return Promise.reject(new DOMException('Unavailable', 'NotSupportedError'))
    }
  })
  for (const height of [375, 320]) {
    await p.setViewportSize({ width: 812, height })
    await p.reload()
    await p.waitForSelector('#radioStatus:visible')
    const box = await p.locator('#radioStatus').boundingBox()
    assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= 812 && box.y + box.height <= height)
    await click('tune')
    await p.waitForFunction(() => document.querySelector('#airplay').currentTime > 0.12)
    assert.ok(await p.isHidden('#radioStatus'))
  }
  // Require real browser activation. Pause loading at traffic setup so the
  // assertions prove the track advances before the world opens.
  const restricted = await chromium.launch({
    channel: 'chrome',
    args: ['--use-angle=metal', '--enable-gpu', '--autoplay-policy=document-user-activation-required'],
  })
  try {
    const blocked = await restricted.newPage({
      hasTouch: true,
      reducedMotion: 'reduce',
      offline: base.startsWith('file:'),
    })
    blocked.setDefaultTimeout(10000)
    blocked.on('pageerror', (e) => errors.push(e.message))
    await blocked.addInitScript(() => {
      const orig = WebAssembly.instantiate
      WebAssembly.instantiate = async (...args) => {
        await new Promise((resolve) => (window.finishTraffic = resolve))
        return orig(...args)
      }
    })
    for (const action of ['start', 'tap', 'keyboard', 'radio']) {
      await blocked.goto('about:blank')
      await blocked.goto(base)
      await blocked.waitForSelector('#enter:visible')
      assert.equal((await blocked.innerText('#enter')).trim(), 'Start')
      assert.equal(await blocked.getAttribute('#tune', 'aria-pressed'), 'false')
      assert.equal(await blocked.innerText('#onAir'), 'Play music')
      assert.ok(await blocked.isHidden('#radioStatus'))
      assert.ok(await blocked.evaluate(() => document.querySelector('#airplay').paused))
      if (action === 'tap') await blocked.touchscreen.tap(10, 10)
      if (action === 'keyboard') await blocked.keyboard.press('Enter')
      if (action === 'start') await blocked.tap('#enter')
      if (action === 'radio') await blocked.tap('#tune')
      await blocked.waitForFunction(
        () => window.finishTraffic && document.querySelector('#airplay').currentTime > 0.15,
      )
      assert.ok(await blocked.isVisible('#loading'))
      assert.ok(await blocked.isHidden('#enter'))
      assert.ok(await blocked.evaluate(() => document.querySelector('#world').inert))
      assert.equal(await blocked.innerText('#onAir'), 'On air')
      const pos = await blocked.evaluate(() => document.querySelector('#airplay').currentTime)
      if (action === 'radio') await blocked.tap('#tune')
      await blocked.evaluate(() => window.finishTraffic())
      if (['tap', 'radio'].includes(action)) await blocked.tap('#enter')
      await blocked.waitForSelector('body[data-ready]')
      if (action === 'radio') {
        assert.equal(await blocked.inputValue('#music'), '0')
        assert.ok(await blocked.evaluate(() => document.querySelector('#airplay').paused))
      } else {
        await blocked.waitForFunction((t) => document.querySelector('#airplay').currentTime > t, pos)
        assert.equal(await blocked.inputValue('#music'), '40')
      }
    }
  } finally {
    await restricted.close()
  }
  assert.deepEqual(errors, [])
  console.log('Autoplay, gesture fallback, loop, opt-out, master mute and retuning passed', fm)
} finally {
  await b.close()
}
