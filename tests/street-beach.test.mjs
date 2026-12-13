import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { createServer } from 'vite'
import { Kit } from '../src/kit.ts'

test('the beach and offshore floats fill up in the afternoon, clear for rain and respect a paused clock', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  const { coast } = await server.ssrLoadModule('/src/coast.ts').finally(() => server.close())
  const land = new Kit(864)
  land.sign = () => {}
  const water = coast(land, new Scene())
  const beach = land.build()
  const sample = (hour, rain = 0, density = 0.6) => {
    beach.animate(4, water.attendance(hour, rain, density))
    let swimmers = 0,
      guests = 0
    for (const mesh of beach.children) {
      if (!mesh.isInstancedMesh) continue
      for (let n = 0; n < mesh.count; n++) {
        const [x, y, z] = mesh.instanceMatrix.array.subarray(16 * n + 12, 16 * n + 15)
        if (x < -12 || x > 30 || z > -60) continue
        if (y > -4.8 && y < -4.2) swimmers++
        if (y > -2.5 && y < -1.3) guests++
      }
    }
    return [swimmers, guests]
  }
  const morning = sample(9)
  const afternoon = sample(15)
  const rainy = sample(15, 1)
  const empty = sample(15, 0, 0)
  for (const i of [0, 1]) {
    assert.ok(afternoon[i] > morning[i])
    assert.ok(afternoon[i] > rainy[i])
    assert.ok(afternoon[i] > empty[i])
  }
  assert.deepEqual(sample(15), afternoon)
})
