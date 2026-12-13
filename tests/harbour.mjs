import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] })
try {
  const page = await browser.newPage({ offline: true, viewport: { width: 1366, height: 844 } })
  await page.goto(pathToFileURL('Porto Rosa.html').href)
  await page.waitForSelector('#enter')
  const snapshot = () =>
    page.evaluate(() =>
      ['.beam', '.ripple', '.soar', '.pulse', '.sun-disc', '.title-sheen'].map((s) => {
        const style = getComputedStyle(document.querySelector('#entry ' + s))
        return [style.opacity, style.transform].join()
      }),
    )
  // The lettering holds still between passes. Sample a sweep even on a slow GPU.
  await page.locator('.title-sheen').evaluate((node) => {
    node.getAnimations()[0].currentTime = 380
  })
  const a = await snapshot()
  const frame = await page.screenshot()
  await page.waitForTimeout(950)
  const b = await snapshot()
  const frame2 = await page.screenshot()
  assert.notDeepEqual(frame, frame2)
  for (let i = 0; i < a.length; i++) assert.notEqual(a[i], b[i])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(
    await page.evaluate(() => document.querySelector('#entry').getAnimations({ subtree: true }).length),
    0,
  )
  await page.click('#enter')
  await page.waitForSelector('#entry', { state: 'detached' })
  assert.ok(await page.isVisible('#autoLight'))
  console.log(
    'Sunset, lettering, beacon, water and sky animate, respect reduced motion, and leave the scene on entry.',
  )
} finally {
  await browser.close()
}
