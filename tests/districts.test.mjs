import test from 'node:test'
import assert from 'node:assert/strict'
import { localTraffic, visibleTiles, variantAt, width } from '../src/district-grid.ts'
test('The waterfront continues in both directions and the original core appears once', () => {
  const tiles = visibleTiles(-3, 0, 0, 270, 140, 0, 1)
  assert.equal(width * 3, 295)
  const coast = tiles.filter((t) => !t.row).map((t) => t.col)
  assert.ok(coast.includes(-1) && coast.includes(3))
  assert.ok(!coast.some((c) => c >= 0 && c <= 2))
  assert.equal(new Set(tiles.map((t) => t.col + ',' + t.row)).size, tiles.length)
})
test('Coverage stays bounded and deterministic on long trips and at oblique angles', () => {
  for (const [x, z] of [
    [0, 0],
    [4900, 0],
    [-9000, 5000],
    [10, 11000],
    [0, -155],
  ]) {
    for (let i = 0; i < 36; i++) {
      const s = Math.sin((i * Math.PI) / 18),
        c = Math.cos((i * Math.PI) / 18)
      const tiles = visibleTiles(x, z, 0, 102, 291, s, c)
      assert.ok(tiles.length < 45)
      for (let u = -100; u <= 100; u += 25)
        for (let v = -282; v <= 282; v += 23) {
          const a = x + u * c + v * s,
            b = z - u * s + v * c
          if (b < -75 || (a >= -150 && a < 145 && b < 115)) continue
          assert.ok(
            tiles.some(
              (t) =>
                a >= t.x - 0.0001 &&
                a <= t.x + width + 0.0001 &&
                b >= t.z - 0.0001 &&
                b <= t.z + (t.row ? 96 : 205) + 0.0001,
            ),
            'missing city at ' + [a, b],
          )
        }
    }
  }
  for (let i = -25; i < 25; i++) {
    assert.equal(variantAt(i, 3), variantAt(i, 3))
    assert.notEqual(variantAt(i, 3), variantAt(i + 1, 3))
    assert.ok(variantAt(i, 3) >= 0 && variantAt(i, 3) < 8)
  }
})
test('A collapsed viewport cannot start an unbounded tile loop', () => {
  assert.deepEqual(visibleTiles(0, 0, 0, Infinity, 100, 0.7, 0.7), [])
})
test('Inland traffic switches district ownership without changing car or lane', () => {
  const tiles = visibleTiles(0, 160, 0, 440, 44, 0, 1)
  const sample = (t, density = 1) => {
    const cars = []
    localTraffic(tiles, t, density, (x, z, east, type) => cars.push({ x, z, east, type }))
    return cars
  }
  assert.deepEqual(sample(10, 0), [])
  const atStart = sample(0)
  assert.ok(atStart.length > 45 && atStart.length <= tiles.length * 6)
  assert.deepEqual(atStart, sample(0))
  const later = sample(23)
  for (const car of atStart.filter((v) => Math.abs(v.x) < 200)) {
    const next = later.find(
      (other) =>
        other.z === car.z &&
        Math.abs(
          other.x - car.x - (car.east ? 1 : -1) * 23 * (4.6 + (Math.floor((car.z - 116) / 32) % 5) * 0.41),
        ) < 0.01,
    )
    assert.ok(next && next.type === car.type)
    assert.ok([117.2, 152.8, 181.2].some((z) => Math.abs(car.z - z) < 0.02))
  }
})
