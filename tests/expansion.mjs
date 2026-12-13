import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const b = await chromium.launch({
  channel: 'chrome',
  args: ['--use-angle=metal', '--enable-gpu', '--autoplay-policy=no-user-gesture-required'],
})
const base = process.env.TEST_URL || pathToFileURL('Porto Rosa.html').href
const offline = base.startsWith('file:')
const errors = []
mkdirSync('test-output', { recursive: true })
try {
  const ctx = await b.newContext({ viewport: { width: 1180, height: 780 }, reducedMotion: 'reduce', offline })
  await ctx.addInitScript(() => {
    const Audio = window.AudioContext
    window.audioScopes = []
    window.buses = []
    window.reverb = []
    window.AudioContext = class extends Audio {
      constructor(...args) {
        super(...args)
        const analyser = this.createAnalyser()
        const connect = AudioNode.prototype.connect
        const destination = this.destination
        AudioNode.prototype.connect = function (out, ...rest) {
          if (out === destination) connect.call(this, analyser)
          if (out instanceof DynamicsCompressorNode) window.buses.push(this.gain)
          if (this instanceof ConvolverNode) {
            const split = this.context.createChannelSplitter(2)
            connect.call(this, split)
            for (const i of [0, 1]) {
              const channel = this.context.createAnalyser()
              split.connect(channel, i)
              window.reverb.push(channel)
            }
          }
          return connect.call(this, out, ...rest)
        }
        window.audioScopes.push({ ctx: this, analyser })
      }
    }
  })
  const p = await ctx.newPage()
  p.setDefaultTimeout(13000)
  p.on('pageerror', (e) => errors.push(e.message))
  const click = (id) => p.click('#' + id)
  const shot = async (name) => {
    await p.waitForTimeout(250)
    await p.screenshot({ path: 'test-output/expansion-' + name + '.jpg', quality: 88 })
  }
  await p.goto(base)
  await p.waitForFunction(() => document.querySelector('#airplay').currentTime > 0.15)
  assert.equal(await p.evaluate(() => window.audioScopes.length), 1)
  assert.equal(await p.getAttribute('#tune', 'aria-pressed'), 'true')
  assert.equal(await p.innerText('#onAir'), 'On air')
  const meter = () =>
    p.evaluate(() => {
      const { ctx, analyser } = window.audioScopes[0]
      const data = new Float32Array(analyser.fftSize)
      analyser.getFloatTimeDomainData(data)
      return {
        track: document.querySelector('#airplay').currentTime,
        count: window.audioScopes.length,
        state: ctx.state,
        peak: Math.max(...data),
        time: ctx.currentTime,
      }
    })
  await p.waitForSelector('#enter:visible')
  await shot('tuned')
  assert.equal(await p.inputValue('#music'), '40')
  await p.waitForFunction(() => window.buses.some((g) => Math.abs(g.value - 0.4) < 0.01))
  async function checkReverb(label, index, level) {
    assert.equal(await p.evaluate(() => window.reverb.length), index + 2)
    const mix = await p.evaluate((start) => {
      const [left, right] = window.reverb.slice(start, start + 2).map((node) => {
        const data = new Float32Array(node.fftSize)
        node.getFloatTimeDomainData(data)
        return data
      })
      return {
        levels: window.buses.map((g) => g.value),
        left: Math.max(...left),
        right: Math.max(...right),
        width: Math.max(...left.map((x, i) => Math.abs(x - right[i]))),
      }
    }, index)
    assert.ok(mix.levels.some((v) => Math.abs(v - level) < 0.01))
    assert.ok(mix.left > 0.00001 && mix.right > 0.00001 && mix.width > 0.00001, JSON.stringify(mix))
    console.log(label, 'levels and stereo reflections', mix)
  }
  await checkReverb('Music', 0, 0.4)
  const before = await meter()
  assert.ok(before.peak > 0.0001, JSON.stringify(before))
  await click('enter')
  await click('sound')
  await shot('sound')
  const after = await meter()
  assert.equal(after.count, 1)
  assert.ok(after.track > before.track && before.track > 0)
  assert.ok(after.time > before.time && after.peak > 0.0001)
  console.log('Radio continuous from entry to city', before, after)
  await click('listen')
  await p.waitForFunction(() => window.audioScopes[0].ctx.state === 'suspended')
  await click('listen')
  assert.equal(await p.locator('input[type=file], #chooseTrack, #loadSong, #resetSong, #ambience').count(), 0)
  await p.waitForFunction(() => window.audioScopes[0].ctx.state === 'running')
  await click('station')
  assert.equal(await p.inputValue('#music'), '0')
  await p.waitForTimeout(1200)
  assert.ok((await meter()).peak > 0.0001, 'city remains audible with music off')
  await checkReverb('City', 2, 0.25)
  await p.locator('#music').focus()
  await p.keyboard.press('ArrowRight')
  await p.waitForSelector('#station[aria-pressed="true"]')
  assert.equal(await p.textContent('#tunerState'), 'On air')
  assert.ok(await p.evaluate(() => !document.querySelector('#airplay').paused))
  await p.fill('#music', '46')
  await click('listen')
  await click('listen')
  assert.equal(await p.inputValue('#music'), '46')
  await click('listen')
  await click('radioBack')
  console.log('Mute, 25% ambience and independent FM controls verified')
  await click('districtTab')
  for (let i = 8; i < 13; i++) {
    if (i !== 8) await click('places')
    await click('view' + i)
    await shot(i)
  }
  await click('autoLight')
  await p.selectOption('#weather', '3')
  await p.fill('#localHour', '1185')
  await shot('clock')
  assert.equal(await p.innerText('#hourLabel'), '19:45')
  await click('autoLight')
  await p.keyboard.press('p')
  assert.equal(await p.locator('#share, #cardLink').count(), 0)
  await shot('card')
  // Existing postcards can still be opened after removal of the copy control.
  const url = '#rosa=1,-309,4,-115,30,45,75,43,70,81234,3,60,-2'
  await p.goto('about:blank')
  await p.goto(base + url)
  await click('enter')
  assert.ok(await p.isHidden('#locations'))
  assert.equal(await p.inputValue('#localHour'), '1185')
  assert.equal(await p.inputValue('#weather'), '3')
  assert.equal(await p.getAttribute('#motion', 'aria-label'), 'Animate city (Space)')
  await shot('replay')
  console.log('Postcard replay', url)
  await click('autoLight')
  await p.selectOption('#weather', '1')
  await click('light0')
  await p.setViewportSize({ width: 320, height: 568 })
  for (let i = 0; i < 5; i++) {
    await click('places')
    await click('passport')
    await p.locator('#stamps button').nth(i).click()
    const token = p.locator('#findToken')
    await token.waitFor({ state: 'visible' })
    const box = await token.boundingBox()
    assert.ok(box.x >= 0 && box.y >= 0 && box.x + 44 <= 320 && box.y + 44 <= 568, JSON.stringify({ i, box }))
    await shot('hint' + i)
    if (i === 0) {
      await p.keyboard.press('Space')
      await token.focus()
      await p.waitForTimeout(300)
      assert.equal(await p.evaluate(() => document.activeElement.id), 'findToken')
      await p.keyboard.press('Enter')
    } else await token.click()
    assert.equal(await p.textContent('#count'), i + 1 + ' / 5')
  }
  assert.ok(await p.isVisible('#goldTicket'))
  await p.reload()
  await click('enter')
  assert.ok(await p.isHidden('#souvenir'))
  assert.equal(await p.textContent('#count'), '5 / 5')
  await click('places')
  await click('passport')
  await shot('book')
  await p.setViewportSize({ width: 1200, height: 800 })
  await p.waitForTimeout(350)
  await click('reward')
  await click('goldTicket')
  await p.waitForSelector('#selfie[aria-pressed=true]')
  const download = p.waitForEvent('download')
  await click('savePostcard')
  const card = await download
  assert.match(card.suggestedFilename(), /Postcard/)
  await card.saveAs('test-output/gold-postcard.png')
  console.log('Five postmarks on 320px, keyboard and saved progress verified')
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
