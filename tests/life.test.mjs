import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { registerHooks } from 'node:module'
import { Scene } from 'three'
import { shore } from '../src/ocean.ts'

const binary = await readFile(new URL('../src/life.wasm', import.meta.url))
const { instance } = await WebAssembly.instantiate(binary, { env: Math })
const sim = instance.exports
function sample(t) {
  const result = new Float32Array(sim.memory.buffer, sim.sample(t), 6 * sim.count())
  return Array.from({ length: sim.count() }, (_, i) => result.slice(6 * i, 6 * i + 6))
}

test('postcard framing, direction and seekable playback', () => {
  const atStart = sample(0)
  assert.equal(atStart[0][0], 23)
  assert.equal(atStart[sim.cars()][2], 16)
  const next = sample(1)
  assert.ok(next[0][0] > 23)
  assert.ok(next[sim.cars()][2] > 16)
  assert.deepEqual(sample(0), atStart)
})

test('through traffic travels continuously across both old edges and several districts', () => {
  const atStart = sample(0)
  const n = sim.cars()
  assert.equal(n, 36)
  const atEnd = sample(240)
  for (const lane of [1, -1]) {
    const indices = Array.from({ length: n }, (_, i) => i).filter((i) => Math.sign(atStart[i][2]) === lane)
    assert.equal(indices.length, 18)
    const x = indices.map((i) => atStart[i][0]).sort((a, b) => a - b)
    for (let k = 0; k < indices.length; k++) {
      const i = indices[k]
      assert.ok((x[k + 1] ?? x[0] + 295) - x[k] > 10, 'cars have safe headway, including across a repeat')
      assert.ok(Math.abs(atEnd[i][0] - atStart[i][0] - 6.8 * 240 * lane) < 0.001)
    }
  }
})

test('consistent lanes, uninterrupted walking and clear boat routes', () => {
  let prev = sample(0)
  for (let tick = 1; tick <= 1200; tick++) {
    const state = sample(tick / 10)
    for (const [i, pose] of state.entries()) {
      const [x, y, z, yaw] = pose
      assert.ok(pose.every(Number.isFinite))
      if (i < sim.cars()) {
        assert.ok(Math.abs(Math.abs(z) - 2.2) < 0.001)
        assert.ok(Math.abs(x - prev[i][0] - Math.sign(z) * 0.68) < 0.001)
        assert.ok(Math.abs(Math.cos(yaw) - Math.sign(z)) < 0.001)
        assert.equal(y, 0)
      } else if (i === sim.cars()) {
        assert.ok(Math.abs(x - 45) < 4 && z >= -8 && z < 100)
        assert.ok(Math.hypot(x - prev[i][0], z - prev[i][2]) < 1)
      } else if (i < sim.cars() + sim.boats()) {
        assert.ok(z < -83 && (Math.abs(x - 34) > 6 || z < -115))
      } else if (i < sim.cars() + sim.boats() + sim.people()) {
        assert.ok(Math.abs(z) > 5 && Math.abs(z) < 8)
        assert.ok(Math.abs(x - prev[i][0] - 0.12 * Math.cos(yaw)) < 0.001)
      }
    }
    prev = state
  }
})

async function fixture() {
  // Supply the same WASM data URL that Vite embeds in the standalone build.
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier !== './life.wasm?url') return next(specifier, context)
      const src = 'export default "data:application/wasm;base64,' + binary.toString('base64') + '"'
      return { url: 'data:text/javascript,' + encodeURIComponent(src), shortCircuit: true }
    },
  })
  const { createLife } = await import('../src/life.ts').finally(() => hooks.deregister())
  const scene = new Scene()
  const life = await createLife(scene)
  return { scene, life }
}

test('coastal walkers move through each landmark and stop exactly with the city clock', async () => {
  const { scene, life } = await fixture()
  const tiles = [{ col: 3, row: 0, x: 145, z: -90 }]
  function walkersAt(time, density = 0.6) {
    life.update(time, density, 0, 300, 0, undefined, tiles)
    const poses = []
    for (const mesh of scene.children) {
      if (mesh.name !== 'Pedestrians') continue
      for (let i = 0; i < mesh.count; i++) {
        const offset = 16 * i
        const [x, y, z] = mesh.instanceMatrix.array.slice(offset + 12, offset + 15)
        if (Math.abs(z) > 10)
          poses.push([x, y, z, mesh.instanceMatrix.array[offset], mesh.instanceMatrix.array[offset + 2]])
      }
    }
    return poses
  }
  const initial = walkersAt(0)
  for (const [name, inView] of [
    ['Parasol Beach', ([x, , z]) => x > -10 && x < 30 && z < -65],
    ['Palm Gardens', ([x, , z]) => Math.abs(x + 9) < 10 && Math.abs(z + 53) < 3],
    ['Harbour Light', ([x, , z]) => Math.abs(x - 34) < 1 && z < -80],
    ['Deco Quarter', ([x, y, z]) => x >= -48.5 && x <= -40.4 && y > 21.94 && Math.abs(z + 13.38) < 0.46],
    ['Ferry landing', ([, , z]) => z > 107],
    ['Next coastal district', ([x, , z]) => x > 145 && Math.abs(z + 53) < 1],
  ]) {
    assert.ok(initial.some(inView), name + ' has no walkers at default activity')
  }
  let previous = initial
  for (let i = 1; i <= 900; i++) {
    const now = walkersAt(i / 10)
    assert.equal(now.length, initial.length)
    for (const [j, [x, y, z]] of now.entries()) {
      const [a, h, b, dx, dz] = previous[j]
      const step = Math.hypot(x - a, y - h, z - b)
      assert.ok(step > 0.04 && step < 0.22, 'walkers move continuously, including at turns')
      assert.ok(
        (x - a) * dx + (z - b) * dz > Math.hypot(x - a, z - b) * 0.97,
        'walker faces the direction of travel',
      )
      if (z < -60 && Math.abs(x - 34) > 1) {
        const gap = z - shore(x)
        const ground = -3.15 - ((4 - gap) * 1.47) / 3.18
        assert.ok(gap > 1.8 && gap < 3.1 && Math.abs(y - ground) < 0.031, 'feet follow the sloping sand')
      }
      if (y > 20) assert.ok(x >= -48.5 && x <= -40.4 && y < 22 && Math.abs(z + 13.38) < 0.46)
      if (z > -56 && z < -50) assert.ok(Math.hypot(x + 9, z + 51.59) > 1.9, 'walk around the fountain')
      if (Math.abs(x - 34) < 1 && z < -60) assert.ok(z >= -98 && z < -61.55 && y >= -3.04 && y < -2.99)
    }
    previous = now
  }
  assert.deepEqual(walkersAt(90), previous)
  assert.deepEqual(walkersAt(0), initial)
  assert.equal(walkersAt(0, 0).length, 0)
  assert.ok(walkersAt(0, 1).length > initial.length)
})

test('camera-relative instances preserve signed taxi IDs and bound traffic at distant locations', async () => {
  const { scene, life } = await fixture()
  const taxi = scene.children.find((m) => m.userData.life === 'taxi')
  const idList = () => Array.from(taxi.userData.trackIds.subarray(0, taxi.count))
  for (const origin of [-2950, 0, 2950]) {
    life.update(0, 1, origin, 140, 0)
    const ids = idList()
    assert.ok(ids.length > 3)
    assert.equal(ids.length, new Set(ids).size)
    for (const [index, id] of ids.entries()) {
      const p = life.position(id)
      assert.ok(Math.abs(p.x - origin) < 150)
      assert.ok(Math.abs(p.x - taxi.instanceMatrix.array[index * 16 + 12]) < 0.001)
    }
    const id = ids.find((id) => life.position(id).z < 0)
    assert.notEqual(id, undefined)
    const start = life.position(id).x
    for (const t of [12, 38, 89, 241]) {
      const x = start - 6.8 * t
      life.update(t, 0, x, 60, 0, id)
      assert.ok(idList().includes(id))
      assert.ok(Math.abs(life.position(id).x - x) < 0.001)
    }
    life.update(241, 1, origin, 140, 0)
    assert.ok(life.trafficCount() > 28)
    life.update(241, 1, origin, 140, 600)
    assert.equal(life.trafficCount(), 0)
  }
  life.update(0, 1, 30, 1000, 0)
  assert.equal(life.trafficCount(), 5 * sim.cars())
  for (const mesh of scene.children.filter((m) => m.isInstancedMesh))
    assert.ok(mesh.count <= mesh.instanceMatrix.count)
  for (const subject of ['boat', 'gull']) {
    const mesh = scene.children.find((m) => m.userData.life === subject)
    assert.ok(mesh.count > 0)
    const id = mesh.userData.trackIds[0]
    assert.deepEqual(life.position(id).toArray(), Array.from(sample(0)[id].subarray(0, 3)))
  }
})
