import { test } from 'node:test'
import assert from 'node:assert/strict'
import { frames, names, tourPosition } from '../src/frames.ts'
import { cityHour, clockAt, clockText, weatherAt, encodeCard, readCard } from '../src/calendar.ts'
test('all five new districts appear on a looping tour without invalid views', () => {
  assert.equal(frames.length, 13)
  assert.equal(names.length, frames.length)
  assert.equal(new Set(names).size, names.length)
  for (let i = 0; i < frames.length; i++) assert.deepEqual(tourPosition(i / frames.length), frames[i])
  for (let i = 0; i < 1000; i++) assert.ok(tourPosition(i / 1000).every(Number.isFinite))
})
test('a full day runs from morning through midnight and dawn, exact manual times wrap', () => {
  assert.equal(cityHour(0), 9)
  assert.equal(cityHour(60), 0)
  assert.equal(cityHour(96), 9)
  assert.equal(clockText(0), '00:00')
  assert.equal(clockText(18.5), '18:30')
  for (let m = 0; m < 1440; m++) assert.ok(Math.abs(cityHour(clockAt(m / 60)) - m / 60) < 1e-8)
})
test('weather is seeded, continuous and repeats predictably on replay', () => {
  const a = Array.from({ length: 1921 }, (_, i) => weatherAt(i / 10, 33, 0))
  assert.equal(a[0].rain, 0)
  assert.ok(a.some((p) => p.rain > 0.7))
  assert.notDeepEqual(
    a,
    Array.from({ length: 1921 }, (_, i) => weatherAt(i / 10, 16, 0)),
  )
  for (const [i, p] of a.entries()) {
    assert.deepEqual(p, weatherAt(i / 10, 33, 0))
    assert.ok(p.rain >= 0 && p.rain <= p.cloud && p.cloud <= 1)
    if (i) assert.ok(Math.abs(a[i - 1].rain - p.rain) < 0.1)
  }
  assert.equal(weatherAt(13, 2, 1).cloud, 0)
  assert.equal(weatherAt(13, 2, 2).rain, 0)
  assert.equal(weatherAt(13, 2, 3).rain, 1)
})
test('postcard replay is bounded, versioned, offline and robust to hostile inputs', () => {
  const card = { frame: frames[9], clock: 36, time: 338.5, seed: 82327, weather: 3, activity: 60, preset: 1 }
  const raw = encodeCard(card)
  assert.deepEqual(readCard(raw), card)
  for (const bad of [
    '',
    '#rosa=1',
    raw + '2,6',
    raw.replace('82327', 'Infinity'),
    raw.replace('82327', '-4'),
    raw.replace('82327', '1e305'),
    raw.replace('82327', ''),
    raw.replace('82327', '<svg>'),
    raw.replace('338.5', '1e20'),
    '#rosa=' + ','.repeat(700),
  ])
    assert.equal(readCard(bad), null, bad)
  for (const patch of [
    { clock: -1 },
    { activity: 101 },
    { weather: 7 },
    { preset: 11 },
    { frame: [0, 0, 0, 0, 0, 1] },
    { seed: 3.5 },
  ])
    assert.equal(readCard(encodeCard({ ...card, ...patch })), null)
})
