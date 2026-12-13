import { streetPeople } from './people.ts'
import { Model } from './model.ts'
import { trafficField } from './soundscape.ts'
import * as THREE from 'three'
import { crossing, crossingWalker, demandAt, signalAt, laneTiming } from './street.ts'
import binary from './life.wasm?url'
import { coastalWalkers } from './walks.ts'
import { localTraffic, type Tile } from './district-grid.ts'

type Point = [number, number, number]
const ink = 0x22243c,
  blue = 0x225273,
  glass = 0x338aab,
  shine = 0xa4e7e5,
  ivory = 0xfff4d8,
  coral = 0xfc475c,
  gold = 0xffb500,
  chrome = 0xacc7dc
const sides = [-1, 1]

function sedan(paint: number, taxi = false, compact = false) {
  const m = new Model()
  const L = compact ? 1.85 : 2.29
  m.box(0, 0.46, 0, L * 2 - 0.16, 0.41, 1.81, ink)
  m.panel(0, 0.387, L * 2, 0.605, 1.84, paint)
  m.panel(0, 0.49, L * 2 + 0.03, 0.072, 1.86, chrome)
  m.panel(0, 0.483, L * 2 + 0.04, 0.03, 1.875, ink)
  // Raised bonnet, badge, inset wipers and short trunk lid.
  const width = L - 1.15
  m.panel(1.06 + width * 0.5, 0.985, width, 0.047, 1.26, paint, 0.076)
  m.panel(-(L + 1.46) * 0.5, 0.985, L - 1.65, 0.036, 1.38, paint, 0.072)
  m.box(L - 0.16, 1.037, 0, 0.086, 0.025, 0.19, chrome)
  for (const s of sides) {
    m.rail([1, 0.997, 0.375 * s], [0.923, 1.077, 0.375 * s - 0.4], 0.021, ink)
    m.box(1.06 + width * 0.5, 1.022, 0.621 * s, width - 0.13, 0.018, 0.021, ivory)
    m.box(1.06 + width * 0.5, 0.995, 0.675 * s, width - 0.08, 0.016, 0.018, blue)
  }
  const rear = compact ? -1.19 : -1.03
  m.panel((rear + 0.48) / 2, 1.412, 0.61 - rear, 0.136, 1.702, paint, 0.108)
  if (compact) {
    m.panel(-0.42, 1.551, 0.84, 0.022, 1.27, blue, 0.055)
    m.box(-0.42, 1.577, 0, 0.78, 0.012, 1.16, glass)
    m.box(-0.42, 1.586, 0.37, 0.76, 0.009, 0.12, shine)
  }
  for (const s of sides) {
    const z = s * 0.823
    m.face(blue, [-1.5, 0.98, z], [1.01, 0.98, z], [0.48, 1.45, z], [rear, 1.45, z])
    m.face(glass, [0.11, 1, z * 1.003], [0.94, 1, z * 1.003], [0.46, 1.42, z * 1.003], [0.11, 1.42, z * 1.003])
    m.rail([1.02, 0.972, z], [0.486, 1.45, z], 0.047, paint)
    m.rail([-1.515, 0.972, z], [rear, 1.45, z], 0.073, paint)
    m.rail([rear, 1.45, z], [0.486, 1.45, z], 0.028, chrome)
    m.box(-0.26, 1.2, z, 0.087, 0.5, 0.055, paint)
    m.box(-0.26, 0.728, s * 0.926, 0.018, 0.362, 0.016, blue)
    m.box(0.848, 0.728, s * 0.926, 0.018, 0.362, 0.016, blue)
    m.box(0.69, 1.05, s * 1.08, 0.137, 0.092, 0.02, chrome)
    m.face(
      glass,
      [-1.12, 1, z * 1.005],
      [-0.92, 1, z * 1.005],
      [-0.57, 1.389, z * 1.005],
      [-0.77, 1.389, z * 1.005],
    )
    m.box(-0.22, 0.981, z, 2.48, 0.045, 0.07, chrome)
    m.box(0.69, 1.05, s * 0.97, 0.18, 0.13, 0.21, paint)
    for (const x of [-1.07, -0.15]) m.box(x, 0.883, s * 0.93, 0.22, 0.045, 0.04, ink)
    for (const a of sides) m.wheel(a * L * 0.625, s * 0.845, 0.347)
    for (const a of sides) {
      m.box(a * L * 0.625, 0.747, 0.928 * s, 0.48, 0.043, 0.03, a > 0 ? gold : coral)
      m.box(a * L * 0.625, 0.812, 0.927 * s, 0.54, 0.029, 0.032, ivory)
    }
    m.box(s * L, 0.445, 0, 0.14, 0.134, 1.82, chrome)
    m.box(s * (L + 0.073), 0.44, 0, 0.025, 0.066, 1.72, ink)
    if (taxi)
      for (let i = 0; i < 9; i++)
        m.box(-0.97 + 0.19 * i, 0.72 + 0.074 * (i % 2), s * 0.927, 0.17, 0.084, 0.02, ink)
  }
  m.face(glass, [1.02, 0.98, -0.825], [1.02, 0.98, 0.825], [0.48, 1.45, 0.825], [0.48, 1.45, -0.825])
  m.face(shine, [1.025, 0.98, 0.48], [1.025, 0.98, 0.74], [0.485, 1.45, 0.53], [0.485, 1.45, 0.27])
  m.face(blue, [-1.5, 0.98, -0.825], [-1.5, 0.98, 0.825], [rear, 1.45, 0.825], [rear, 1.45, -0.825])
  // Reflected sky on the rear glass, bright caps around the lamps.
  m.face(
    glass,
    [-1.504, 0.98, -0.58],
    [-1.504, 0.98, -0.16],
    [rear - 0.006, 1.45, 0.1],
    [rear - 0.006, 1.45, -0.31],
  )
  m.face(shine, [1.034, 0.98, 0.284], [1.034, 0.98, 0.349], [0.495, 1.45, 0.139], [0.495, 1.45, 0.074])
  for (const s of sides) {
    m.box(L, 0.752, 0.648 * s, 0.039, 0.285, 0.428, ink)
    m.box(-L, 0.745, 0.618 * s, 0.04, 0.286, 0.523, ink)
    m.box(L + 0.036, 0.755, 0.649 * s, 0.024, 0.209, 0.031, ink)
    m.box(L + 0.027, 0.755, 0.793 * s, 0.028, 0.2, 0.084, gold)
  }
  m.box(L, 0.73, 0, 0.051, 0.248, 0.865, ink)
  for (let i = -1; i <= 1; i++) m.box(L + 0.03, 0.73 + i * 0.082, 0, 0.02, 0.026, 0.833, chrome)
  m.box(-L, 0.745, 0, 0.051, 0.227, 0.631, ink)
  m.box(-L, 0.745, 0, 0.058, 0.172, 0.535, ivory)
  m.box(L + 0.088, 0.476, 0, 0.05, 0.162, 0.504, ivory)
  for (let j = 0; j < 5; j++) {
    m.box(-L - 0.033, 0.745, (j - 2) * 0.075, 0.012, 0.072, 0.037, blue)
    m.box(L + 0.119, 0.476, (j - 2) * 0.075, 0.012, 0.072, 0.037, blue)
  }
  if (taxi) {
    m.rail([rear + 0.1, 1.542, -0.63], [rear - 0.15, 2.09, -0.63], 0.016, ink)
    m.box(-0.24, 1.571, 0, 0.33, 0.086, 0.79, ink)
    // Overbright tinted lenses hold their colour at dusk without a second draw pass.
    m.box(-0.24, 1.688, 0, 0.277, 0.19, 0.704, new THREE.Color(15, 6.5, 1.38))
    // Small readable TAXI lettering on both sides of the roof beacon.
    const letters = ['111011101010111', '010010101010010', '010011100100010', '010010101010010', '010010101010111']
    for (const s of sides)
      for (const [j, row] of letters.entries())
        for (let i = 0; i < row.length; i++) {
          if (row[i] === '0') continue
          const x = -0.24 + s * 0.143,
            y = 1.755 - j * 0.027,
            z = s * (7 - i) * 0.036
          m.face(ink, [x, y, z], [x, y - 0.027, z], [x, y - 0.027, z - s * 0.036], [x, y, z - s * 0.036])
        }
  }
  return m
}

// A finned open-top cruiser with a two-tone hood, chrome trim and a driver.
function cruiser() {
  const m = new Model()
  const candy = 0xe9417d
  m.panel(0, 0.28, 4.58, 0.57, 1.89, candy)
  m.panel(0, 0.429, 4.63, 0.075, 1.95, chrome)
  m.panel(0, 0.83, 4.47, 0.076, 1.81, ivory)
  m.panel(-0.27, 0.88, 2.39, 0.066, 1.58, 0x9d3657)
  m.box(1.58, 0.92, 0, 1.25, 0.14, 1.72, candy)
  m.box(-1.84, 0.918, 0, 0.7, 0.091, 1.73, candy)
  m.box(0.77, 1.16, 0, 0.046, 0.62, 1.69, glass, 0.51)
  m.rail([0.62, 1.42, -0.87], [0.62, 1.42, 0.87], 0.039, chrome)
  m.box(2.29, 0.725, 0, 0.089, 0.28, 0.889, ink)
  for (let j = -3; j <= 3; j++) m.box(2.34, 0.725, j * 0.114, 0.04, 0.22, 0.04, chrome)
  for (const s of sides) {
    for (const a of sides) {
      m.wheel(a * 1.405, 0.89 * s, 0.353)
      m.box(a * 2.29, 0.405, 0, 0.144, 0.16, 1.762, chrome)
    }
    m.rail([0.62, 1.42, s * 0.84], [0.93, 0.91, s * 0.84], 0.036, chrome)
    m.box(-0.17, 1.012, s * 0.418, 0.17, 0.49, 0.69, ivory, 0.16)
    m.box(-1.16, 0.99, s * 0.418, 0.18, 0.36, 0.61, ivory, 0.18)
    m.box(-1.51, 0.943, s * 0.858, 1.457, 0.165, 0.129, candy, -0.192)
    m.box(-1.51, 1.025, s * 0.858, 1.457, 0.038, 0.136, chrome, -0.192)
    m.box(-0.25, 0.74, s * 0.951, 3.795, 0.07, 0.026, ivory, -0.031)
    m.ball(2.277, 0.752, s * 0.648, 0.087, 0.187, 0.214, chrome)
  }
  m.ball(0.026, 1.091, -0.41, 0.181, 0.25, 0.224, 0x16bdbe)
  m.ball(0.043, 1.34, -0.41, 0.157, 0.174, 0.157, 0xbb674f)
  m.ball(0.017, 1.456, -0.41, 0.168, 0.111, 0.167, ink)
  m.rail([0.119, 1.212, -0.58], [0.39, 1.167, -0.51], 0.059, 0xbb674f)
  return m
}

function surfCar() {
  const m = sedan(0x28bcab, false, true)
  for (const x of [-0.83, 0.26]) {
    m.box(x, 1.625, 0, 0.148, 0.091, 1.54, ink)
    for (const z of [-0.63, 0.63]) m.box(x, 1.569, z, 0.134, 0.119, 0.09, chrome)
  }
  for (const s of sides) {
    const z = s * 0.345
    m.panel(-0.18, 1.678, 3.015, 0.121, 0.613, s > 0 ? gold : coral, 0.26, z)
    m.box(-0.164, 1.811, z, 2.723, 0.025, 0.086, ivory)
    m.face(ink, [-1.43, 1.83, z], [-1.11, 1.83, z], [-1.513, 2.045, z])
    m.box(-0.82, 1.766, z, 0.061, 0.193, 0.655, ink)
    m.box(0.267, 1.766, z, 0.061, 0.193, 0.655, ink)
  }
  return m
}

// Held under the right arm, point up, with a pinstripe along the stringer.
function surfboard() {
  const m = new Model()
  const bands = [-1, -0.78, -0.51, -0.07, 0.07, 0.51, 0.78, 1]
  const colors = [0x25d4be, ivory, 0xff5668, gold, 0xff5668, ivory, 0x25d4be]
  const point = (u: number, v: number): Point => [u, 0.885 + 0.27 * u + v * 0.263 * Math.sqrt(1 - u * u), 0.297]
  for (let i = 0; i < 12; i++) {
    const a = i / 6 - 1,
      b = (i + 1) / 6 - 1
    for (let n = 0; n < colors.length; n++) {
      const y = bands[n],
        h = bands[n + 1]
      m.face(colors[n], point(a, y), point(a, h), point(b, h), point(b, y))
    }
  }
  m.face(0x196584, point(-0.87, 0), point(-0.67, 0), [-0.86, 0.64, 0.47])
  return m
}

function umbrella(fabric: number) {
  const m = new Model()
  m.rail([0.147, 1.017, 0.222], [0.051, 2.224, 0], 0.022, ink)
  m.ball(0.051, 2.254, 0, 0.055, 0.076, 0.055, ink)
  for (let i = 0; i < 12; i++) {
    const point = (index: number, radius: number, y: number): Point => [
      0.051 + radius * Math.cos((index * Math.PI) / 6),
      y,
      radius * Math.sin((index * Math.PI) / 6),
    ]
    const paint = i % 2 ? ivory : fabric
    const a = point(i, 0.454, 2.113),
      b = point(i + 1, 0.454, 2.113)
    m.face(paint, [0.051, 2.236, 0], a, b)
    m.face(paint, a, point(i, 0.711, 1.913), point(i + 1, 0.711, 1.913), b)
  }
  return m
}

function crossingMast() {
  const m = new Model()
  for (const d of sides) {
    const x = 1.319 * d
    m.rail([x, 0.08, 5.39 * d], [x, 5.42, 5.39 * d], 0.084, ink)
    m.rail([x, 5.38, 5.39 * d], [x, 5.38, 1.65 * d], 0.071, ink)
    m.rail([x, 4.68, 5.39 * d], [x, 5.38, 4.14 * d], 0.044, ink)
    m.box(x, 0.517, d * 5.39, 0.25, 0.791, 0.25, ink)
    m.box(x, 0.864, d * 5.39, 0.28, 0.105, 0.28, gold)
    m.box(x, 4.708, d * 2.2, 0.273, 1.42, 0.611, gold)
    m.box(x - d * 0.081, 4.708, d * 2.2, 0.232, 1.341, 0.523, ink)
    m.box(x + d * 0.148, 4.708, d * 2.2, 0.031, 1.313, 0.502, ink)
    for (let j = -1; j <= 1; j++) {
      m.box(x - d * 0.302, 4.885 + j * 0.41, d * 2.2, 0.29, 0.047, 0.483, ink)
      m.ball(x - d * 0.209, 4.693 + j * 0.41, d * 2.2, 0.091, 0.176, 0.176, 0x393553)
    }
    m.box(x, 2.07, d * 5.39, 0.614, 0.66, 0.35, gold)
    m.box(x, 2.07, d * 5.39, 0.543, 0.59, 0.385, ink)
    m.box(-d * 2.01, 0.042, d * 2.31, 0.264, 0.03, 4.4, ivory)
  }
  return m
}

function lenses(state: string) {
  const m = new Model()
  const [offset, color] = state === 'green' ? [-1, 0x2ff99c] : state === 'red' ? [1, 0xff2547] : [0, gold]
  for (const d of sides) {
    const x = 1.319 * d,
      y = 4.693 + 0.41 * offset
    m.ball(x - d * 0.266, y, d * 2.2, 0.131, 0.18, 0.18, color)
    m.box(x + d * 0.168, y, d * 2.2, 0.041, 0.12, 0.354, color)
  }
  return m
}

function walkLight(walk: boolean) {
  const m = new Model()
  for (const d of sides) {
    const x = d * 1.319,
      z = d * 5.39
    if (walk) {
      m.ball(x, 2.235, z, 0.071, 0.071, 0.269, ivory)
      m.box(x, 2.098, z, 0.071, 0.163, 0.42, ivory)
      for (const s of sides) {
        m.box(x + 0.06 * s, 1.97, z, 0.072, 0.19, 0.42, ivory, 0.54 * s)
        m.box(x + 0.097 * s, 2.104, z, 0.131, 0.062, 0.42, ivory, -0.54)
      }
    } else {
      m.box(x, 2.008, z, 0.243, 0.196, 0.42, 0xff4a31)
      for (let i = -2; i < 2; i++) m.box(x + (i + 0.5) * 0.065, 2.16, z, 0.044, 0.131, 0.42, 0xff4a31)
    }
  }
  return m
}

// A shared footprint on the road gives each car two converging beams.
// Unlike per-car point lights this costs one draw call for the whole fleet.
function lightPools(slots: number) {
  const plane = new THREE.PlaneGeometry(5.8, 4.2).rotateX(-Math.PI / 2).translate(2.9, 0.072, 0)
  const alpha = new Uint8Array(64 * 32 * 4)
  for (let x = 0; x < 64; x++)
    for (let y = 0; y < 32; y++) {
      const u = (x + 0.5) / 64,
        v = Math.abs((y + 0.5) / 16 - 1)
      const beam = (v - 0.302) / (0.137 + 0.434 * u)
      const strength = Math.exp(-beam * beam) * Math.min(1, u * 12) * (1 - u) ** 1.65
      alpha.set([255, 255, 255, Math.round(strength * 255)], (y * 64 + x) * 4)
    }
  const map = new THREE.DataTexture(alpha, 64, 32)
  map.magFilter = map.minFilter = THREE.LinearFilter
  map.needsUpdate = true
  const glow = new THREE.MeshBasicMaterial({
    map,
    color: 0xffdfaa,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const mesh = new THREE.InstancedMesh(plane, glow, slots)
  mesh.frustumCulled = false
  mesh.name = 'Headlight pools'
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  return mesh
}

function brakeLights(length: number) {
  const m = new Model()
  for (const s of sides) {
    const bus = length > 3
    m.box(-length - 0.065, bus ? 0.89 : 0.742, (bus ? 0.835 : 0.626) * s, 0.076, 0.25, 0.402, 0xff092d)
  }
  m.box(-length - 0.06, 0.932, 0, 0.08, 0.084, 0.608, 0xff092d)
  return m
}

function stripes() {
  const m = new Model()
  for (let i = 0; i < 10; i++) m.box(0, 0.03, -4.21 + 0.93 * i, 2.1, 0.026, 0.47, ivory)
  return m
}

function lamps(length: number) {
  const m = new Model()
  for (const s of sides) {
    if (length > 3) {
      m.box(length, 0.89, s * 0.835, 0.117, 0.243, 0.488, ivory)
      m.box(-length, 0.89, s * 0.835, 0.117, 0.355, 0.253, coral)
    } else {
      m.box(length, 0.755, s * 0.647, 0.052, 0.214, 0.36, ivory)
      m.box(-length, 0.74, s * 0.626, 0.06, 0.21, 0.45, coral)
      m.box(-length, 0.742, s * 0.626, 0.065, 0.047, 0.45, ivory)
    }
  }
  return m
}

function bus() {
  const m = new Model(),
    mint = 0x00baa9
  m.box(0, 1.5, 0, 9.6, 2.36, 2.43, mint)
  m.box(0, 2.03, 0, 9.64, 1.11, 2.46, blue)
  m.box(0, 2.731, 0, 9.67, 0.18, 2.49, ivory)
  m.box(-0.65, 2.888, 0, 3.1, 0.19, 1.56, chrome)
  for (let i = 0; i < 12; i++) m.box(-1.96 + 0.24 * i, 2.99, 0, 0.097, 0.02, 1.23, ink)
  m.box(0, 1.29, 0, 9.68, 0.245, 2.5, ivory)
  m.box(0, 0.489, 0, 9.72, 0.193, 2.495, ink)
  m.box(4.836, 2.392, 0, 0.05, 0.276, 1.96, ink)
  m.box(4.87, 2.392, -0.51, 0.05, 0.13, 0.811, gold)
  for (const s of sides) {
    for (let j = 0; j < 8; j++) {
      m.box(j * 1.18 - 4.14, 2.04, s * 1.235, 0.98, 0.855, 0.035, glass)
      m.box(j * 1.18 - 4.14, 2.28, s * 1.266, 0.98, 0.05, 0.015, blue)
    }
    for (const a of sides) m.wheel(a * 3.02, s * 1.17, 0.485)
    m.box(s * 4.81, 1.94, 0, 0.15, 0.96, 0.085, mint)
  }
  for (const x of [-1.28, 3.75]) {
    m.box(x, 1.46, 1.29, 1.21, 2.05, 0.05, ink)
    for (const s of sides) m.box(x + s * 0.28, 1.55, 1.32, 0.46, 1.67, 0.04, blue)
  }
  return m
}

function vessel(sail: boolean, paint: number) {
  const m = new Model()
  // Bow, transom and painted waterline.
  const hull = [
    [-2.73, 1.0],
    [-1, 1.22],
    [1.4, 1.13],
    [2.43, 0.65],
    [3.14, 0],
    [2.43, -0.65],
    [1.4, -1.13],
    [-1, -1.22],
    [-2.73, -1],
  ]
  const pt = (i: number, h: number, scale: number): Point => [hull[i][0] * scale, h, hull[i][1] * scale]
  m.face(ivory, ...hull.map((_, i) => pt(i, 0.72, 1)))
  for (let i = 0; i < hull.length; i++) {
    const j = (i + 1) % hull.length
    for (const [y, h, a, b, c] of [
      [-0.36, 0.18, 0.78, 0.91, blue],
      [0.18, 0.52, 0.91, 0.97, ivory],
      [0.52, 0.61, 0.97, 0.99, paint],
      [0.61, 0.72, 0.99, 1, ivory],
    ])
      m.face(c, pt(i, y, a), pt(j, y, a), pt(j, h, b), pt(i, h, b))
  }
  // The bow pulpit follows the changing beam of the hull.
  for (let i = 2; i <= 6; i++) {
    m.rail(pt(i, 0.718, 0.94), pt(i, 1.088, 0.96), 0.025, blue)
    if (i < 6) {
      m.rail(pt(i, 1.088, 0.96), pt(i + 1, 1.088, 0.96), 0.033, chrome)
      m.rail(pt(i, 0.748, 0.95), pt(i + 1, 0.748, 0.95), 0.032, paint)
    }
  }
  m.panel(1.895, 0.724, 0.71, 0.057, 0.795, blue)
  m.panel(1.895, 0.78, 0.614, 0.032, 0.67, glass)
  m.box(1.895, 0.81, 0, 0.61, 0.023, 0.042, shine)
  for (const s of sides) {
    m.rail([-2.4, 0.89, s * 1.006], [-2.4, 0.39, s * 1.104], 0.088, ivory)
    m.rail([-2.4, 0.55, s * 1.074], [-2.4, 0.48, s * 1.096], 0.092, coral)
    m.box(
      1.2,
      0.79,
      s * 0.99,
      0.15,
      0.112,
      0.122,
      s > 0 ? new THREE.Color(20, 0.05, 0.02) : new THREE.Color(0.015, 12, 0.15),
    )
  }
  m.box(-0.97, 0.73, 0, 2.8, 0.16, 1.75, paint)
  m.box(-1.91, 0.91, 0, 0.46, 0.31, 1.66, ivory)
  if (sail) {
    m.box(0.17, 4.45, 0, 0.082, 7.62, 0.082, ink)
    m.box(-1.11, 1.53, 0, 2.8, 0.084, 0.08, ink)
    m.box(0.15, 1, 0, 2.35, 0.57, 1.56, ivory)
    m.box(0.15, 1.08, 0, 2.36, 0.19, 1.58, blue)
    // Stitched panels bow out towards leeward. The two sails share the mast.
    for (const s of sides) {
      const peak = s < 0 ? 8.0 : 7.46,
        root = s < 0 ? 0.08 : 0.26,
        span = s < 0 ? -2.54 : 2.57
      const cloth = (u: number, v: number): Point => [
        root + span * u * (1 - v),
        peak * v + (1 - v) * (s < 0 ? 1.63 : 1.46 - 0.46 * u),
        (0.39 * Math.sin(Math.PI * u) + (s > 0 ? 0.23 * u : 0)) * (1 - v),
      ]
      const bands = [0, 0.076, 0.295, 0.39, 0.432, 0.67, 0.69, 0.89, 1]
      for (let i = 1; i < bands.length; i++)
        for (let j = 0; j < 6; j++) {
          const a = j / 6,
            b = (j + 1) / 6,
            lo = bands[i - 1],
            hi = bands[i]
          const tone = i === 3 ? paint : i === 4 ? coral : i === 6 ? 0x8898ae : ivory
          if (hi === 1) m.face(tone, cloth(a, lo), cloth(b, lo), cloth(a, 1))
          else m.face(tone, cloth(a, lo), cloth(b, lo), cloth(b, hi), cloth(a, hi))
        }
      m.rail([0.17, 8.07, 0], [s * 2.64, 0.784, 0.2], 0.019, blue)
      m.rail([0.17, 6.07, 0], [-0.027, 0.727, s * 1.134], 0.018, chrome)
      m.box(0.36, 1.089, 0.806 * s, 0.066, 0.211, 0.042, ivory)
    }
    m.face(coral, [0.12, 8.27, 0], [-1, 8.05, 0.18], [0.12, 7.86, 0])
  } else {
    m.panel(-2.87, 0.071, 0.68, 0.937, 0.633, ink)
    m.panel(-2.87, 0.91, 0.69, 0.085, 0.64, coral)
    m.panel(-2.87, 1.008, 0.574, 0.047, 0.526, blue)
    for (const s of sides) {
      m.box(-0.16, 1.264, 0.97 * s, 1.73, 0.03, 0.045, chrome)
      m.rail([0.623, 1.473, 0.86 * s], [0.022, 1.052, 0.973 * s], 0.034, ivory)
      m.box(0.755, 1.135, 0.847 * s, 0.089, 0.8, 0.053, chrome, 0.42)
    }
    m.box(0.787, 1.158, 0, 0.06, 0.778, 0.035, ivory, 0.42)
    m.box(0.795, 1.159, 0.478, 0.026, 0.747, 0.123, shine, 0.42)
    m.box(0.616, 1.505, 0, 0.121, 0.062, 1.76, ivory)
    m.box(0.75, 1.13, 0, 0.084, 0.78, 1.72, glass, 0.42)
    for (const s of sides) {
      m.box(-0.55, 0.92, 0.995 * s, 3.57, 0.33, 0.17, ivory)
      m.box(-1.41, 1.41, s * 0.79, 0.069, 1.34, 0.069, chrome)
      m.box(0.66, 1.41, s * 0.79, 0.069, 1.34, 0.069, chrome, 0.18)
      m.box(-0.65, 1.11, s * 0.47, 0.52, 0.58, 0.44, ivory)
    }
    m.box(-0.42, 2.076, 0, 2.5, 0.11, 1.9, paint)
    m.box(-0.42, 2.14, 0, 2.51, 0.048, 1.91, ivory)
    // Life buoy fastened on the hardtop, with a pair of steel lashings.
    for (const s of sides) {
      m.box(-0.405, 2.172, 0.88 * s, 2.35, 0.024, 0.083, paint)
      m.box(0.69, 2.198, 0.66 * s, 0.054, 0.074, 0.348, chrome)
    }
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8,
        b = a + Math.PI / 8
      const ring = (t: number, u: number): Point => {
        const r = 0.476 + 0.106 * Math.cos(u)
        return [-0.876 + r * Math.cos(t), 2.254 + 0.106 * Math.sin(u), r * Math.sin(t)]
      }
      for (let j = 0; j < 6; j++) {
        const u = (j * Math.PI) / 3,
          v = u + Math.PI / 3
        m.face(i % 4 === 2 ? ivory : coral, ring(a, u), ring(a, v), ring(b, v), ring(b, u))
      }
    }
    m.rail([0.246, 2.152, -0.455], [0.083, 2.864, -0.455], 0.021, ink)
    m.ball(0.083, 2.882, -0.455, 0.058, 0.074, 0.058, coral)
    m.box(-0.27, 1.3, 0.39, 0.42, 0.5, 0.41, coral)
    m.rail([-0.12, 1.446, 0.563], [0.228, 1.333, 0.517], 0.069, 0xce855d)
    m.ball(-0.25, 1.68, 0.39, 0.19, 0.24, 0.19, 0xce855d)
    m.box(-0.22, 1.81, 0.39, 0.4, 0.11, 0.35, ivory)
  }
  return m
}

function gullBody() {
  const m = new Model()
  m.ball(0, 0, 0, 0.637, 0.181, 0.184, ivory)
  m.ball(0.433, 0.069, 0, 0.222, 0.183, 0.16, ivory)
  m.ball(0.693, 0.074, 0, 0.167, 0.054, 0.055, gold)
  m.ball(0.779, 0.041, 0, 0.038, 0.031, 0.047, coral)
  for (const s of sides) {
    m.ball(0.523, 0.133, 0.124 * s, 0.033, 0.037, 0.027, ink)
    m.rail([-0.333, -0.081, 0.061 * s], [-0.546, -0.104, 0.09 * s], 0.024, 0xee864c)
    m.face(0xd4e1e5, [-0.386, 0.028, 0], [-0.792, 0.09, 0.224 * s], [-0.72, 0.041, 0.28 * s])
  }
  m.face(ivory, [-0.296, 0, 0], [-0.843, 0.082, 0.24], [-0.792, 0.093, -0.241])
  return m
}
function wing(s: number) {
  const m = new Model()
  const a: Point = [0.219, 0.266, s * 0.92],
    b: Point = [-0.228, 0.206, s * 0.854]
  const c: Point = [-0.037, 0.183, s * 1.499],
    d: Point = [-0.324, 0.114, s * 1.443]
  m.face(ivory, [-0.342, 0, 0], [0.176, 0, 0], a, b)
  m.face(0xf4f6ff, b, a, c, d)
  // Curved black primaries with small notches at the tips.
  m.face(0xc8d4e2, [-0.33, 0.007, 0], b, [-0.29, 0.163, s * 0.872], [-0.384, -0.011, s * 0.19])
  const outer: Point = [-0.304, 0.097, s * 1.722],
    inner: Point = [-0.417, 0.084, s * 1.578]
  m.face(ink, c, d, inner, outer)
  const tipRoot = (u: number): Point => [
    outer[0] + (inner[0] - outer[0]) * u,
    outer[1] + (inner[1] - outer[1]) * u,
    outer[2] + (inner[2] - outer[2]) * u,
  ]
  for (let j = 0; j < 3; j++) {
    const x = -0.531 - j * 0.031,
      z = 1.879 - j * 0.108
    m.face(ink, tipRoot(j / 3), tipRoot((j + 1) / 3), [x - 0.014, 0.052, s * (z - 0.067)], [x, 0.061, s * z])
  }
  return m
}

interface Simulation extends WebAssembly.Exports {
  memory: WebAssembly.Memory
  sample(t: number): number
  count(): number
  streetPeriod(): number
  cars(): number
  people(): number
  boats(): number
  wakes(): number
}

function makeFoam(scene: THREE.Scene, sim: Simulation) {
  const n = 24,
    ribbons = 4
  const trails = new Float32Array(sim.memory.buffer, sim.wakes(), sim.boats() * n * 6)
  const g = new THREE.BufferGeometry()
  const position = new THREE.BufferAttribute(new Float32Array(sim.boats() * n * ribbons * 6), 3)
  position.setUsage(THREE.DynamicDrawUsage)
  const idx: number[] = []
  for (let j = 0; j < position.count; j += 2)
    if ((j / 2) % n < n - 1) idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2)
  // The sides of the wake lose opacity as the bubbles disperse astern.
  const bubbles = new Float32Array(position.count * 4)
  for (let v = 0; v < position.count; v++) {
    const station = Math.floor(v / 2) % n,
      side = v % 2
    const taper = 1 - station / (n - 1)
    const opacity = taper * (side ? 0.84 : 0.37) * (0.84 + 0.16 * Math.sin(station * 3.615))
    bubbles.set([1, 1, 1, opacity], v * 4)
  }
  g.setAttribute('color', new THREE.BufferAttribute(bubbles, 4))
  g.setIndex(idx)
  g.setAttribute('position', position)
  const mesh = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      color: 0xe3ffff,
      side: THREE.DoubleSide,
      transparent: true,
      vertexColors: true,
      depthWrite: false,
    }),
  )
  mesh.frustumCulled = false
  scene.add(mesh)
  return (t: number) => {
    let j = 0
    for (let i = 0; i < sim.boats(); i++) {
      for (let line = 0; line < ribbons; line++) {
        const side = line % 2 === 0 ? -1 : 1
        for (let k = 0; k < n; k++) {
          const p = (n * i + k) * 6,
            u = k / (n - 1)
          const curl = Math.sin(0.97 * k + line * 4 + t * 2.35)
          const offset = side * (0.85 + u * (line < 2 ? 2.44 : 1.46) + 0.12 * curl)
          const width = (1 - u) * (line < 2 ? 0.432 : 0.264) * (0.78 + curl * 0.42)
          const a = trails[p + 3]
          for (const edge of sides) {
            const d = offset + width * edge
            position.setXYZ(j++, trails[p] + d * Math.sin(a), -4.94, trails[p + 2] + d * Math.cos(a))
          }
        }
      }
    }
    position.needsUpdate = true
  }
}

export async function createLife(scene: THREE.Scene) {
  const bytes = await (await fetch(binary)).arrayBuffer()
  const { instance } = await WebAssembly.instantiate(bytes, {
    env: { sin: Math.sin, cos: Math.cos, atan2: Math.atan2 },
  })
  const sim = instance.exports as Simulation
  const poses = new Float32Array(sim.memory.buffer, sim.sample(0), sim.count() * 6)
  const water = sim.cars(),
    walkers = water + sim.boats(),
    sky = walkers + sim.people()
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })
  const batches: THREE.InstancedMesh[] = []
  const luminous = new THREE.MeshBasicMaterial({ vertexColors: true })
  function batch(model: Model, n: number, subject = '', lit = false) {
    const mesh = new THREE.InstancedMesh(model.build(), lit ? luminous : material, n)
    mesh.castShadow = mesh.receiveShadow = !lit
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    if (subject) {
      mesh.userData.life = subject
      mesh.userData.trackIds = new Int32Array(n)
    }
    batches.push(mesh)
    scene.add(mesh)
    return mesh
  }

  const period = sim.streetPeriod(),
    maxCopies = 5
  // At most six additional compacts per inland tile, sharing the city fleet.
  const localSlots = 6 * 128
  // Landmark loops plus 12 walkers per coastal tile. Each street period spans
  // three tiles, with one extra tile for views that straddle the seam.
  const coastalSlots = 62 + 12 * (3 * maxCopies + 1) + maxCopies * 4
  const vehicleSlots = sim.cars() * maxCopies,
    walkerSlots = sim.people() * maxCopies + coastalSlots
  const cars = [
    batch(sedan(gold, true), vehicleSlots, 'taxi'),
    batch(sedan(0xfc6c58), vehicleSlots),
    batch(sedan(0xffa2c9, false, true), vehicleSlots + localSlots),
    batch(sedan(0x393259), vehicleSlots),
    batch(sedan(ivory), vehicleSlots),
    batch(sedan(0x64dcda, false, true), vehicleSlots + localSlots),
    batch(bus(), vehicleSlots),
    batch(cruiser(), vehicleSlots),
    batch(surfCar(), vehicleSlots),
  ]
  const lengths = [2.29, 1.85, 4.81]
  const lights = lengths.map((size) =>
    batch(lamps(size), vehicleSlots + (size === 1.85 ? localSlots : 0), '', true),
  )
  const brake = lengths.map((length) => batch(brakeLights(length), vehicleSlots, '', true))
  const pools = lightPools(vehicleSlots + localSlots)
  batches.push(pools)
  scene.add(pools)
  const masts = batch(crossingMast(), maxCopies)
  const zebras = batch(stripes(), maxCopies)
  const phases = {
    red: batch(lenses('red'), maxCopies, '', true),
    amber: batch(lenses('amber'), maxCopies, '', true),
    green: batch(lenses('green'), maxCopies, '', true),
  }
  const walk = batch(walkLight(true), maxCopies, '', true)
  const wait = batch(walkLight(false), maxCopies, '', true)
  const boards = batch(surfboard(), 28)
  boards.name = 'Beach surfboards'
  const parasols = [0xffb515, 0xfb4956, 0x23bfb6].map((fabric, index) => {
    const mesh = batch(umbrella(fabric), walkerSlots)
    mesh.name = index === 0 ? 'Rain umbrellas' : index === 1 ? 'Coral umbrellas' : 'Sea green umbrellas'
    return mesh
  })
  const fleet = [
    0, 7, 3, 5, 0, 2, 1, 4, 3, 0, 8, 2, 6, 4, 0, 7, 2, 5, 0, 3, 4, 7, 0, 2, 3, 8, 0, 4, 1, 6, 3, 2, 0, 7, 3, 5,
  ]
  const boatTypes = [0, 1, 2, 0, 1, 1]
  const boats = [
    batch(vessel(false, coral), sim.boats(), 'boat'),
    batch(vessel(true, blue), sim.boats(), 'boat'),
    batch(vessel(false, blue), sim.boats(), 'boat'),
  ]
  const walkPerson = streetPeople(batch, walkerSlots)
  const birds = batch(gullBody(), sim.count() - sky, 'gull')
  const wings = sides.map((s) => batch(wing(s), sim.count() - sky, 'gull'))
  const foam = makeFoam(scene, sim)
  const object = new THREE.Object3D(),
    joint = new THREE.Matrix4(),
    transform = new THREE.Matrix4()
  const taxi = new THREE.Vector3(),
    boat = new THREE.Vector3(),
    gull = new THREE.Vector3()
  let currentId = 0
  function place(mesh: THREE.InstancedMesh, matrix = object.matrix) {
    if (mesh.userData.trackIds) mesh.userData.trackIds[mesh.count] = currentId
    mesh.setMatrixAt(mesh.count++, matrix)
  }
  const beamOrigins = lengths.map((length) => new THREE.Matrix4().makeTranslation(length, 0, 0))
  function headlights(lens: number) {
    place(lights[lens])
    if (pools.material.opacity > 0) place(pools, transform.multiplyMatrices(object.matrix, beamOrigins[lens]))
  }
  function pedestrian(i: number, cycle: number, bob: number, walking = 1, surfing = false, pitch = 1.18) {
    const prop = surfing ? 'board' : rain > 0.1 + ((i * 0.371) % 1) * 0.92 ? 'rain' : null
    if (prop === 'board') place(boards)
    else if (prop === 'rain') place(parasols[i % parasols.length])
    walkPerson(object.matrix, i, sampled, cycle, pitch, walking, bob, prop)
  }
  const stride = sim.count()
  // Tracking and culling must use the same frame of the simulation.
  let sampled = -1,
    hour: number | undefined,
    rain = 0,
    visit = 0
  const trafficAudio = trafficField()
  const speeds = new Float32Array(water)
  const braking = new Uint8Array(water)
  const lanes = Array.from({ length: water }, (_, i) => laneTiming(poses[i * 6], i, period))
  // The unmodified WASM sampler is still available to callers without a
  // day clock. Apply the stop curve to a shared pose before any picking,
  // instancing or follow camera reads it, even on a paused frame.
  function sample(t: number, cityHour = hour, rainfall = rain, seed = visit) {
    rain = rainfall
    visit = seed
    const resample = (cityHour === undefined) !== (hour === undefined) || t !== sampled
    hour = cityHour
    if (!resample) return
    sampled = t
    sim.sample(t)
    if (hour !== undefined) {
      for (let i = 0; i < water; i++) {
        const lane = lanes[i](t)
        speeds[i] = Math.abs(lane.velocity)
        braking[i] = Number(lane.braking)
        poses[i * 6] -= lane.delay
      }
    }
    taxi.fromArray(poses)
    boat.fromArray(poses, water * 6)
    gull.fromArray(poses, sky * 6)
  }
  function update(
    t: number,
    density: number,
    focusX: number,
    radius: number,
    focusZ: number,
    trackedId?: number,
    tiles: Tile[] = [],
  ) {
    sample(t)
    trafficAudio.reset(focusX, focusZ)
    for (const mesh of batches) mesh.count = 0
    const reach = Math.min(radius + 8, (period * maxCopies) / 2)
    const streetVisible = Math.abs(focusZ) <= radius + 10
    const demand = hour === undefined ? { cars: 1, foot: 1, beach: 1 } : demandAt(hour, rain)
    const traffic = Math.min(1, density * demand.cars)
    const crowd = Math.min(1, density * demand.foot)
    const beach = Math.min(1, density * demand.beach)
    const offset = (visit >>> 0) % 103
    const night = THREE.MathUtils.smoothstep(Math.abs((hour ?? 12) - 12), 5, 8)
    pools.material.opacity = 0.21 * night + 0.075 * rain
    if (streetVisible && hour !== undefined) {
      const light = signalAt(t)
      const first = Math.ceil((focusX - reach - crossing) / period)
      const end = Math.ceil((focusX + reach - crossing) / period)
      for (let copy = first; copy < end; copy++) {
        object.position.set(crossing + copy * period, 0, 0)
        object.rotation.set(0, 0, 0)
        object.updateMatrix()
        place(masts)
        if (copy !== 0) place(zebras)
        place(phases[light.cars])
        place(light.walk ? walk : wait)
        for (let n = 0; n < 4; n++) {
          if (density <= [0, 0.19, 0.51, 0.74][n]) continue
          const person = crossingWalker(t, n)
          object.position.set(person.x + copy * period, person.y, person.z)
          object.rotation.set(0, person.yaw, 0)
          object.updateMatrix()
          pedestrian(n + offset, person.cycle, 0.09 * person.phase ** 2, person.walking, false, 1.289)
        }
      }
    }
    for (let i = 0; i < stride; i++) {
      const p = i * 6,
        phase = poses[p + 4],
        x = poses[p]
      const roadUser = i < water || (i >= walkers && i < sky)
      if (roadUser && !streetVisible) continue
      // One copy of each boat and bird, and only visible repeats of the boulevard.
      const first = roadUser ? Math.ceil((focusX - reach - x) / period) : 0
      const end = roadUser ? Math.ceil((focusX + reach - x) / period) : 1
      if (first >= end) continue
      object.position.fromArray(poses, p)
      object.rotation.set(poses[p + 5], poses[p + 3], 0, 'YXZ')
      object.updateMatrix()
      for (let copy = first; copy < end; copy++) {
        currentId = i + copy * stride
        object.matrix.elements[12] = x + copy * period
        if (i < water) {
          const type = fleet[i]
          const priority = i === 0 || i === water / 2 || type === 6 || (i % 9 === 5 && traffic > 0.4)
          if (currentId !== trackedId && (traffic === 0 || (!priority && ((i + offset) * 0.618) % 1 >= traffic)))
            continue
          const lens = type === 6 ? 2 : type === 2 || type === 5 || type === 8 ? 1 : 0
          trafficAudio.car(
            object.matrix.elements[12],
            poses[p + 2],
            i < water / 2 ? speeds[i] : -speeds[i],
            type === 6,
          )
          place(cars[type])
          headlights(lens)
          if (braking[i]) place(brake[lens])
        } else if (i < walkers) {
          place(boats[boatTypes[i - water]])
        } else if (i < sky) {
          if (((i + offset) * 0.618) % 1 >= crowd) continue
          pedestrian(i + offset, (t * 1.2) / 1.18 + (i - walkers) * 0.61, 0.03 * (phase / 0.45) ** 2)
        } else {
          place(birds)
          for (let k = 0; k < 2; k++) {
            joint.makeRotationX(-sides[k] * phase)
            place(wings[k], transform.multiplyMatrices(object.matrix, joint))
          }
        }
      }
    }
    coastalWalkers(
      t,
      crowd,
      tiles,
      (x, y, z, yaw, phase, outfit, cycle) => {
        if (Math.abs(x - focusX) > reach || Math.abs(z - focusZ) > radius + 8) return
        object.position.set(x, y, z)
        object.rotation.set(0, yaw, 0)
        object.updateMatrix()
        const surfing =
          outfit < 28 && outfit % 5 === 0 && rain < 0.29 && hour !== undefined && hour >= 7 && hour < 19
        pedestrian(outfit + offset, cycle, 0.03 * (phase / 0.45) ** 2, 1, surfing)
      },
      beach,
    )
    localTraffic(tiles, t, traffic, (x, z, east, pink) => {
      if (lights[1].count >= lights[1].instanceMatrix.count) return
      object.position.set(x, 0, z)
      object.rotation.set(0, east ? 0 : Math.PI, 0)
      object.updateMatrix()
      trafficAudio.car(x, z, east ? 5 : -5, false)
      place(cars[pink ? 2 : 5])
      headlights(1)
    })
    for (const mesh of batches) {
      if (mesh.count) mesh.instanceMatrix.needsUpdate = true
      if (mesh.count && mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      mesh.boundingSphere = null
    }
    foam(t)
  }
  sample(0)
  return {
    sample,
    update,
    taxi,
    boat,
    gull,
    trafficAudio,
    trafficCount: () => cars.reduce((sum, mesh) => sum + mesh.count, 0),
    position(id: number) {
      // Floor division also decodes IDs for copies west of the source district.
      const copy = Math.floor(id / stride)
      const pos = new THREE.Vector3().fromArray(poses, (id - copy * stride) * 6)
      pos.x += copy * period
      return pos
    },
  }
}
