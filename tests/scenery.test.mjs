import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { createServer } from 'vite'
import { Kit } from '../src/kit.ts'

// Load the same TS modules as the browser, without needing a canvas for the sign atlas.
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const [{ coast, beachWalk }, { hotel }, { mole }] = await Promise.all(
  ['coast', 'hotels', 'mole'].map((name) => server.ssrLoadModule('/src/' + name + '.ts')),
).finally(() => server.close())

function scenery(seed, draw) {
  const k = new Kit(seed)
  k.sign = () => {}
  draw(k)
  return k.build()
}
const waterfront = scenery(864, (k) => coast(k, new Scene()))
const rosa = scenery(707, (k) => hotel(k, -14, -19, 17, 19, 9, 0, 0, 2))
const landing = scenery(42, mole)
const extension = scenery(48117, (k) => beachWalk(k, 0))

// Check individual meshes rather than whole frames. Ocean foam, gulls and
// changing shadows can otherwise mask a beach full of frozen people.
const zones = [
  ['beach swimmers', waterfront, (x, y, z) => x > -10 && x < 20 && z < -71 && y < -4.2 && y > -4.8],
  ['swim rings', waterfront, (x, y, z, geo) => z < -70 && Math.abs(y + 4.94) < 0.12 && geo === 'CylinderGeometry'],
  ['beach guests', waterfront, (x, y, z) => x > -18 && x < 28 && z < -59 && y > -2.5 && y < -1.3],
  ['fountain jets', waterfront, (x, y, z) => Math.hypot(x + 9, z + 51.59) < 1.25 && y > 0.55 && y < 2.5],
  ['palm crowns', waterfront, (x, y, z) => Math.abs(x + 9) < 14 && z < -50 && y > 4],
  ['lighthouse visitors', waterfront, (x, y, z) => Math.abs(x - 34) < 4 && z < -99 && y > -2.2 && y < -1.1],
  [
    'hotel pool swimmer',
    rosa,
    (x, y, z, geo) => x < -17 && z > -18 && z < -13 && y > 28.45 && y < 28.8 && geo === 'CylinderGeometry',
  ],
  ['rooftop guests', rosa, (x, y, z) => x < -13 && z > -12 && y > 29 && y < 30.5],
  ['ferry visitors', landing, (x, y, z) => z < -115 && y > -2.6 && y < -1.45],
  ['outlying beach', extension, (x, y, z) => z < -59 && y > -2.5 && y < -1.3],
]
for (const [name, group, inside] of zones) {
  test(name + ' — motion and replay at the same city time', () => {
    group.animate(0)
    const parts = []
    for (const mesh of group.children) {
      if (!mesh.isInstancedMesh) continue
      for (let i = 0; i < mesh.count; i++) {
        const matrix = mesh.instanceMatrix.array.subarray(16 * i, 16 * i + 16)
        if (inside(matrix[12], matrix[13], matrix[14], mesh.geometry.type)) parts.push(matrix)
      }
    }
    assert.ok(parts.length, 'expected geometry in the camera subject')
    function sample(t) {
      group.animate(t)
      return parts.flatMap((m) => Array.from(m))
    }
    const first = sample(0)
    const next = sample(1.35)
    assert.ok(next.every(Number.isFinite))
    assert.ok(
      next.some((value, i) => Math.abs(value - first[i]) > 0.01),
      'subject is stationary',
    )
    assert.deepEqual(sample(1.35), next)
    assert.deepEqual(sample(0), first)
  })
}
