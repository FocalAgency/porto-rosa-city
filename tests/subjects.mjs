import * as THREE from 'three'
import { frames } from '../src/frames.ts'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const wasm = await readFile(new URL('../src/life.wasm', import.meta.url))
const { instance } = await WebAssembly.instantiate(wasm, { env: Math })
const sim = instance.exports
const poses = new Float32Array(sim.memory.buffer, sim.sample(0), 6 * sim.count())

// Click the moving geometry in a paused postcard, using its actual starting coordinates.
export async function selectSubject(page, kind, tilt = 0) {
  const [i, dy, label] = {
    taxi: [0, 0.85, 'Yellow taxi'],
    westbound: [sim.cars() / 2, 0.85, 'Yellow taxi'],
    boat: [sim.cars(), 0.46, 'Speedboat'],
    gull: [sim.cars() + sim.boats() + sim.people(), 0, 'Seagull'],
  }[kind]
  const { width, height } = page.viewportSize(),
    ratio = width / height
  const [x, y, z, az, el, extent] = frames[0]
  const h = extent / THREE.MathUtils.clamp(1 + (ratio - 1) * 0.24, 1, 1.27),
    w = h * ratio
  const cam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 800)
  const target = new THREE.Vector3(x, y, z)
  cam.position.setFromSphericalCoords(295, ((90 - el - tilt) * Math.PI) / 180, (az * Math.PI) / 180).add(target)
  cam.lookAt(target)
  cam.updateMatrixWorld()
  const p = new THREE.Vector3().fromArray(poses, i * 6)
  p.y += dy
  p.project(cam)
  await page.mouse.click(((1 + p.x) * width) / 2, ((1 - p.y) * height) / 2)
  assert.equal(await page.textContent('#place'), label)
  return poses[i * 6]
}
