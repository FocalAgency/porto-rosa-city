import * as THREE from 'three'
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

// One vertex-coloured geometry per model, shared by all its instances.
class Model {
  private xyz: number[] = []
  private colors: number[] = []
  private add(g: THREE.BufferGeometry, c: THREE.ColorRepresentation) {
    const p = g.getAttribute('position'),
      col = new THREE.Color(c)
    for (let j = 0; j < (g.index?.count ?? p.count); j++) {
      const i = g.index ? g.index.getX(j) : j
      this.xyz.push(p.getX(i), p.getY(i), p.getZ(i))
      this.colors.push(col.r, col.g, col.b)
    }
    g.dispose()
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, c: THREE.ColorRepresentation, angle = 0) {
    this.add(new THREE.BoxGeometry(w, h, d).rotateZ(angle).translate(x, y, z), c)
  }
  ball(x: number, y: number, z: number, w: number, h: number, d: number, c: number) {
    this.add(new THREE.IcosahedronGeometry(1, 0).scale(w, h, d).translate(x, y, z), c)
  }
  face(c: number, ...pts: Point[]) {
    const col = new THREE.Color(c)
    for (let i = 2; i < pts.length; i++)
      for (const v of [pts[0], pts[i - 1], pts[i]]) {
        this.xyz.push(...v)
        this.colors.push(col.r, col.g, col.b)
      }
  }
  rail(a: Point, b: Point, r: number, c: number) {
    const start = new THREE.Vector3(...a),
      end = new THREE.Vector3(...b)
    const direction = end.clone().sub(start)
    const rotation = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize(),
    )
    const center = start.lerp(end, 0.5)
    this.add(
      new THREE.CylinderGeometry(r, r, direction.length(), 5, 1, true)
        .applyQuaternion(rotation)
        .translate(center.x, center.y, center.z),
      c,
    )
  }
  // Faceted shoulders catch a narrow line of sun on the bodywork.
  panel(x: number, y: number, w: number, h: number, d: number, c: number, corner = 0.126) {
    const ring = (y0: number, bevel: number): Point[] => {
      const u = w * 0.5 - bevel,
        v = d * 0.5 - bevel,
        cut = corner - bevel * 0.5
      return [
        [u, v - cut],
        [u, -v + cut],
        [u - cut, -v],
        [-u + cut, -v],
        [-u, -v + cut],
        [-u, v - cut],
        [-u + cut, v],
        [u - cut, v],
      ].map(([a, b]) => [x + a, y + y0, b])
    }
    const bevel = Math.min(h * 0.35, corner * 0.6)
    const foot = ring(0, 0),
      band = ring(h - bevel, 0),
      top = ring(h, bevel)
    this.face(c, ...top)
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8
      this.face(c, foot[i], foot[j], band[j], band[i])
      this.face(c, band[i], band[j], top[j], top[i])
    }
  }
  wheel(x: number, z: number, r: number) {
    const side = Math.sign(z)
    this.add(new THREE.CylinderGeometry(r, r, 0.23, 12).rotateX(Math.PI / 2).translate(x, r, z), ink)
    this.add(
      new THREE.CylinderGeometry(r * 0.58, r * 0.58, 0.04, 10)
        .rotateX(Math.PI / 2)
        .translate(x, r, z + 0.12 * side),
      chrome,
    )
    this.add(
      new THREE.CylinderGeometry(r * 0.3, r * 0.3, 0.05, 8).rotateX(Math.PI / 2).translate(x, r, z + 0.14 * side),
      ivory,
    )
  }
  build() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3))
    g.computeVertexNormals()
    return g
  }
}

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

function walker(top: number, skin: number, hat: boolean) {
  const m = new Model()
  // Small outfit differences remain readable at boulevard scale.
  const hair = top === ivory ? 0x794429 : top === gold ? 0x7f3244 : ink
  m.ball(0, 1.084, 0, 0.217, 0.372, 0.282, top)
  m.panel(0, 0.855, 0.316, 0.087, 0.412, top, 0.054)
  m.box(0, 1.39, 0, 0.172, 0.152, 0.201, skin)
  for (const s of sides) {
    m.ball(0, 1.252, s * 0.221, 0.109, 0.143, 0.106, top)
    if (!hat && top !== blue) m.ball(0.166, 1.545, s * 0.068, 0.026, 0.029, 0.022, ink)
    if (hat || top === blue) {
      m.box(0.145, 1.574, 0.078 * s, 0.067, 0.066, 0.137, ink)
      m.box(0.043, 1.583, 0.147 * s, 0.216, 0.037, 0.031, ink)
    }
  }
  if (top === blue || top === ivory) {
    m.box(-0.213, 1.109, 0, 0.173, 0.347, 0.332, top === ivory ? coral : gold)
    m.box(-0.225, 1.146, 0, 0.183, 0.041, 0.339, ivory)
    for (const s of sides) {
      const z = 0.144 * s
      m.rail([-0.212, 1.231, z], [-0.056, 1.397, z], 0.031, 0x7a5143)
      m.rail([-0.056, 1.397, z], [0.119, 1.331, z], 0.031, 0x7a5143)
      m.rail([0.119, 1.331, z], [0.164, 1.076, z], 0.031, 0x7a5143)
      m.rail([0.164, 1.076, z], [-0.17, 1.044, z], 0.031, 0x7a5143)
    }
  }
  if (top === gold) {
    m.ball(-0.166, 1.589, 0, 0.133, 0.125, 0.123, hair)
    m.ball(-0.179, 1.472, 0, 0.095, 0.137, 0.084, hair)
  }
  m.box(0, 0.798, 0, 0.309, 0.203, 0.397, ink)
  m.ball(0.025, 1.542, 0, 0.183, 0.231, 0.179, skin)
  m.ball(-0.035, 1.652, 0, 0.19, 0.154, 0.189, hair)
  if (hat) {
    m.panel(0.024, 1.68, 0.56, 0.048, 0.476, ivory, 0.146)
    m.ball(0, 1.762, 0, 0.206, 0.141, 0.196, gold)
  }
  return m
}
function limb(s: number, arm: boolean) {
  const m = new Model()
  if (arm) {
    m.ball(0, -0.191, s * 0.257, 0.077, 0.185, 0.079, 0xffffff)
    m.box(0.044, -0.428, s * 0.26, 0.114, 0.295, 0.109, 0xffffff, 0.28)
    m.ball(0.101, -0.595, s * 0.26, 0.069, 0.097, 0.069, 0xffffff)
  } else {
    m.box(0, -0.345, s * 0.115, 0.147, 0.691, 0.169, blue)
    m.box(0, -0.608, s * 0.115, 0.156, 0.062, 0.178, 0x728cac)
    m.box(0.056, -0.706, s * 0.115, 0.274, 0.121, 0.154, ivory)
    m.box(0.068, -0.712, s * 0.192, 0.082, 0.037, 0.02, coral, 0.35)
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
  const coastalSlots = 62 + 12 * (3 * maxCopies + 1)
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
  ]
  const lights = [2.29, 1.85, 4.81].map((size) =>
    batch(lamps(size), vehicleSlots + (size === 1.85 ? localSlots : 0), '', true),
  )
  const fleet = [
    0, 4, 3, 5, 0, 2, 1, 4, 3, 0, 5, 2, 6, 4, 0, 3, 2, 5, 0, 3, 4, 1, 0, 2, 3, 5, 0, 4, 1, 6, 3, 2, 0, 4, 3, 5,
  ]
  const boatTypes = [0, 1, 2, 0, 1, 1]
  const boats = [
    batch(vessel(false, coral), sim.boats(), 'boat'),
    batch(vessel(true, blue), sim.boats(), 'boat'),
    batch(vessel(false, blue), sim.boats(), 'boat'),
  ]
  const outfits: [number, number, boolean][] = [
    [coral, 0xffc890, true],
    [blue, 0xb86649, false],
    [0x19baa4, 0x975332, true],
    [gold, 0xf4ab85, false],
    [ivory, 0xdf975e, false],
  ]
  const people = outfits.map((outfit) => batch(walker(...outfit), walkerSlots))
  for (const mesh of people) mesh.name = 'Pedestrians'
  const skinTones = outfits.map(([, skin]) => new THREE.Color(skin))
  const arms = sides.map((s) => batch(limb(s, true), walkerSlots))
  const legs = sides.map((s) => batch(limb(s, false), walkerSlots))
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
  function pedestrian(i: number, phase: number) {
    place(people[i % people.length])
    for (let k = 0; k < 2; k++) {
      joint.makeRotationZ(sides[k] * phase).setPosition(0, 0.766, 0)
      place(legs[k], transform.multiplyMatrices(object.matrix, joint))
      joint.makeRotationZ(-sides[k] * phase).setPosition(0, 1.283, 0)
      // A moving view changes which pedestrian owns a given slot.
      arms[k].setColorAt(arms[k].count, skinTones[i % skinTones.length])
      place(arms[k], transform.multiplyMatrices(object.matrix, joint))
    }
  }
  const stride = sim.count()
  // Tracking and culling must use the same frame of the simulation.
  let sampled = -1
  function sample(t: number) {
    if (t === sampled) return
    sampled = t
    sim.sample(t)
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
    for (const mesh of batches) mesh.count = 0
    const reach = Math.min(radius + 8, (period * maxCopies) / 2)
    const streetVisible = Math.abs(focusZ) <= radius + 10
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
          if (i !== 0 && type !== 6 && currentId !== trackedId && (i * 0.618) % 1 >= density) continue
          place(cars[type])
          place(lights[type === 6 ? 2 : type === 2 || type === 5 ? 1 : 0])
        } else if (i < walkers) {
          place(boats[boatTypes[i - water]])
        } else if (i < sky) {
          if ((i * 0.618) % 1 >= density) continue
          pedestrian(i, phase)
        } else {
          place(birds)
          for (let k = 0; k < 2; k++) {
            joint.makeRotationX(-sides[k] * phase)
            place(wings[k], transform.multiplyMatrices(object.matrix, joint))
          }
        }
      }
    }
    coastalWalkers(t, density, tiles, (x, y, z, yaw, phase, outfit) => {
      if (Math.abs(x - focusX) > reach || Math.abs(z - focusZ) > radius + 8 || arms[0].count >= walkerSlots) return
      object.position.set(x, y, z)
      object.rotation.set(0, yaw, 0)
      object.updateMatrix()
      pedestrian(outfit, phase)
    })
    localTraffic(tiles, t, density, (x, z, east, pink) => {
      if (lights[1].count >= lights[1].instanceMatrix.count) return
      object.position.set(x, 0, z)
      object.rotation.set(0, east ? 0 : Math.PI, 0)
      object.updateMatrix()
      place(cars[pink ? 2 : 5])
      place(lights[1])
    })
    for (const mesh of batches) {
      if (mesh.count) mesh.instanceMatrix.needsUpdate = true
      mesh.boundingSphere = null
    }
    for (const arm of arms) if (arm.count && arm.instanceColor) arm.instanceColor.needsUpdate = true
    foam(t)
  }
  sample(0)
  return {
    sample,
    update,
    taxi,
    boat,
    gull,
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
