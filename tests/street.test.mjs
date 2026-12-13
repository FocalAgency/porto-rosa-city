import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { registerHooks } from 'node:module'
import { Scene } from 'three'
import { crossing, signalAt, laneTiming, stopForLight, crossingWalker, demandAt } from '../src/street.ts'

const wasm = await readFile(new URL('../src/life.wasm', import.meta.url))
const { instance } = await WebAssembly.instantiate(wasm, { env: Math })
const sim = instance.exports
const poses = new Float32Array(sim.memory.buffer, sim.sample(0), 6 * sim.count())
const count = sim.cars()
const period = sim.streetPeriod()
const span = (x) => x - period * Math.round(x / period)

test('signal queues remain separated, ease to a stop, and clear both ways before pedestrians enter', () => {
  sim.sample(0)
  const lanes = Array.from({ length: count }, (_, i) => laneTiming(poses[6 * i], i, period))
  let stopped = 0
  let previous
  let previousSpeed
  const phases = new Set()
  const length = (id) => (id === 12 || id === 29 ? 4.9 : 2.42)
  for (let tick = 0; tick <= 5000; tick++) {
    const t = tick / 50
    sim.sample(t)
    const light = signalAt(t)
    phases.add(light.cars)
    const xs = []
    const speed = []
    for (let i = 0; i < count; i++) {
      const dir = Math.sign(poses[6 * i + 2])
      const x = stopForLight(poses[6 * i], i, t, period)
      assert.ok(Math.abs(x - poses[6 * i] + lanes[i](t).delay) < 0.001)
      if (light.walk)
        assert.ok(Math.abs(span(x - crossing)) > length(i) + 1.02, 'blocked crossing ' + i + ' at ' + t)
      if (previous) {
        speed[i] = (x - previous[i]) * dir * 50
        assert.ok(speed[i] >= -0.01 && speed[i] < 13, 'bad velocity ' + speed[i] + ' at ' + t + ' for ' + i)
        if (previousSpeed)
          assert.ok(Math.abs(previousSpeed[i] - speed[i]) < 0.25, 'abrupt change at ' + t + ' for ' + i)
        if (speed[i] < 0.01 && light.cars === 'red') stopped++
      }
      xs[i] = x
    }
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % 18 === 0 ? i - 17 : i + 1
      const gap = Math.abs(span(xs[i] - xs[j])) - length(i) - length(j)
      assert.ok(gap >= 0.55, 'unsafe headway ' + gap + ' at ' + t + ' for ' + i)
    }
    for (let n = 0; n < 4; n++) {
      const p = crossingWalker(t, n)
      if (Math.abs(p.z) < 5.2) assert.equal(light.walk, true)
      if (n < 2) {
        const other = crossingWalker(t, n + 2)
        assert.ok(Math.abs(p.z - other.z) > 1.4, 'crossing line bunches at ' + t)
      }
      const next = crossingWalker(t + 0.02, n)
      assert.ok(Math.hypot(p.z - next.z, p.x - next.x) < 0.05, 'crossing jumped at ' + t)
    }
    if (previous) previousSpeed = speed
    previous = xs
  }
  assert.ok(stopped > 1000)
  assert.equal(phases.size, 3)
})

test('rush hour, afternoon beach, rain and overnight use distinct crowd profiles', () => {
  assert.ok(demandAt(8, 0).cars > demandAt(13, 0).cars)
  assert.ok(demandAt(17, 0).cars > demandAt(3, 0).cars)
  assert.ok(demandAt(15, 0).beach > demandAt(9, 0).beach)
  assert.ok(demandAt(15, 0).beach > demandAt(15, 1).beach * 3)
  assert.ok(demandAt(17, 0).foot > demandAt(3, 0).foot * 2)
  assert.deepEqual(demandAt(0, 0), demandAt(24, 0))
})

test('tracked taxis match their moving models and rain is visible even if time is paused', async () => {
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier !== './life.wasm?url') return next(specifier, context)
      const src = 'export default "data:application/wasm;base64,' + wasm.toString('base64') + '"'
      return { url: 'data:text/javascript,' + encodeURIComponent(src), shortCircuit: true }
    },
  })
  const { createLife } = await import('../src/life.ts').finally(() => hooks.deregister())
  const scene = new Scene()
  const life = await createLife(scene)
  const taxi = scene.children.find((mesh) => mesh.userData.life === 'taxi')
  const visitors = () => scene.children.reduce((sum, m) => sum + (m.name === 'Pedestrians' ? m.count : 0), 0)
  const update = (t, hour, rain, density = 0.6) => {
    life.sample(t, hour, rain, 65)
    life.update(t, density, 0, 330, 0, undefined, [{ col: 2, row: 1, x: 46.66, z: 115 }])
    for (let i = 0; i < taxi.count; i++) {
      const { x } = life.position(taxi.userData.trackIds[i])
      assert.ok(Math.abs(x - taxi.instanceMatrix.array[16 * i + 12]) < 0.001)
    }
    for (const m of scene.children.filter((m) => m.isInstancedMesh)) assert.ok(m.count <= m.instanceMatrix.count)
  }
  update(0, 9, 0)
  assert.ok(Math.abs(life.taxi.x - 23) < 0.01)
  assert.ok(taxi.userData.trackIds.subarray(0, taxi.count).includes(18))
  for (let t = 0; t <= 115; t += 0.5) update(t, 9, 0)
  update(8, 15, 0)
  const afternoon = visitors()
  const boards = scene.getObjectByName('Beach surfboards')
  assert.ok(boards.count > 1)
  update(8, 15, 1)
  assert.ok(visitors() < afternoon)
  assert.equal(boards.count, 0)
  assert.ok(scene.getObjectByName('Rain umbrellas').count > 0)
  update(8, 15, 0)
  assert.equal(visitors(), afternoon)
  assert.equal(scene.getObjectByName('Rain umbrellas').count, 0)
  const glow = scene.getObjectByName('Headlight pools')
  assert.equal(glow.count, 0)
  update(8, 23, 0)
  assert.equal(glow.count, life.trafficCount())
  assert.equal(boards.count, 0)
  update(8, 15, 0, 0)
  assert.equal(visitors(), 0)
  assert.equal(life.trafficCount(), 0)
})
