import test from 'node:test'
import assert from 'node:assert/strict'
import { skyTime, dayLength } from '../src/daylight.ts'
test('A showcase reaches golden hour, full night, and dawn, with no cut at the loop', () => {
  const values = Array.from({ length: dayLength * 24 + 1 }, (_, i) => skyTime(i / 24))
  assert.equal(values[0].light, 0)
  assert.deepEqual(values[0], values.at(-1))
  assert.ok(values.some((v) => v.light === 1))
  assert.ok(values.some((v) => v.light === 2))
  assert.ok(values.some((v) => v.dawn > 0.9))
  for (let i = 1; i < values.length; i++) {
    const a = values[i - 1],
      b = values[i]
    assert.ok(b.light >= 0 && b.light <= 2 && b.dawn >= 0 && b.dawn <= 1)
    assert.ok(
      Math.abs(a.light - b.light) < 0.012 && Math.abs(a.dawn - b.dawn) < 0.012 && Math.abs(a.sun - b.sun) < 0.012,
    )
  }
})
