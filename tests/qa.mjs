import { selectSubject } from './subjects.mjs'
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { mkdirSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const dir = 'test-output'
mkdirSync(dir, { recursive: true })
const mac = existsSync('/Applications/Google Chrome.app')
const b = await chromium.launch(
  mac
    ? { channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] }
    : { args: ['--enable-unsafe-swiftshader'] },
)
const errors = []
const url = pathToFileURL('Porto Rosa.html').href
const pause = async (p) => {
  await p.waitForTimeout(mac ? 180 : 1100)
}
const shot = async (p, name) => {
  await pause(p)
  return p.screenshot({ path: dir + '/' + name + '.png' })
}
async function open(w, h, reduce = true) {
  const p = await b.newPage({
    viewport: { width: w, height: h },
    hasTouch: w < 1000,
    reducedMotion: reduce ? 'reduce' : 'no-preference',
    offline: true,
  })
  p.on('pageerror', (m) => errors.push(m.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 200))
  })
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  await p.goto(url)
  await p.click('#enter')
  await p.waitForSelector('[data-ready]', { timeout: 20000 })
  return p
}
async function scan(p) {
  await p.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  const a = await p.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag21a'] })
    return r.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])
  })
  if (a.length) errors.push(JSON.stringify(a))
  console.log('axe', JSON.stringify(a))
}
try {
  const p = await open(1440, 900)
  const paper = async (selector) => {
    const result = await p.locator(selector).evaluate((e) => {
      const s = getComputedStyle(e)
      return [s.backgroundColor, s.borderTopColor, s.backdropFilter, s.backgroundImage]
    })
    assert.deepEqual(result.slice(0, 3), ['rgb(255, 249, 234)', 'rgb(34, 36, 59)', 'none'], selector)
    assert.match(result[3], /paper-print|data:image\/svg\+xml/, selector)
  }
  const yellow = async (selector) =>
    assert.equal(
      await p.locator(selector).evaluate((e) => getComputedStyle(e).backgroundColor),
      'rgb(255, 202, 81)',
      selector,
    )
  assert.equal(await p.getAttribute('#lightAuto', 'aria-pressed'), 'true')
  assert.equal(await p.locator('.follow,#taxi,#boat,#gull,.dock').count(), 0)
  assert.equal(await p.locator('#locations button:is(#tour,#photo,#motion,#options)').count(), 4)
  assert.equal(await p.getAttribute('#places', 'aria-expanded'), 'true')
  assert.ok(await p.isVisible('#tour'))
  for (const surface of ['.location', '#locations', '.day', '.zoom']) await paper(surface)
  for (const action of ['#tour', '#view0', '#autoLight']) await yellow(action)
  await shot(p, 'desktop-menu')
  await p.click('#options')
  const activity = p.getByLabel('Street activity')
  assert.equal(await activity.inputValue(), '60')
  // With motion paused, returning to 60% should reproduce the initial traffic.
  const street = async () => {
    await pause(p)
    return p.screenshot({ clip: { x: 450, y: 310, width: 730, height: 510 } })
  }
  const initial = await street()
  await activity.fill('100')
  assert.ok(!(await street()).equals(initial))
  await activity.fill('60')
  assert.ok((await street()).equals(initial))
  await p.click('#back')
  await scan(p)
  await p.keyboard.press('Escape')
  assert.ok(await p.locator('#places').evaluate((e) => e === document.activeElement))
  assert.equal(await p.getAttribute('#places', 'aria-expanded'), 'false')
  const day = await shot(p, 'day')
  await scan(p)
  await p.click('#autoLight')
  await yellow('#lightAuto')
  await scan(p)
  await p.click('#light2')
  assert.ok(await p.isHidden('#timeOptions'))
  assert.equal(await p.textContent('#autoLight span'), 'Night')
  assert.equal(await p.getAttribute('#lightAuto', 'aria-pressed'), 'false')
  assert.ok(!(await shot(p, 'night')).equals(day))
  await p.click('#autoLight')
  await yellow('#light2')
  await p.click('#light1')
  await shot(p, 'sunset')
  await p.click('#autoLight')
  await p.click('#light0')
  await p.click('#autoLight')
  await p.click('#lightAuto')
  assert.equal(await p.getAttribute('#lightAuto', 'aria-pressed'), 'true')
  for (let i = 1; i < 8; i++) {
    await p.click('#places')
    await p.click('#view' + i)
    await shot(p, 'view' + i)
  }
  await p.click('#home')
  await p.click('#places')
  await p.click('#tour')
  assert.ok(await p.isHidden('#locations'))
  await shot(p, 'tour-desktop')
  await paper('#progress')
  await yellow('#playback')
  for (const i of [245, 477, 845]) {
    await p.locator('#seek').fill(String(i))
  }
  await p.click('#speed')
  await p.click('#playback')
  await p.click('#end')
  for (const id of ['gull', 'taxi', 'boat']) {
    await p.click('#home')
    await selectSubject(p, id)
    await shot(p, id)
  }
  await p.click('#home')
  await p.click('#in')
  await p.click('#out')
  await p.click('#places')
  await p.click('#options')
  await paper('#locations')
  await shot(p, 'settings-desktop')
  await scan(p)
  await p.locator('#activity').fill('35')
  await p.selectOption('#quality', '0')
  await p.keyboard.press('Escape')
  await p.click('#places')
  await p.click('#photo')
  await paper('#capture')
  await yellow('#save')
  await shot(p, 'photo-desktop')
  const download = p.waitForEvent('download')
  await p.click('#save')
  await (await download).saveAs(dir + '/camera.png')
  await p.click('#exit')
  await p.keyboard.press('h')
  const still = await shot(p, 'clear')
  await p.keyboard.press('ArrowRight')
  assert.notDeepEqual(await shot(p, 'orbit'), still)
  await p.keyboard.press('Escape')
  await p.click('#places')
  await p.click('#motion')
  await p.waitForTimeout(500)
  const t = await shot(p, 'moving')
  assert.notDeepEqual(await shot(p, 'moving2'), t)
  console.log('offline desktop, views, tour, direct subject clicks, camera, motion and keyboard checked')
  await p.close()
  for (const [w, h] of [
    [768, 1024],
    [375, 812],
    [320, 568],
  ]) {
    const phone = await open(w, h)
    assert.ok(await phone.isVisible('#locations'))
    await shot(phone, 'places-' + w)
    await phone.tap('#places')
    assert.ok(await phone.isHidden('#locations'))
    const orig = await shot(phone, 'mobile-' + w)
    await phone.tap('#places')
    await phone.tap('#view4')
    await shot(phone, 'beach-' + w)
    await phone.tap('#home')
    await phone.tap('#places')
    await phone.tap('#options')
    assert.equal(await phone.getByLabel('Street activity').inputValue(), '60')
    await shot(phone, 'settings-' + w)
    await phone.keyboard.press('Escape')
    await phone.tap('#places')
    await phone.tap('#tour')
    await shot(phone, 'tour-' + w)
    await phone.tap('#end')
    await phone.tap('#home')
    const c = await phone.context().newCDPSession(phone)
    const a = (type, touchPoints) => c.send('Input.dispatchTouchEvent', { type, touchPoints })
    await a('touchStart', [
      { x: 110, y: 250 },
      { x: 230, y: 250 },
    ])
    for (let j = 0; j < 6; j++)
      await a('touchMove', [
        { x: 110 - j * 9, y: 250 },
        { x: 230 + j * 10, y: 250 },
      ])
    await a('touchEnd', [])
    assert.notDeepEqual(await shot(phone, 'pinch-' + w), orig)
    await phone.tap('#home')
    await a('touchStart', [{ x: 106, y: 275 }])
    await a('touchMove', [{ x: 197, y: 304 }])
    await a('touchEnd', [])
    assert.notDeepEqual(await shot(phone, 'drag-' + w), orig)
    console.log('mobile', w, 'checked')
    await phone.close()
  }
  const live = await open(1240, 780, false)
  const time = await live.evaluate(
    () =>
      new Promise((resolve) => {
        let n = 0,
          t = performance.now()
        function go() {
          if (++n >= 70) resolve(performance.now() - t)
          else requestAnimationFrame(go)
        }
        go()
      }),
  )
  console.log('Browser frames per second', Math.round(69000 / time))
  assert.ok(await live.isVisible('#locations'))
  await live.click('#tour')
  await live.waitForTimeout(1400)
  assert.ok(Number(await live.locator('#seek').inputValue()) > 0)
  await live.mouse.move(650, 300)
  await live.mouse.down()
  await live.mouse.move(710, 345, { steps: 6 })
  await live.mouse.up()
  assert.ok(await live.isHidden('#progress'))
  await live.close()
} finally {
  await b.close()
  console.log('errors', errors)
  assert.equal(errors.length, 0)
}
