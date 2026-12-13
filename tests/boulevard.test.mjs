import test from 'node:test'
import assert from 'node:assert/strict'
import { districtAt, timetable, transit } from '../src/boulevard.ts'

test('Unique city landmarks stay on their own blocks across repeated neighbourhoods', () => {
  const hits = []
  for (let col = -90; col <= 90; col++) {
    for (let row = 0; row < 16; row++) {
      const area = districtAt(col, row)
      if (area) hits.push([col, row, area])
    }
  }
  assert.deepEqual(hits, [
    [-1, 0, 'neon'],
    [2, 1, 'downtown'],
  ])
})

test('The café opens in the morning, the roof comes alive at night and rain clears the dance floor', () => {
  const hours = (hour, density = 0.6, rain = 0) => timetable(hour, density, rain, 7)
  assert.equal(hours(5).cafe, 0)
  assert.equal(hours(10).cafe, 1)
  assert.equal(hours(10).party, 0)
  assert.equal(hours(10).customers > 0, true)
  assert.equal(hours(23).party > 0, true)
  assert.equal(hours(23).cafe, 0)
  assert.deepEqual(hours(24), hours(0))
  assert.equal(hours(23, 1, 1).party, 0)
  assert.equal(hours(23, 0).party, 0)
  assert.equal(hours(9, 0).customers, 0)
  assert.ok(hours(9, 1).customers > hours(9).customers)
  assert.deepEqual(hours(21), timetable(21, 0.6, 0, 7))
  assert.notEqual(timetable(21, 0.6, 0, 8).beat, hours(21).beat)
})

test('Elevated train dwells at stations, smoothly reverses and replays from the city clock', () => {
  const x = Array.from({ length: 2401 }, (_, i) => transit(i / 30))
  assert.ok(Math.min(...x) >= 10 && Math.max(...x) <= 88)
  assert.ok(Math.max(...x) - Math.min(...x) > 65)
  assert.ok(x.some((v, i) => v === x[i + 30] && v === 49.333333333333336))
  for (let i = 1; i < x.length; i++) assert.ok(Math.abs(x[i] - x[i - 1]) < 0.45)
  assert.equal(transit(13.7), transit(13.7))
})

test('Each destination builds a unique skyline and its activity can be replayed', async () => {
  const { Kit } = await import('../src/kit.ts')
  const { buildDestination } = await import('../src/landmarks.ts')
  for (const name of ['neon', 'downtown']) {
    const district = new Kit(93)
    const signs = []
    district.sign = (...args) => signs.push(args[5])
    const { moving, animate } = buildDestination(district, name)
    assert.ok(signs.includes(name === 'neon' ? 'FLORA' : 'ROSA CENTRAL'))
    const blocks = district.build()
    assert.ok(blocks.children.reduce((total, mesh) => total + (mesh.count || 0), 0) > 400)
    const sample = (t, hour) => {
      animate(t, hour, 0.6, 0, 3)
      const poses = moving.children.flatMap((mesh) => [...mesh.instanceMatrix.array])
      assert.ok(poses.length && poses.every(Number.isFinite))
      return poses
    }
    const morning = sample(6, 10)
    const night = sample(6, 23)
    assert.notDeepEqual(night, morning)
    assert.notDeepEqual(night, sample(7, 23))
    assert.deepEqual(sample(6, 10), morning)
  }
})

test('Commuters stay on the stair treads and turn around within the station and plaza', async () => {
  const { commute } = await import('../src/boulevard.ts')
  let previous = commute(0)
  const levels = []
  for (let i = 1; i <= 1800; i++) {
    const point = commute(i / 30)
    assert.ok(Math.abs(point.x) <= 1.1 && point.z >= 39.75 && point.z <= 61)
    assert.ok(Math.hypot(previous.x - point.x, previous.z - point.z, previous.y - point.y) < 0.09)
    if (point.z <= 41.3) assert.ok(Math.abs(point.y - 6.87) < 0.01)
    if (point.z >= 52) assert.ok(point.y < 0.25)
    levels.push(point.y)
    previous = point
  }
  assert.equal(Math.max(...levels), 6.87)
  assert.ok(Math.min(...levels) < 0.25)
})

test('Rosa Central fills during both commutes and empties after the last party', () => {
  const riders = (hour) => timetable(hour, 0.6, 0, 3).riders
  assert.ok(riders(8) > riders(13))
  assert.ok(riders(18) > riders(13))
  assert.ok(riders(13) > riders(3))
  assert.equal(riders(24), riders(0))
  assert.equal(timetable(8, 0, 0, 3).riders, 0)
})

test('Station gait plants each shoe in world space and keeps both joints in reach', async () => {
  const { gait } = await import('../src/district-residents.ts')
  for (const grade of [0, -0.665, 0.665])
    for (let i = 0; i < 120; i++) {
      const t = i / 120
      const { upper, knee, hip, foot, reach } = gait(t, grade)
      assert.ok([upper, knee, hip, foot, reach].every(Number.isFinite))
      assert.ok(knee >= 0 && knee < 2.6)
      const ankleY = hip - 0.4 * (Math.cos(upper) + Math.cos(upper + knee))
      const ankleZ = -0.4 * (Math.sin(upper) + Math.sin(upper + knee))
      assert.ok(Math.abs(ankleY - foot) < 0.0001)
      assert.ok(Math.abs(ankleZ - reach) < 0.0001)
      if (t < 0.5) assert.ok(Math.abs(reach + t * 0.88 - 0.22) < 0.0001)
      assert.ok(foot >= 0.089 + grade * reach)
    }
})

test('Train doors open only during platform dwell and seal before departure', async () => {
  const { doors } = await import('../src/boulevard.ts')
  for (let i = 0; i < 1400; i++) {
    const t = i / 40
    assert.ok(doors(t) >= 0 && doors(t) <= 1)
    if (doors(t) > 0) assert.equal(transit(t), transit(t + 0.005))
  }
  assert.equal(doors(0.79), 1)
  assert.equal(doors(1.48), 0)
})

test('Repeatable street façades keep their seed, lattice and roof details within the instance budget', async () => {
  const { Kit } = await import('../src/kit.ts')
  const { buildLot } = await import('../src/avenue-buildings.ts')
  const shops = new Set()
  const blocks = new Kit(70)
  blocks.sign = (...args) => shops.add(args[5])
  for (let i = 0; i < 50; i++) buildLot(blocks, 0, 0, 11, 14, i, true)
  const mesh = blocks.build()
  const count = mesh.children.reduce((n, m) => n + (m.count ?? 0), 0)
  assert.ok(count / 50 < 204, 'average instances per shop ' + count / 50)
  assert.ok(mesh.children.length <= 14, 'geometry batches ' + mesh.children.length)
  assert.ok(shops.has('GELATI') && shops.has('MERCATO') && shops.has('FORNO'))
})
