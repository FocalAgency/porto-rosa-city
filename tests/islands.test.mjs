import assert from 'node:assert/strict'
import { test } from 'node:test'
import { OrthographicCamera, Scene } from 'three'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const [{ islands }, { Kit }, { visitor, coast }] = await Promise.all(
  ['islands', 'kit', 'coast'].map((name) => server.ssrLoadModule('/src/' + name + '.ts')),
).finally(() => server.close())

const scene = new Scene()
function setup() {
  const sign = Kit.prototype.sign
  Kit.prototype.sign = () => {} // Sign atlas requires a browser canvas.
  try {
    return islands(scene)
  } finally {
    Kit.prototype.sign = sign
  }
}
const update = setup()
const districts = ['Sunset Pier', 'Marina District', 'Palm Island']
for (const name of districts) {
  test(name + ' has moving geometry, deterministic playback and responsive crowds', () => {
    const district = scene.getObjectByName(name)
    assert.ok(district)
    const snapshot = (time, hour = 14, density = 1, rain = 0, seed = 0) => {
      update(time, hour, density, rain, seed)
      const result = []
      district.traverse((mesh) => {
        if (mesh.instanceMatrix) result.push(...mesh.instanceMatrix.array)
      })
      return result
    }
    const start = snapshot(0)
    assert.ok(start.length > 5000 && start.every(Number.isFinite))
    assert.notDeepEqual(snapshot(2), start, 'stationary scene')
    assert.notDeepEqual(snapshot(0, 4), start, 'no late night change')
    assert.notDeepEqual(snapshot(0, 14, 0), start, 'activity slider ignored')
    assert.notDeepEqual(snapshot(0, 14, 1, 1), start, 'rain ignored')
    assert.notDeepEqual(snapshot(0, 14, 0.6, 0, 14), snapshot(0, 14, 0.6, 0, 43), 'different visit seeds')
    assert.deepEqual(snapshot(0), start)
  })
}

test('the promenade includes walkers travelling between the beach and each district', () => {
  for (const name of districts) {
    const group = scene.getObjectByName(name)
    update(0, 14, 1, 0, 18)
    const parts = []
    group.traverse((mesh) => {
      if (!mesh.instanceMatrix) return
      for (let i = 0; i < mesh.count; i++) {
        const m = mesh.instanceMatrix.array.subarray(i * 16, i * 16 + 16)
        if (m[14] < -68 && m[14] > -85 && m[13] > -2 && Math.abs(m[12]) < 2) parts.push([m, m[14]])
      }
    })
    update(3, 14, 1, 0, 18)
    assert.ok(
      parts.some(([m, z]) => Math.abs(m[14] - z) > 2),
      name + ' needs walking pedestrians',
    )
  }
})

test('island motion resumes at the correct phase after returning from inland', () => {
  const camera = new OrthographicCamera(-15, 15, 15, -15, 0.1, 2000)
  function look(x, z, t) {
    camera.position.set(x, 500, z + 500)
    camera.lookAt(x, 0, z)
    update(t, 14, 0.6, 0, 12, camera)
    return districts.map((name) => scene.getObjectByName(name).visible)
  }
  assert.deepEqual(look(-297, -106, 4), [true, false, false])
  const wheel = scene.getObjectByName('Sunset Pier')
  const snapshot = () =>
    wheel.children.flatMap((m) => (m.instanceMatrix ? Array.from(m.instanceMatrix.array) : []))
  const before = snapshot()
  assert.deepEqual(look(0, 300, 15), [false, false, false])
  assert.deepEqual(snapshot(), before)
  assert.deepEqual(look(-297, -106, 21), [true, false, false])
  const after = snapshot()
  assert.notDeepEqual(after, before)
  update(21, 14, 0.6, 0, 12)
  assert.deepEqual(snapshot(), after)
})

// Inspect an individual character. An animated ocean or another moving
// pedestrian must not be able to mask a broken joint.
function holidaymaker(i, pose) {
  const kit = new Kit(15)
  visitor(kit, 0, 0, 0, i, pose, 0)
  const actor = kit.build()
  return (time) => {
    actor.animate(time)
    const parts = []
    actor.traverse((m) => {
      if (!m.instanceMatrix) return
      for (let n = 0; n < m.count; n++) {
        const [x, y, z] = m.instanceMatrix.array.slice(n * 16 + 12, n * 16 + 15)
        parts.push({ x, y, z })
      }
    })
    return parts
  }
}
test('a shore guest keeps both shoes planted, looks around, and moves their hands', () => {
  const pose = holidaymaker(1, 'idle')
  const a = pose(0),
    b = pose(2.4)
  const soles = a.filter((p) => p.y < 0.05)
  assert.equal(soles.length, 2)
  assert.deepEqual(
    b.filter((p) => p.y < 0.05),
    soles,
  )
  assert.ok(a.filter((p) => p.y > 1.46 && p.z < -0.085).length >= 3, 'facial details missing')
  assert.ok(a.some(({ x, y, z }, i) => y > 1.4 && Math.hypot(b[i].x - x, b[i].z - z) > 0.015))
  assert.ok(
    a.some(({ x, y, z }, i) => Math.abs(x) > 0.18 && Math.hypot(b[i].x - x, b[i].y - y, b[i].z - z) > 0.075),
  )
})
test('a chair guest bends at the hips and knees while a paddler sweeps both hands', () => {
  const chair = holidaymaker(2, 'seated')(0)
  assert.ok(Math.max(...chair.map((p) => p.y)) < 1.58)
  assert.ok(chair.some((p) => p.y < 0.13 && p.z < -0.29))
  const swim = holidaymaker(7, 'swim')
  const a = swim(0)
  const strokes = [0.25, 0.5, 0.75, 1, 1.25].map(swim)
  for (const side of [-1, 1])
    assert.ok(a.some(({ x, z }, i) => x * side > 0.32 && strokes.some((frame) => Math.abs(frame[i].z - z) > 0.38)))
})

test('rescue lookout checks the sea from the raised platform only when the beach is staffed', () => {
  const kit = new Kit(864)
  kit.sign = () => {}
  const water = coast(kit, new Scene())
  const land = kit.build()
  function check(density, time) {
    land.animate(time, water.attendance(14, 0, density))
    const parts = []
    land.traverse((m) => {
      if (!m.instanceMatrix) return
      for (let i = 0; i < m.count; i++) {
        const xyz = m.instanceMatrix.array.slice(i * 16 + 12, i * 16 + 15)
        if (xyz[0] > 6.4 && xyz[0] < 7 && xyz[1] > -0.1 && xyz[1] < 0.76 && xyz[2] < -65.44 && xyz[2] > -66.65)
          parts.push(...xyz)
      }
    })
    return parts
  }
  const a = check(1, 0)
  assert.ok(a.length > check(0, 0).length)
  assert.notDeepEqual(a, check(1, 2))
})
