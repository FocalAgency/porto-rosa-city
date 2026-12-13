import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { dayLength } from '../src/daylight.ts'
mkdirSync('test-output', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] })
try {
  const page = await browser.newPage({
    viewport: { width: 1120, height: 730 },
    offline: true,
    reducedMotion: 'no-preference',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(pathToFileURL('Porto Rosa.html').href)
  assert.equal(await page.textContent('#hourLabel'), '00:00')
  await page.click('#enter')
  await page.waitForSelector('#entry', { state: 'hidden' })
  assert.ok(await page.isVisible('#locations'))
  await page.click('#places')
  const started = Date.now()
  const angle = () =>
    page.evaluate(() => parseFloat(document.querySelector('#autoLight').style.getPropertyValue('--clock')))
  const samples = []
  for (const [t, name] of [
    [1, 'midnight'],
    [19, 'first-light'],
    [24, 'dawn'],
    [36, 'morning'],
    [53, 'afternoon'],
    [74, 'sunset'],
    [88, 'night'],
    [dayLength + 1, 'next-day'],
  ]) {
    const until = Math.max(0, started + t * 1000 - Date.now())
    await page.waitForTimeout(until)
    const light = await page.locator('canvas').evaluate((canvas) => {
      const c = document.createElement('canvas')
      c.width = 48
      c.height = 32
      const context = c.getContext('2d')
      context.drawImage(canvas, 0, 0, 48, 32)
      const data = context.getImageData(0, 0, 48, 32).data
      return Array.from([0, 1, 2], (channel) =>
        Math.round(data.reduce((sum, x, i) => sum + (i % 4 === channel ? x : 0), 0) / 1536),
      )
    })
    const position = await angle()
    await page.screenshot({ path: 'test-output/sky-' + name + '.png' })
    samples.push({ name, light, position })
    console.log(name, light, position)
  }
  assert.ok(samples[5].light[0] > samples[5].light[2])
  assert.ok(samples[0].light[0] < samples[3].light[0] * 0.62)
  assert.ok(samples[7].light.every((c, i) => Math.abs(c - samples[0].light[i]) < 10))
  assert.ok(samples[6].position > 285 && samples[7].position < 18)
  await page.click('#autoLight')
  await page.click('#light2')
  const held = await angle()
  await page.waitForTimeout(2900)
  assert.equal(await angle(), held)
  await page.click('#autoLight')
  await page.click('#lightAuto')
  await page.waitForTimeout(1300)
  assert.notEqual(await angle(), held)
  await page.click('#places')
  await page.click('#motion')
  const frozen = await angle()
  await page.waitForTimeout(1200)
  assert.equal(await angle(), frozen)
  assert.deepEqual(errors, [])
  console.log('Full cycle, fixed lighting, automatic resume and city pause passed')
} finally {
  await browser.close()
}
