import test from 'node:test'
import assert from 'node:assert/strict'
import { stepPose } from '../src/people.ts'
import { trafficField, crowdTrack } from '../src/soundscape.ts'

test('heel stays planted through stance and foot clears the ground on swing', () => {
  for (const pitch of [1.18, 1.289]) {
    for (let i = 0; i < 100; i++) {
      const { foot, lift, kneeX, kneeDrop } = stepPose(i / 100, pitch, 1)
      if (i <= 50) {
        assert.ok(Math.abs(foot + (pitch * i) / 100 - pitch * 0.25) < 1e-6)
        assert.equal(lift, 0)
      } else assert.ok(lift > 0)
      assert.ok(Math.abs(Math.hypot(kneeDrop, kneeX) - 0.397) < 0.001)
      assert.ok(Math.abs(Math.hypot(0.71 - lift - kneeDrop, foot - kneeX) - 0.397) < 0.001)
    }
  }
  assert.equal(stepPose(0.72, 1.18, 0).lift, 0)
})
test('nearest moving vehicles on either side are selected independently and clear when traffic stops', () => {
  const street = trafficField()
  street.reset(10, 3)
  street.car(20, 1, 6.8, false)
  street.car(6, 3, -8, false)
  street.car(13, 3, 0, true)
  assert.deepEqual(
    street.lanes.map((v) => v.dx),
    [3, -4],
  )
  assert.equal(street.lanes[0].bus, true)
  street.reset(15, 6)
  assert.ok(street.lanes.every((v) => v.range === Infinity))
})
test('crowd synthesis is finite and leaves stereo headroom', () => {
  const track = crowdTrack(12000, 4)
  assert.equal(track.length, 48000)
  const rms = Math.sqrt(track.reduce((sum, x) => sum + x * x, 0) / track.length)
  assert.ok(rms > 0.05 && rms < 0.25)
  assert.ok(track.every((x) => Math.abs(x) <= 1))
})
