import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const b = await chromium.launch({
  channel: 'chrome',
  args: ['--use-angle=metal', '--enable-gpu', '--autoplay-policy=no-user-gesture-required'],
})
const url = process.env.TEST_URL || pathToFileURL('Porto Rosa.html').href
mkdirSync('test-output', { recursive: true })
try {
  for (const [width, height] of [
    [1300, 820],
    [375, 812],
    [812, 375],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      offline: url.startsWith('file:'),
      hasTouch: width < 900,
    })
    await p.addInitScript(() => {
      const orig = WebAssembly.instantiate
      WebAssembly.instantiate = async (...args) => {
        await new Promise((resolve) => (window.unblock = resolve))
        return orig(...args)
      }
    })
    await p.goto(url, { waitUntil: 'domcontentloaded' })
    assert.ok(await p.isVisible('#entry'))
    const icon = await p.locator('link[rel="icon"]').evaluate(async (link) => {
      const image = new Image()
      image.src = link.href
      await image.decode()
      const c = document.createElement('canvas')
      c.width = c.height = 16
      const ctx = c.getContext('2d')
      ctx.drawImage(image, 0, 0, 16, 16)
      return [ctx.getImageData(0, 0, 1, 1).data[3], ctx.getImageData(8, 8, 1, 1).data[3]]
    })
    assert.deepEqual(icon, [0, 255])
    assert.equal(await p.locator('h1').innerText(), 'Porto Rosa')
    assert.equal(await p.locator('.wordmark').count(), 1)
    await p.waitForFunction(() => !!window.unblock)
    const cover = await p.locator('#cover').evaluate((img) => ({
      titleFirst: Boolean(
        document.querySelector('#welcomeRadio').compareDocumentPosition(img) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
      preview: getComputedStyle(document.querySelector('#entry')).backgroundImage !== 'none',
      size: [img.naturalWidth, img.naturalHeight],
      sourceLength: img.currentSrc.length,
    }))
    assert.ok(cover.titleFirst, 'Render the title and controls before parsing the full cover')
    assert.ok(cover.preview, 'Show a lightweight backdrop while the full cover loads')
    assert.deepEqual(cover.size, [1672, 941])
    assert.ok(cover.sourceLength < 1024 * 1024, 'Keep the encoded cover under 1 MiB')
    assert.ok(await p.isVisible('#harbour-light'))
    assert.ok(await p.locator('progress').evaluate((e) => e.value > 0 && e.value < 100))
    assert.ok(await p.isHidden('#enter'))
    assert.ok(await p.isVisible('#loading'))
    assert.equal(await p.locator('#star,.spark').count(), 0)
    assert.ok(await p.isVisible('#sunset'))
    assert.match(
      await p.locator('progress').evaluate((e) => getComputedStyle(e).getPropertyValue('--tide')),
      /linear-gradient/,
    )
    const titleCentred = async () => {
      const rect = await p.locator('#welcome').boundingBox()
      assert.ok(Math.abs(rect.x + rect.width / 2 - width / 2) < 2)
      assert.ok(Math.abs(rect.y + rect.height / 2 - height / 2) < 2)
    }
    await titleCentred()
    await p.keyboard.press('ArrowRight')
    await p.screenshot({ path: 'test-output/loading-' + width + '.png' })
    await p.evaluate(() => window.unblock())
    await p.waitForSelector('#enter:visible')
    await titleCentred()
    assert.ok(await p.locator('#world').evaluate((el) => el.inert))
    await p.screenshot({ path: 'test-output/start-' + width + '.png' })
    await p.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
    const violations = await p.evaluate(async () =>
      (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })).violations.map(
        (v) => v.id,
      ),
    )
    assert.deepEqual(violations, [])
    if (width > 900) await p.keyboard.press('Enter')
    else await p.tap('#enter')
    await p.waitForSelector('body[data-ready]')
    await p.waitForSelector('#entry', { state: 'hidden', timeout: 1700 })
    assert.ok(await p.isVisible('#places'))
    assert.ok(await p.isVisible('#locations'))
    assert.equal(await p.getAttribute('#places', 'aria-expanded'), 'true')
    await p.screenshot({ path: 'test-output/entered-' + width + '.png' })
    await p.close()
    console.log('Loaded and entered', width)
  }
  const fail = await b.newPage({ offline: url.startsWith('file:') })
  await fail.addInitScript(() => {
    if (sessionStorage.getItem('retry')) return
    sessionStorage.setItem('retry', 'true')
    WebAssembly.instantiate = async () => {
      throw new Error('test failure')
    }
  })
  await fail.goto(url)
  await fail.waitForSelector('#retry:visible')
  assert.ok(await fail.isHidden('#enter'))
  assert.equal(await fail.isVisible('#places'), false)
  await fail.click('#retry')
  await fail.click('#enter')
  await fail.waitForSelector('body[data-ready]')
  assert.ok(await fail.isVisible('#places'))
  assert.ok(await fail.isVisible('#locations'))
  console.log('Recovered from simulated load failure with retry')
} finally {
  await b.close()
}
