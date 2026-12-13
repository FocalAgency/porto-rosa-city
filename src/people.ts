import * as THREE from 'three'
import { Model } from './model.ts'

const ink = 0x24233d,
  milk = 0xfff4dc,
  sun = 0xffb800,
  sea = 0x077b83,
  coral = 0xfe484a,
  denim = 0x255280
// Shirt, shorts or trousers, complexion, hair, accent, headdress and height.
const wardrobe = [
  [coral, ink, 0xffbd8d, 0x723733, milk, 'visor', 0.98],
  [denim, 0xf3be7f, 0xb66545, 0x241a27, sun, 'crop', 1.07],
  [0x19baa4, milk, 0x904832, ink, coral, 'straw', 1],
  [sun, denim, 0xf4ad82, 0x822c25, coral, 'tail', 0.95],
  [milk, 0x258488, 0xe39b61, 0x442530, coral, 'cap', 1.04],
  [0xac73ed, ink, 0x824735, ink, 0xffc248, 'curls', 1.01],
  [0x55cfff, denim, 0xf0ac83, 0xa05b35, milk, 'crop', 1.04],
  [milk, coral, 0xe0a175, ink, sea, 'bob', 0.97],
  [0xff6682, 0xffedbe, 0x653327, 0x231b25, 0xffc240, 'cap', 1.06],
  [0x085f66, ink, 0xa25833, ink, 0xf7d4a4, 'curls', 1.02],
  [0xf37b34, 0x63558b, 0xf3b883, 0x592d1e, milk, 'straw', 0.96],
  [ink, 0x62d1bf, 0xc77944, 0x351f22, 0xff4255, 'tail', 1],
] as const

function face(i: number) {
  const [, , skin, hair, trim, style] = wardrobe[i]
  const m = new Model()
  const glasses = i % 3 !== 0
  m.loft(
    skin,
    [
      [0.002, 0.069, 0.076, 0.054],
      [0.059, 0.139, 0.123, 0.027],
      [0.16, 0.163, 0.157, 0.011],
      [0.267, 0.132, 0.151],
      [0.308, 0.094, 0.105],
    ],
    10,
  )
  m.loft(
    hair,
    [
      [0.177, 0.165, 0.169, -0.032],
      [0.263, 0.187, 0.184, -0.018],
      [0.328, 0.143, 0.146, -0.016],
      [0.359, 0.073, 0.079, -0.022],
    ],
    10,
  )
  m.ball(0.172, 0.115, 0, 0.033, 0.04, 0.027, skin)
  m.box(0.161, 0.072, 0, 0.012, 0.011, 0.069, 0x873f3b)
  for (const s of [-1, 1]) {
    m.ball(-0.021, 0.115, 0.145 * s, 0.038, 0.054, 0.031, skin)
    if (i % 2) m.ball(-0.018, 0.073, 0.16 * s, 0.016, 0.024, 0.016, sun)
    if (glasses) {
      m.ball(0.169, 0.16, 0.075 * s, 0.037, 0.058, 0.081, ink)
      m.box(0.197, 0.167, 0.074 * s, 0.012, 0.012, 0.054, 0x79d1cb, 0.18)
      m.rail([0.156, 0.171, 0.132 * s], [-0.037, 0.159, 0.158 * s], 0.013, ink)
    } else {
      m.ball(0.16, 0.156, 0.065 * s, 0.017, 0.025, 0.015, ink)
      m.box(0.154, 0.191, 0.066 * s, 0.018, 0.015, 0.048, hair)
    }
    if (style === 'bob' || style === 'tail') m.ball(-0.063, 0.145, 0.121 * s, 0.124, 0.182, 0.078, hair)
  }
  if (glasses) m.box(0.185, 0.161, 0, 0.017, 0.014, 0.073, ink)
  if (style === 'bob') m.ball(-0.136, 0.091, 0, 0.107, 0.199, 0.17, hair)
  if (style === 'tail') {
    m.ball(-0.163, 0.299, 0, 0.092, 0.079, 0.088, trim)
    m.ball(-0.216, 0.209, 0, 0.09, 0.174, 0.095, hair)
    m.ball(-0.244, 0.081, 0, 0.07, 0.129, 0.068, hair)
  }
  if (style === 'curls') {
    for (let k = 0; k < 9; k++) {
      const a = (k * 2 * Math.PI) / 9
      m.ball(
        -0.025 + 0.145 * Math.cos(a),
        0.258 + 0.044 * Math.cos(a),
        0.145 * Math.sin(a),
        0.102,
        0.127,
        0.1,
        hair,
      )
    }
    m.ball(-0.058, 0.365, 0, 0.166, 0.103, 0.177, hair)
  }
  if (style === 'straw') {
    m.loft(
      0xf9d48a,
      [
        [0.246, 0.328, 0.335],
        [0.27, 0.33, 0.332],
        [0.285, 0.19, 0.194],
        [0.385, 0.158, 0.173],
        [0.399, 0.128, 0.14],
      ],
      12,
    )
    m.loft(
      trim,
      [
        [0.283, 0.199, 0.199],
        [0.319, 0.187, 0.192],
      ],
      12,
    )
  }
  if (style === 'cap' || style === 'visor') {
    m.loft(trim, [
      [0.213, 0.194, 0.187],
      [0.258, 0.184, 0.187],
      [0.342, 0.135, 0.14],
      [0.36, 0.063, 0.073],
    ])
    m.loft(
      i === 0 ? coral : ink,
      [
        [0.211, 0.17, 0.166, 0.127],
        [0.232, 0.176, 0.175, 0.125],
      ],
      10,
    )
    m.ball(0, 0.366, 0, 0.026, 0.022, 0.026, trim)
  }
  return m
}

function torso(i: number) {
  const [top, pants, skin, , trim] = wardrobe[i]
  const m = new Model()
  m.loft(pants, [
    [0.726, 0.145, 0.187],
    [0.824, 0.159, 0.207],
    [0.924, 0.138, 0.187],
  ])
  m.loft(top, [
    [0.872, 0.163, 0.216],
    [0.985, 0.144, 0.198],
    [1.204, 0.165, 0.242, 0.01],
    [1.283, 0.137, 0.255],
    [1.349, 0.092, 0.142],
  ])
  m.loft(skin, [
    [1.32, 0.09, 0.09],
    [1.471, 0.081, 0.089, 0.01],
  ])
  m.loft(trim, [
    [1.329, 0.121, 0.176],
    [1.353, 0.102, 0.145],
  ])
  for (const s of [-1, 1]) {
    m.ball(0, 1.256, 0.222 * s, 0.099, 0.113, 0.092, top)
    if (i % 3 === 0) {
      m.rail([0.099, 1.335, 0.076 * s], [0.171, 1.217, 0.051 * s], 0.021, trim)
      m.rail([0.171, 1.217, 0.051 * s], [0.125, 1.292, 0.119 * s], 0.016, trim)
    }
  }
  if (i % 4 === 2 || i === 7) {
    for (const y of [1.015, 1.073, 1.131]) {
      const f = (y - 0.985) / 0.219
      m.loft(trim, [
        [y, 0.15 + 0.022 * f, 0.206 + 0.044 * f, 0.01 * f],
        [y + 0.028, 0.153 + 0.022 * f, 0.211 + 0.044 * f, 0.01 * f],
      ])
    }
  } else if (i % 4 === 0) {
    // Petals are tiny diamonds on the front and back of a camp shirt.
    for (const dir of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const x = dir * (0.153 + 0.005 * k) + (dir > 0 ? 0.009 : 0),
          y = 0.945 + k * 0.066,
          z = k % 2 ? 0.058 : -0.057
        m.face(trim, [x, y - 0.038, z], [x, y, z + 0.028], [x, y + 0.038, z], [x, y, z - 0.028])
        m.face(
          trim,
          [x, y - 0.017, z - 0.046],
          [x, y + 0.015, z + 0.045],
          [x, y + 0.031, z - 0.019],
          [x, y - 0.026, z + 0.034],
        )
      }
    }
  }
  if (i === 1 || i === 4 || i === 9) {
    m.panel(-0.208, 0.941, 0.192, 0.344, 0.338, trim, 0.062)
    m.panel(-0.289, 0.949, 0.086, 0.152, 0.247, top, 0.03)
    m.box(-0.333, 1.056, 0, 0.013, 0.019, 0.203, milk)
    for (const s of [-1, 1]) {
      const z = 0.152 * s
      m.rail([-0.214, 1.212, z], [-0.021, 1.346, z], 0.03, ink)
      m.rail([-0.021, 1.346, z], [0.125, 1.262, z], 0.029, ink)
      m.rail([0.125, 1.262, z], [0.087, 1.032, z], 0.029, ink)
      m.rail([0.087, 1.032, z], [-0.176, 1.013, z], 0.029, ink)
    }
  } else if (i === 3 || i === 8 || i === 11) {
    // Twin-lens travel camera on a neck strap.
    for (const s of [-1, 1]) {
      m.rail([0.067, 1.355, 0.121 * s], [0.163, 1.226, 0.103 * s], 0.012, ink)
      m.rail([0.163, 1.226, 0.103 * s], [0.181, 1.087, 0.089 * s], 0.012, ink)
    }
    m.box(0.173, 1.072, 0, 0.102, 0.146, 0.216, ink)
    m.box(0.18, 1.133, 0, 0.11, 0.037, 0.223, milk)
    m.rail([0.211, 1.061, 0], [0.27, 1.061, 0], 0.06, 0x8196a2)
    m.rail([0.264, 1.061, 0], [0.28, 1.061, 0], 0.044, 0x162747)
  }
  return m
}

const white = 0xffffff
function segment(a: number, b: number, c: number) {
  const model = new Model()
  model.loft(
    white,
    [
      [-1.06, c, c],
      [-0.45, b, b],
      [0, a, a],
      [0.085, a * 0.69, a * 0.69],
    ],
    6,
  )
  return model
}
function shoe() {
  const m = new Model()
  m.panel(0.047, -0.09, 0.298, 0.041, 0.165, milk, 0.039)
  m.panel(0.038, -0.054, 0.275, 0.074, 0.154, ink, 0.033)
  m.box(0.072, -0.009, 0, 0.05, 0.02, 0.117, milk)
  for (const s of [-1, 1]) m.box(0.012, -0.024, 0.077 * s, 0.096, 0.026, 0.014, coral, 0.31)
  return m
}

// One complete stride spans two alternating steps. The supporting shoe travels
// backwards exactly as fast as the pedestrian travels forwards. The second
// half is a Hermite return path with matching endpoint velocities.
export function stepPose(cycle: number, pitch: number, walking: number) {
  const p = cycle - Math.floor(cycle)
  const u = p * 2 - 1
  const foot = pitch * 0.5 * walking * (u <= 0 ? -0.5 - u : 4 * u * u * (1.5 - u) - u - 0.5)
  const lift = u <= 0 ? 0 : 0.147 * Math.sin(Math.PI * u) ** 2 * walking
  const drop = 0.71 - lift + 0.076 * (1 - walking)
  const d = Math.hypot(foot, drop)
  const bend = Math.sqrt(Math.max(0, 0.397 ** 2 - 0.25 * d * d)) / d
  return { foot, lift, kneeX: foot * 0.5 + drop * bend, kneeDrop: drop * 0.5 - foot * bend }
}

type Batch = (model: Model, capacity: number) => THREE.InstancedMesh
export function streetPeople(batch: Batch, capacity: number) {
  const outfits = wardrobe.map(([top, pants, skin, , , , height], i) => {
    const body = batch(torso(i), capacity)
    body.name = 'Pedestrians'
    const head = batch(face(i), capacity)
    const shorts = [1, 3, 4, 6, 8, 11].includes(i)
    return {
      body,
      head,
      height,
      top: new THREE.Color(top),
      pants: new THREE.Color(pants),
      skin: new THREE.Color(skin),
      shorts,
    }
  })
  const thigh = batch(segment(0.098, 0.106, 0.079), capacity * 2)
  const calf = batch(segment(0.075, 0.08, 0.055), capacity * 2)
  const shoes = batch(shoe(), capacity * 2)
  const sleeve = batch(segment(0.081, 0.085, 0.078), capacity * 2)
  const upper = batch(segment(0.063, 0.065, 0.058), capacity * 2)
  const lower = batch(segment(0.063, 0.06, 0.044), capacity * 2)
  const palmModel = new Model()
  palmModel.ball(0, 0, 0, 0.054, 0.081, 0.054, white)
  const palms = batch(palmModel, capacity * 2)
  const base = new THREE.Matrix4(),
    joint = new THREE.Matrix4(),
    world = new THREE.Matrix4()
  const scale = new THREE.Vector3(1, 1, 1)
  function place(mesh: THREE.InstancedMesh, tint?: THREE.Color) {
    if (tint) mesh.setColorAt(mesh.count, tint)
    mesh.setMatrixAt(mesh.count++, world.multiplyMatrices(base, joint))
  }
  function segmentAt(
    mesh: THREE.InstancedMesh,
    tint: THREE.Color,
    x: number,
    y: number,
    z: number,
    endX: number,
    endY: number,
  ) {
    const dx = endX - x,
      dy = y - endY
    joint
      .makeRotationZ(Math.atan2(dx, dy))
      .scale(scale.set(1, Math.hypot(dx, dy), 1))
      .setPosition(x, y, z)
    place(mesh, tint)
  }
  function walk(
    matrix: THREE.Matrix4,
    id: number,
    t: number,
    cycle: number,
    pitch: number,
    walking: number,
    bob: number,
    prop: 'board' | 'rain' | null,
  ) {
    if (shoes.count >= capacity * 2) return
    const suit = outfits[id % outfits.length]
    const { height, skin, pants, top } = suit
    const breath = Math.sin(2.45 * t + id)
    const swing = Math.cos(2 * Math.PI * cycle) * walking
    base.copy(matrix).scale(scale.set(1, height, 1))
    const posture = 0.076 * (1 - walking)
    base.elements[13] += posture * height
    joint.makeRotationY(-0.042 * swing + 0.015 * breath)
    place(suit.body)
    const look = Math.sin(t * 1.13 + id) * (0.15 + 0.3 * (1 - walking))
    joint.makeRotationY(look).setPosition(0.017, 1.398 + 0.009 * breath, 0)
    place(suit.head)
    for (const s of [-1, 1]) {
      const { foot, lift, kneeX, kneeDrop } = stepPose(cycle + (s < 0 ? 0.5 : 0), pitch, walking)
      const z = 0.102 * s,
        ankle = 0.09 + lift - bob / height - posture
      const hip = 0.8
      segmentAt(thigh, pants, 0, hip, z, kneeX, hip - kneeDrop)
      segmentAt(calf, suit.shorts ? skin : pants, kneeX, hip - kneeDrop, z, foot, ankle)
      joint.makeRotationZ(-lift * 1.35).setPosition(foot, ankle, z)
      place(shoes)
      const hold = s === 1 && prop
      const a = hold ? -0.28 : -0.36 * s * swing - 0.115 + 0.042 * breath
      const ox = -0.025 * s * swing,
        oz = 0.253 * s
      const ex = ox + 0.302 * Math.sin(a),
        ey = 1.254 - 0.302 * Math.cos(a)
      const handX = hold ? (prop === 'rain' ? 0.146 : 0.135) : ex + 0.297 * Math.sin(a + 0.39)
      const handY = hold ? (prop === 'rain' ? 1.087 : 0.692) : ey - 0.297 * Math.cos(a + 0.39)
      segmentAt(sleeve, top, ox, 1.26, oz, ox + (ex - ox) * 0.57, 1.26 + (ey - 1.26) * 0.57)
      segmentAt(upper, skin, ox + (ex - ox) * 0.48, 1.26 + (ey - 1.26) * 0.48, oz, ex, ey)
      segmentAt(lower, skin, ex, ey, oz, handX, handY)
      joint.makeRotationZ(hold ? 1.2 : a + 0.39).setPosition(handX, handY, oz)
      place(palms, skin)
    }
  }
  return walk
}
