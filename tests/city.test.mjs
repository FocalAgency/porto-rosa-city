import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Kit } from '../src/kit.ts'
import { frames, interpolate, tourPosition } from '../src/frames.ts'
test('seeded geometry, real objects, single draw per repeated primitive', () => {
  const a = new Kit(11),
    b = new Kit(11)
  assert.equal(a.rnd(), b.rnd())
  for (let i = 0; i < 7; i++) a.box(i, 1, -1, 1, 2, 3, '#ffaabb')
  const mesh = a.build().children[0]
  assert.equal(mesh.count, 7)
  assert.equal(mesh.castShadow, true)
})
test('12 landmarks plus postcard, stable looping tour waypoints', () => {
  assert.equal(frames.length, 13)
  assert.deepEqual(tourPosition(0), frames[0])
  assert.deepEqual(tourPosition(1), frames[0])
  for (let i = 1; i < frames.length; i++) assert.deepEqual(tourPosition(i / frames.length), frames[i])
  for (let i = 0; i < 500; i++) assert.ok(tourPosition(i / 500).every(Number.isFinite))
  assert.equal(interpolate([0, 0, 0, 170, 40, 32], [1, 1, 1, -170, 40, 32], 0.5)[3], 180)
})
