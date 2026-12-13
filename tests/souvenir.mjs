import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const url = process.env.TEST_URL || pathToFileURL('Porto Rosa.html').href
const offline = url.startsWith('file:')
const b = await chromium.launch({
  channel: 'chrome',
  args: ['--use-angle=metal', '--enable-gpu', '--autoplay-policy=no-user-gesture-required'],
})
mkdirSync('test-output', { recursive: true })
const errors = []
try {
  for (const [width, height] of [
    [1280, 800],
    [375, 812],
    [812, 375],
    [320, 568],
  ]) {
    const reduce = width !== 1280
    const p = await b.newPage({
      viewport: { width, height },
      offline,
      reducedMotion: reduce ? 'reduce' : 'no-preference',
      hasTouch: reduce,
    })
    p.setDefaultTimeout(9000)
    p.on('pageerror', (e) => errors.push(e.message))
    const requests = []
    p.on('request', (r) => {
      if (r.url().includes('rosa-selfie')) requests.push(r.url())
    })
    const click = (id) => p.locator('#' + id).click()
    const shot = (name) => p.screenshot({ path: 'test-output/' + name + '-' + width + '.png' })
    const inside = async (id) => {
      const box = await p.locator('#' + id).boundingBox()
      assert.ok(
        box && box.x >= -1 && box.y >= -1 && box.x + box.width <= width + 1 && box.y + box.height <= height + 1,
        JSON.stringify({ id, box, width, height }),
      )
    }
    await p.addInitScript(() => localStorage.setItem('porto-rosa.postmarks.1', '15'))
    await p.goto(url)
    await click('enter')
    if (await p.isHidden('#locations')) await click('places')
    await click('photo')
    assert.equal(await p.locator('#share,#cardLink,#cardUrl').count(), 0, 'No copy link UI')
    await click('print')
    await inside('savePostcard')
    assert.ok(await p.isHidden('#selfie'))
    await p.keyboard.press('Escape')
    assert.ok(await p.isVisible('#capture'))
    await click('exit')
    await click('places')
    await click('passport')
    await p.locator('#stamps button').last().click()
    if (width === 375) {
      const token = p.locator('#findToken')
      await token.waitFor({ state: 'visible' })
      const { x, y, width: w, height: h } = await token.boundingBox()
      await token.evaluate((el) => (el.style.pointerEvents = 'none'))
      await p.mouse.click(x + w / 2, y + h / 2)
    } else await click('findToken')
    await p.waitForSelector('#goldTicket:visible')
    assert.equal(requests.length, 0, 'no portrait download before opening the reward')
    assert.equal(await p.evaluate(() => document.activeElement.id), 'goldTicket')
    assert.equal((await p.locator('#confetti i').count()) > 0, !reduce)
    await p.waitForTimeout(reduce ? 50 : 620)
    await inside('goldTicket')
    await inside('closeSouvenir')
    const scan = async () => {
      const issues = await p.evaluate(async () =>
        (
          await window.axe.run('#souvenir', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })
        ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      )
      assert.deepEqual(issues, [])
    }
    await shot('ticket')
    await p.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
    await scan()
    await p.keyboard.press('Enter')
    await p.waitForSelector('#selfie[aria-pressed=true]')
    await p.waitForSelector('#postcardSheet canvas')
    await p.waitForTimeout(280)
    for (const id of ['selfie', 'scenery', 'savePostcard', 'postcardSheet', 'closeSouvenir']) await inside(id)
    if (!offline) assert.equal(requests.length, 1)
    await shot('selfie')
    await scan()
    const download = async (mode) => {
      const [file] = await Promise.all([p.waitForEvent('download'), click('savePostcard')])
      assert.match(file.suggestedFilename(), /Sunset Pier - Postcard\.png$/)
      const path = 'test-output/' + mode + '-' + width + '-card.png'
      await file.saveAs(path)
      const bytes = readFileSync(path)
      assert.equal(bytes.toString('ascii', 1, 4), 'PNG')
      assert.ok(bytes.readUInt32BE(16) >= width)
      return bytes
    }
    const selfie = await download('selfie')
    await click('scenery')
    const scenery = await download('scenery')
    assert.ok(!scenery.equals(selfie))
    await click('selfie')
    assert.ok(selfie.equals(await download('repeat')), 'portrait on the same captured frame')
    await p.keyboard.press('Escape')
    assert.ok(await p.isHidden('#souvenir'))
    assert.equal(await p.evaluate(() => document.activeElement.id), 'places')
    await p.keyboard.press('p')
    await click('print')
    await p.waitForSelector('#selfie[aria-pressed=true]')
    await click('closeSouvenir')
    assert.equal(await p.evaluate(() => document.activeElement.id), 'print')
    await p.close()
    console.log('Ticket, delayed portrait, scenery, PNG, keyboard and reopen', width, height)
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
