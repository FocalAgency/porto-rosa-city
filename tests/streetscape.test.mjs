import test from 'node:test'
import assert from 'node:assert/strict'
import { Kit } from '../src/kit.ts'
import { createServer } from 'vite'
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const [{ streetHours, streetscape }, { hotel }, { gardens }] = await Promise.all(
  ['streetscape', 'hotels', 'garden'].map((name) => server.ssrLoadModule('/src/' + name + '.ts')),
).finally(() => server.close())

test('morning shutters, ferry commuters and evening music follow city time even on pause', () => {
  const hours = streetHours()
  const morning = hours.sync(9, 0, 0.6)
  assert.ok(hours.coffee && hours.commute)
  assert.equal(hours.party, false)
  assert.notEqual(hours.sync(14, 0, 0.6), morning)
  assert.ok(hours.pool && !hours.commute)
  hours.sync(22, 0, 0.6)
  assert.ok(!hours.coffee && hours.party)
  hours.sync(22, 1, 0.6)
  assert.ok(!hours.party && !hours.pool)
  hours.sync(9, 0, 0)
  assert.equal(hours.commute, false)
  assert.equal(hours.sync(9, 0, 0.6), morning)
})

test('the kiosk, transit stops and flowers leave both travel lanes and the crossing clear', () => {
  const kit = new Kit(5)
  const words = []
  kit.sign = (...args) => words.push(args[5])
  const hours = streetHours()
  streetscape(kit, hours)
  assert.ok(words.includes('CAFÉ SOL') && words.includes('PALM BLVD') && words.includes('FERRY'))
  const lots = kit.build()
  function frame(hour) {
    lots.animate(3, hours.sync(hour, 0, 0.6))
    const states = []
    for (const mesh of lots.children) {
      if (!mesh.isInstancedMesh) continue
      for (let i = 0; i < mesh.count; i++) {
        const m = mesh.instanceMatrix.array.subarray(i * 16, i * 16 + 16)
        const x = m[12],
          y = m[13],
          z = m[14]
        states.push(y)
        if (y < 0 || y > 2 || Math.abs(z) > 10) continue
        assert.ok(Math.abs(z) >= 5.12, 'object in lane at ' + x + ',' + z)
        assert.ok(Math.abs(z) < 5.68 || Math.abs(z) > 7.26, 'obstructed sidewalk at ' + x + ',' + z)
        if (Math.abs(x + 5.5) < 1.15) assert.ok(Math.abs(z) > 7.85)
      }
    }
    return states
  }
  const morning = frame(9)
  assert.notDeepEqual(morning, frame(2))
  assert.deepEqual(morning, frame(9))
})

test('the roof changes from swimmers to a moving dance floor, and empties in rain', () => {
  const k = new Kit(707)
  k.sign = () => {}
  const hours = streetHours()
  hotel(k, -14, -19, 17, 19, 9, 0, 0, 2, hours)
  const roof = k.build()
  const count = (time, hour, rain = 0, density = 0.6) => {
    roof.animate(time, hours.sync(hour, rain, density))
    const dancers = [],
      swimmers = []
    for (const mesh of roof.children) {
      if (!mesh.isInstancedMesh || mesh.geometry.type !== 'IcosahedronGeometry') continue
      for (let i = 0; i < mesh.count; i++) {
        const m = mesh.instanceMatrix.array.subarray(i * 16, i * 16 + 16)
        const [x, y, z] = m.subarray(12)
        if (x > -14 && x < -7.8 && z > -12.44 && z < -11.1 && y > 29.33 && y < 30.25) dancers.push(x)
        if (x < -17 && x > -21.6 && z > -16.5 && z < -13.2 && y > 28.42 && y < 28.93) swimmers.push(x)
      }
    }
    return { dancers, swimmers }
  }
  const day = count(0, 11),
    night = count(0, 21)
  assert.ok(day.swimmers.length > 0 && !day.dancers.length)
  assert.ok(night.dancers.length > 0 && !night.swimmers.length)
  assert.notDeepEqual(night.dancers, count(1, 21).dancers)
  assert.equal(count(0, 21, 0.95).dancers.length, 0)
  assert.equal(count(0, 21, 0, 0).dancers.length, 0)
  assert.deepEqual(count(0, 11), day)
})

test('Palm Gardens stair lights and signage stay clear of the central walkway', () => {
  const k = new Kit(707)
  const signs = []
  k.sign = (...args) => signs.push(args)
  gardens(k)
  assert.ok(signs.find(([, , z, , , text]) => z < -56 && text === 'PALM GARDENS'))
  const lot = k.build()
  let lights = 0
  for (const mesh of lot.children) {
    if (!mesh.isInstancedMesh) continue
    for (let i = 0; i < mesh.count; i++) {
      const m = mesh.instanceMatrix.array.subarray(i * 16, i * 16 + 16)
      const [x, y, z] = m.subarray(12)
      if (z < -55.48 && z > -56.51 && y > 0 && Math.abs(x + 14) < 2.85) {
        assert.ok(Math.abs(x + 14) > 1.85)
        if (y > 1.2) lights++
      }
    }
  }
  assert.ok(lights >= 2)
})
