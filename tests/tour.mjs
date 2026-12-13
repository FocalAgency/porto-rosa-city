import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('test-output', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] })
const page = await browser.newPage({
  viewport: { width: 480, height: 312 },
  reducedMotion: 'reduce',
  offline: true,
})
const errors = []
page.on('pageerror', (m) => errors.push(m.message))
await page.goto(pathToFileURL('Porto Rosa.html').href)
await page.click('#enter')
await page.waitForSelector('body[data-ready]')
assert.ok(await page.isVisible('#locations'))
await page.click('#tour')
await page.click('#playback')
const frames = []
for (let i = 0; i < 16; i++) {
  await page.fill('#seek', String(Math.round(((i + 0.5) * 1000) / 16)))
  await page.waitForTimeout(135)
  frames.push(await page.locator('canvas').evaluate((e) => e.toDataURL('image/jpeg', 0.88)))
}
const contact = await browser.newPage({ viewport: { width: 1280, height: 832 } })
await contact.setContent(
  '<body style="margin:0;display:grid;grid-template-columns:repeat(4,320px)">' +
    frames.map((src) => '<img width="320" src="' + src + '">').join(''),
)
await contact.screenshot({ path: 'test-output/tour-contact.png' })
await browser.close()
assert.deepEqual(errors, [])
console.log('16 tour intervals rendered')
