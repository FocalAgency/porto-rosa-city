import { quarter } from './quarter'
import { mole } from './mole'
import { headland, tidalWall } from './headland'
import * as T from 'three'
import { Kit } from './kit'
import { gardens } from './garden'
import { hotel } from './hotels'
import { streetHours, streetscape } from './streetscape'
import { billboard } from './billboard'
const cream = '#ffe4cb',
  rose = '#f78d9e',
  pavement = '#f5a29f',
  dark = '#21344b',
  asphalt = '#484354',
  yellow = '#ffc142'
function lamp(k: Kit, x: number, z: number, detail = false) {
  const steel = '#284054'
  k.cyl(x, 0.57, z, 0.105, 0.16, 0.86, steel)
  k.cyl(x, 2.25, z, 0.048, 0.081, 4, steel, 8)
  k.cyl(x, 4.24, z, 0.24, 0.084, 0.23, '#d38b50', 8)
  for (const offset of detail ? [-0.46, 0, 0.46] : [0]) {
    k.rod(x, 3.73, z, x + offset, 4.18, z, 0.048, steel)
    k.glow(x + offset, 4.3 + (offset ? 0 : 0.27), z, 0.32, 0.48, 0.32, '#ffe9a9')
    k.cyl(x + offset, 4.61 + (offset ? 0 : 0.27), z, 0.035, 0.265, 0.16, steel, 6)
  }
}
function viaduct(k: Kit, scene: T.Scene) {
  // Each extruded spandrel follows an elliptical opening below a level deck.
  for (let i = 0; i < 5; i++) {
    const x = 16.2 + 14.4 * i
    const sh = new T.Shape()
    sh.moveTo(-7.2, -5.6)
    sh.lineTo(-6.1, -5.6)
    for (let j = 0; j <= 24; j++) {
      const a = (Math.PI * j) / 24
      sh.lineTo(-6.1 * Math.cos(a), -4.96 + 4.21 * Math.sin(a))
    }
    sh.lineTo(6.1, -5.6)
    sh.lineTo(7.2, -5.6)
    sh.lineTo(7.2, -0.1)
    sh.lineTo(-7.2, -0.1)
    sh.closePath()
    const g = new T.ExtrudeGeometry(sh, { depth: 16.6, bevelEnabled: false, steps: 1 })
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: '#ff9da6' }))
    m.position.set(x, 0, -8.3)
    m.castShadow = m.receiveShadow = true
    scene.add(m)
    for (const z of [-8.33, 8.33]) {
      for (let j = 0; j < 23; j++) {
        const a = (Math.PI * j) / 23,
          b = a + Math.PI / 23
        const ax = x - 6.22 * Math.cos(a),
          ay = -4.96 + 4.33 * Math.sin(a),
          bx = x - 6.22 * Math.cos(b),
          by = -4.96 + 4.33 * Math.sin(b)
        k.box(
          (ax + bx) / 2,
          (ay + by) / 2,
          z,
          Math.hypot(bx - ax, by - ay) * 0.97,
          j === 11 ? 0.46 : 0.28,
          0.18,
          j === 11 ? cream : '#ffb4a8',
          0,
          0,
          Math.atan2(by - ay, bx - ax),
        )
      }
    }
  }
  for (const s of [-1, 1]) {
    const z = s * 8.28
    k.box(45, 0.05, z, 72, 0.46, 0.48, cream)
    k.box(45, 0.89, z, 72, 0.125, 0.21, '#f3ac8f')
    k.box(45, 1, z, 72, 0.08, 0.28, cream)
    for (let i = 0; i < 120; i++) k.box(9 + i * 0.6, 0.55, z, 0.09, 0.7, 0.1, dark)
    for (let i = 0; i <= 5; i++) {
      const x = 9 + i * 14.4
      k.box(x, -2.49, z, 1.31, 5, 0.55, rose)
      k.box(x, -4.73, z, 1.72, 0.54, 0.96, '#c36f80')
      k.box(x, 0.5, z, 0.68, 1.41, 0.68, rose)
      k.box(x, 1.23, z, 0.8, 0.17, 0.8, cream)
      lamp(k, x, 5.35 * s, true)
    }
  }
}
function roads(k: Kit, scene: T.Scene) {
  // Foundations end cleanly at all four quay walls.
  k.box(-2.5, -3.1, -29.5, 295, 6.2, 41, '#f7b19c')
  for (const [x, w] of [
    [-70.5, 159],
    [113, 64],
  ])
    k.box(x, -3.21, 53, w, 6.2, 124, '#e49288')
  k.box(-2.5, 0.068, -26.5, 295, 0.136, 35, pavement)
  k.box(-2.5, 0.059, -8.75, 295, 0.118, 0.51, pavement)
  for (const [x, w] of [
    [-70.5, 159],
    [113, 64],
  ])
    k.box(x, 0.051, 8.75, w, 0.102, 0.51, pavement)
  for (const [x, w] of [
    [-70.5, 159],
    [113, 64],
  ])
    k.box(x, -0.01, 62, w, 0.26, 106, '#edac95')
  k.box(-2.5, 0, -47, 295, 0.024, 6, asphalt)
  for (let x = -147; x < 145; x += 6) k.box(x, 0.018, -47, 2.3, 0.012, 0.12, cream)
  k.box(-2.5, -0.09, 0, 295, 0.18, 10, asphalt)
  const cross = [-105, -68, -31, 104]
  for (const x of cross) {
    for (const s of [-1, 1]) {
      const len = s === 1 ? 110 : 42
      k.box(x, 0.13, s * (len * 0.5 + 5), 8, 0.04, len, asphalt)
      for (let i = 11; i < len; i += 6) k.box(x, 0.154, i * s, 0.088, 0.017, 2.5, cream)
      for (let i = 0; i < 9; i++) k.box(x - 3.4 + i * 0.85, 0.159, s * 6.4, 0.46, 0.02, 2, cream)
    }
  }
  for (const s of [-1, 1]) {
    k.box(-2.5, -0.02, s * 6.75, 295, 0.315, 3.5, pavement)
    k.box(-2.5, 0.05, s * 5.08, 295, 0.2, 0.2, cream)
    for (let i = -148; i < 145; i += 2) if (!crossRoad(i)) k.box(i, 0.141, s * 6.75, 0.018, 0.006, 3.25, '#c5787b')
    for (let i = -145; i < 144; i += 5) {
      if (cross.some((x) => Math.abs(i - x) < 7)) continue
      k.box(i, 0.018, s * 0.111, 4.9, 0.012, 0.08, yellow)
      k.box(i, 0.017, s * 4.54, 4.9, 0.012, 0.095, cream)
      if (i > 7 && i < 83) continue
      if (i % 15 === 0) lamp(k, i, s * 5.38)
      else {
        // The two zebra landings and their signal masts need a clear approach.
        const corner = i === 5 && s === 1
        const treeX = corner ? 2.86 : i === -5 ? -7.97 : i === -10 ? -11.37 : i === 5 ? 7.07 : i
        const treeZ = corner ? 7.91 : s * 5.47
        k.box(treeX, 0.16, treeZ, 0.86, 0.1, 0.74, '#9e5448')
        k.palm(treeX, 0.19, treeZ, (corner ? 6.7 : 4.35) + k.rnd() * 3.28)
      }
    }
    for (const x of [...cross, 0, 90])
      for (let j = 0; j < 10; j++) {
        k.box(x + 5.5 * s, 0.025, -4.21 + 0.93 * j, 2.1, 0.022, 0.47, '#ffeddd')
      }
  }
  for (const s of [-1, 1]) {
    const x = 45 + s * 36
    k.box(x, 0.12, 61, 0.58, 0.46, 106, cream)
    k.box(x, 0.78, 61, 0.11, 0.1, 106, dark)
    for (let i = 10; i < 114; i += 2) k.box(x, 0.49, i, 0.096, 0.7, 0.092, dark)
    for (let i = 12; i < 114; i += 6) {
      k.palm(x + 1.7 * s, 0.12, i, 5 + k.rnd() * 4)
      k.ball(x + 1.6 * s, 0.58, i + 1, 1, 0.7, 1.3, '#5d9e50')
    }
  }
  viaduct(k, scene)
}
export function city(scene: T.Scene) {
  const k = new Kit(707)
  const hours = streetHours()
  roads(k, scene)
  const row = (z: number, d: number, spec: number[][], yaw = 0) => {
    for (const [x, w, n, style, level] of spec) hotel(k, x, z, w, d, n, style, yaw, level, hours)
  }
  row(-19, 19, [
    [-14, 17, 9, 0, 2],
    [-45, 16, 7, 6, 2],
    [-58.5, 10.5, 6, 5, 1],
    [-80, 13.5, 7, 4, 2],
    [-94, 12, 4, 1, 1],
    [-119, 15, 8, 7, 1],
    [-137, 17, 6, 9, 1],
  ])
  row(-17.2, 15, [
    [4, 14, 5, 1, 2],
    [19.5, 15, 4, 2, 2],
    [34, 12, 5, 3, 2],
    [47.5, 13, 4, 4, 2],
    [62, 14, 5, 5, 2],
    [77.5, 15, 6, 8, 1],
    [92, 11, 4, 9, 1],
    [118, 16, 7, 3, 1],
    [136, 16, 5, 7, 1],
  ])
  row(-36.4, 12, [
    [-138, 15, 7, 3, 0],
    [-120, 18, 5, 8, 1],
    [-93, 13, 11, 7, 1],
    [-79.5, 11, 8, 2, 1],
    [-56, 13, 4, 8, 2],
    [-42, 12, 5, 3, 2],
    [-20, 11, 4, 4, 2],
    [-9.5, 9, 10, 9, 2],
    [32, 14, 3, 1, 1],
    [49, 14, 5, 6, 1],
    [70, 16, 8, 2, 1],
    [89, 16, 5, 3, 1],
    [117, 15, 5, 1, 1],
    [135, 15, 8, 3, 0],
  ])
  row(
    17.5,
    15,
    [
      [-136, 17, 11, 2, 0],
      [-118, 16, 4, 8, 1],
      [-92, 15, 6, 1, 1],
      [-78, 11, 5, 6, 1],
      [-57, 12, 5, 4, 2],
      [-42, 13, 7, 7, 2],
      [-18, 14, 4, 8, 2],
      [-3, 13, 3, 4, 2],
      [92, 12, 5, 3, 1],
      [118, 15, 7, 8, 0],
      [135, 15, 6, 4, 0],
    ],
    Math.PI,
  )
  row(
    35,
    15,
    [
      [-43, 13, 7, 1, 2],
      [-19, 13, 5, 4, 2],
      [-3, 13, 4, 7, 2],
      [93, 12, 3, 8, 1],
    ],
    Math.PI,
  )
  // Inland streets and a staggered skyline beyond the core.
  for (const z of [35, 57, 79, 101]) {
    for (const x of [-137, -119, -93, -78, -57, -43, -19, -3, 93, 117, 135]) {
      if (z === 35 && x >= -43 && x <= 93) continue
      const h = Math.floor(k.rnd() * 8 + 3)
      hotel(
        k,
        x,
        z,
        12 + k.rnd(),
        15,
        x > 80 && z < 85 ? 3 : h,
        1 + Math.floor(k.rnd() * 9),
        Math.PI,
        z < 60 && Math.abs(x) < 70 ? 1 : 0,
        hours,
      )
    }
    if (z !== 35)
      for (const [x, w] of [
        [-70.5, 159],
        [113, 64],
      ]) {
        k.box(x, 0.126, z - 11, w, 0.011, 5, asphalt)
        for (let a = x - w / 2 + 4; a < x + w / 2; a += 5) {
          k.box(a, 0.137, z - 11, 2, 0.01, 0.116, cream)
          if (![-31, -68, -105, 104].some((v) => Math.abs(a - v) < 4)) k.palm(a, 0.12, z - 8.1, k.rnd() * 4 + 3)
        }
      }
  }
  for (let i = 0; i < 65; i++) {
    const x = -145 + k.rnd() * 280,
      z = -41 + k.rnd() * 13
    if ((x > 18 && x < 24) || (x > 57 && x < 61) || (x < -33 && x > -39) || (x > 95 && x < 99))
      k.palm(x, 0.13, z, 5 + k.rnd() * 4.5)
  }
  for (let x = -145; x < 141; x += 5) {
    if (crossRoad(x)) continue
    k.palm(x, 0.13, -43.2, 4.8 + k.rnd() * 4.7)
    k.ball(x, 0.47, -43.18, 0.92, 0.66, 0.84, '#539954')
  }
  billboard(k, scene, -11, 12.68, 16, 10, 6.0, 1.22, 0)
  billboard(k, scene, 23, 12.65, -20.9, 11.6, 6.8, 0.12, 2)
  billboard(k, scene, -45, 21.97, -22.5, 12, 5.1, 0.36, 1)
  billboard(k, scene, 61, 15.75, -22.7, 10, 4.8, 0, 4)
  // The grand old hotels continue out over the end of the western promenade.
  k.box(-54.8, -2.78, -67, 60.4, 5.79, 22, '#f6a67a')
  k.box(-54.8, 0.21, -77.9, 60.4, 0.36, 0.25, '#ffe2b4')
  k.box(-24.7, 0.21, -67, 0.26, 0.36, 22, '#ffdaae')
  for (let x = -83; x < -26; x += 4.5) k.palm(x, 0.13, -76, 5 + k.rnd() * 4)
  hotel(k, -39.1, -68.4, 16.2, 14.2, 12, 3, 0, 2, hours)
  hotel(k, -55.7, -66.3, 15.4, 15.6, 3, 1, 0, 2, hours)
  hotel(k, -73.6, -66.3, 16.7, 15.6, 6, 6, 0, 1, hours)
  for (let i = 0; i < 10; i++) {
    k.palm(-25.55, 0.14, -58 - i * 2, 5 + k.rnd() * 5)
    k.ball(-25.4, 0.46, -58 - i * 2, 0.8, 0.68, 1.21, '#488044')
  }
  billboard(k, scene, -42, 21.94, 13.3, 9, 4.8, 0.47, 3)
  for (const x of [-80, -72]) {
    k.box(x, -2.96, -93, 8, 6.1, 30, '#d88571')
    hotel(k, x, -92, 6.65, 18, 3 + Math.round(k.rnd() * 3), Math.floor(k.rnd() * 8) + 1, 0, 1, hours)
  }
  // The west garden rises gently to screen the old sea wall.
  for (let i = 0; i < 44; i++) {
    const x = -29 + k.rnd() * 4.3,
      z = -76 + k.rnd() * 19
    k.ball(x, 0.58, z, 0.8, 1.04, 1.18, ['#3e813b', '#598546', '#789046'][i % 3])
    if (i % 8 === 0) k.palm(x, 0.13, z, 6.4 + k.rnd() * 3.3)
  }

  quarter(k)
  gardens(k)
  headland(k)
  hotel(k, 12, 51.8, 12, 13, 5, 2, Math.PI / 2, 2, hours)
  hotel(k, 24.9, 54.9, 11.8, 10.4, 4, 5, Math.PI / 2, 1, hours)
  for (let i = 0; i < 54; i++) {
    const z = 39 + i * 0.42
    const x = 35.5 + k.rnd() * 0.9
    if (i % 14 === 0) k.palm(x, 0.15, z, 6 + k.rnd() * 3)
    k.ball(
      x,
      0.27 + k.rnd() * 0.9,
      z,
      0.94,
      0.88 + k.rnd() * 1.25,
      1.06,
      ['#637c43', '#538348', '#416944', '#38533a'][i % 4],
    )
    if (i % 3 === 0) k.ball(36.74, 0.01, z, 0.4, 1.09, 0.74, '#446b43')
  }
  // Continue the old quarter across the north-west skyline.
  k.box(-117.5, -2.93, -87, 65, 6.1, 62, '#db8268')
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 4; i++) {
      const x = -141 + i * 15.75,
        z = -67 - r * 19
      hotel(
        k,
        x,
        z,
        11 + k.rnd() * 2,
        13,
        3 + ((i * 7 + r * 5) % 6),
        1 + ((i * 5 + r * 4) % 9),
        0,
        r < 2 ? 1 : 0,
        hours,
      )
      k.palm(x + 6.8, 0.12, z, 6 + k.rnd() * 4)
    }
  }
  // A high roof terrace facing the sea with a striped pergola.
  for (let i = 0; i < 17; i++) k.box(-45 + i * 0.655, 40.55, -63.2, 0.65, 0.15, 3.2, i % 2 ? '#ffd47a' : '#fff1cd')
  for (const x of [-45, -34.52]) for (const z of [-64.7, -61.67]) k.rod(x, 37.44, z, x, 40.52, z, 0.078, '#81534b')
  for (let i = 0; i < 17; i++) k.ball(-46 + 0.91 * i, 38.2, -61.7, 0.42, k.rnd() * 0.64 + 0.32, 0.56, '#41774c')

  mole(k)
  tidalWall(k)
  // A public landing behind the ferry turn.
  k.box(45, -2.99, 111, 72, 6.2, 8, '#edac95')
  k.box(45, 0.18, 107.12, 72, 0.28, 0.42, cream)
  k.box(45, 0.93, 107.12, 72, 0.09, 0.12, dark)
  for (let x = 10; x <= 80; x += 2) {
    k.box(x, 0.5, 107.12, 0.09, 0.9, 0.09, dark)
    if (x % 6 === 0) {
      k.cyl(x, -2.5, 106.68, 0.3, 0.34, 5.32, '#915158', 8)
      k.cyl(x, 0.18, 106.68, 0.32, 0.32, 0.18, cream, 8)
      if (x > 25) k.palm(x, 0.12, 113, 6.6 + k.rnd() * 3)
    }
    if (x % 12 === 0 && x > 25) lamp(k, x, 107.7, true)
  }
  for (const x of [32, 42, 52, 62, 72]) {
    k.box(x, 0.61, 110, 3.15, 0.12, 0.78, '#c96948')
    k.box(x, 0.96, 110.33, 3.15, 0.53, 0.12, '#eb9461')
    for (const dx of [-1.27, 1.27]) k.box(x + dx, 0.34, 110, 0.14, 0.46, 0.61, dark)
  }
  streetscape(k, hours)
  const core = k.build()
  scene.add(core)
  const animate = core.animate
  return Object.assign(core, {
    animate(time: number, hour = 9, rain = 0, density = 0.6) {
      animate(time, hours.sync(hour, rain, density))
    },
  })
}
const crossRoad = (x: number) => [-105, -68, -31, 104].some((v) => Math.abs(v - x) < 4)
