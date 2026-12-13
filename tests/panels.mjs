import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('test-output', { recursive: true })
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] })
const p = await b.newPage({
  viewport: { width: 320, height: 568 },
  reducedMotion: 'reduce',
  hasTouch: true,
  offline: true,
})
try {
  await p.goto(pathToFileURL('Porto Rosa.html').href)
  await p.tap('#enter')
  await p.waitForSelector('body[data-ready]')
  assert.equal(await p.getAttribute('#places', 'aria-expanded'), 'true')
  assert.ok(await p.isVisible('#locations'))
  const repo = p.getByRole('link', { name: 'Star Porto Rosa on GitHub' })
  assert.equal(await repo.count(), 1, 'Expected a labelled GitHub link')
  assert.equal(await repo.getAttribute('href'), 'https://github.com/FocalAgency/porto-rosa-city')
  assert.equal(await repo.getAttribute('target'), '_blank')
  assert.match(await repo.getAttribute('rel'), /noopener/)
  assert.ok(await repo.locator('svg').isVisible())
  assert.equal(await p.getAttribute('#autoLight', 'aria-expanded'), 'false')
  assert.ok(await p.isHidden('#timeOptions'))
  await p.tap('#autoLight')
  assert.ok(await p.isHidden('#locations'))
  assert.ok(await p.isVisible('#timeOptions'))
  await p.keyboard.press('Escape')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'autoLight')
  await p.keyboard.press('Enter')
  await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'lightAuto')
  await p.keyboard.press('Escape')
  await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'github')
  for (const [width, height] of [
    [320, 568],
    [375, 620],
    [430, 740],
    [431, 740],
    [812, 375],
    [480, 312],
    [585, 284],
    [396, 836],
    [1200, 780],
  ]) {
    await p.setViewportSize({ width, height })
    await p.tap('#autoLight')
    assert.equal(await p.getAttribute('#autoLight', 'aria-expanded'), 'true')
    const panel = await p.locator('#timeOptions').boundingBox()
    assert.ok(panel.x >= 0 && panel.y + panel.height <= height, 'Time picker fits ' + width)
    await p.tap('#light0')
    assert.equal(await p.getAttribute('#autoLight', 'aria-expanded'), 'false')
    assert.equal(await p.textContent('#autoLight span'), 'Daylight')
    assert.equal(await p.getAttribute('#light0', 'aria-pressed'), 'true')
    await p.tap('#places')
    const overlaps = await p.evaluate(() => {
      const rect = (id) => document.getElementById(id).getBoundingClientRect()
      const covers = (a, b) => a.right > b.left && a.bottom > b.top && b.right > a.left && b.bottom > a.top
      return (
        covers(rect('locations'), rect('home')) ||
        covers(rect('places'), rect('autoLight')) ||
        covers(rect('autoLight'), rect('github')) ||
        rect('github').right > innerWidth ||
        rect('github').width < 36 ||
        rect('github').height < 36
      )
    })
    assert.equal(overlaps, false, 'Clashing menu controls at ' + width)
    await p.tap('#options')
    await p.tap('#back')
    await p.tap('#view7')
    await p.tap('#places')
    await p.tap('#tour')
    await p.tap('#places')
    await p.tap('#places')
    await p.tap('#playback')
    await p.keyboard.press('Escape')
    assert.equal(await p.evaluate(() => document.activeElement.id), 'places')
    console.log('Panel and keyboard check', width)
  }
  await p.tap('#places')
  await p.tap('#tour')
  await p.tap('#autoLight')
  assert.ok(await p.isHidden('#progress'))
  await p.touchscreen.tap(520, 490)
  assert.ok(await p.isHidden('#timeOptions'))
  assert.ok(await p.isVisible('#progress'), 'Closing time picker interrupted tour')
  await p.tap('#places')
  await p.touchscreen.tap(520, 490)
  assert.ok(await p.isVisible('#progress'), 'Dismissing menu interrupted tour')
  assert.equal(await p.isVisible('#locations'), false)
  await p.setViewportSize({ width: 375, height: 740 })
  await p.tap('#places')
  await p.touchscreen.tap(340, 610)
  assert.ok(await p.isVisible('#progress'), 'Touch landed on the reset control as it reappeared')
  await p.tap('#end')
  await p.tap('#places')
  await p.tap('#options')
  await p.tap('#hide')
  await p.touchscreen.tap(160, 440)
  assert.equal(await p.isVisible('#places'), true)
  console.log('Outside tap, tour, hide and restore verified')
} finally {
  await b.close()
}
