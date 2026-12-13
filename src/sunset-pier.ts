import {
  type Boardwalk,
  berry,
  blue,
  cream,
  jade,
  mint,
  navy,
  peach,
  sand,
  sides,
  tau,
  teal,
  yellow,
} from './boardwalk'

import { visitor } from './coast'

const candy = [berry, teal, yellow, blue, peach, mint]
function wheel(k: Boardwalk) {
  const x = -3,
    y = 9.8,
    z = -103,
    radius = 10.4,
    count = 20
  const rate = 0.18
  for (const s of sides) {
    const side = z + s * 2.1
    for (const a of sides) {
      const foot = x + a * 5.2
      k.box(foot, -2.63, side, 2, 0.74, 1.6, navy)
      k.rod(foot, -2.24, side, x, y, side, 0.29, berry)
      k.rod(foot, -2.24, side + s * 0.3, x, y, side + s * 0.3, 0.09, cream)
      k.rod(foot, -2.24, side, x, 1, side, 0.112, navy)
    }
    k.rod(x - 3, 3, side, x + 3, 3, side, 0.11, berry)
    k.cyl(x, y, side + 0.25 * s, 1.57, 1.57, 0.48, berry, 24, 0, Math.PI / 2)
    k.cyl(x, y, side + 0.51 * s, 1.3, 1.3, 0.13, cream, 24, 0, Math.PI / 2)
    k.cyl(x, y, side + 0.6 * s, 0.98, 0.98, 0.12, yellow, 24, 0, Math.PI / 2)
    for (let j = 0; j < 12; j++) {
      const a = (tau * j) / 12
      k.glow(x + Math.cos(a) * 1.42, y + Math.sin(a) * 1.42, side + 0.54 * s, 0.14, 0.14, 0.14, yellow)
    }
  }
  k.rod(x, y, z - 2.7, x, y, z + 2.7, 0.68, teal)
  // The wheel and spokes turn as one. Each passenger pod cancels the spin
  // at its hanger, keeping the seats level, then swings by a few degrees.
  k.motion(
    [x, y, z],
    (t, p) => {
      p.rotation.z = t * rate
    },
    () => {
      const px = (a: number, r = radius) => x + r * Math.cos(a)
      const py = (a: number, r = radius) => y + r * Math.sin(a)
      for (const s of sides) {
        const side = z + s * 1.31
        for (let i = 0; i < 2 * count; i++) {
          const a = (tau * i) / (2 * count),
            b = (tau * (i + 1)) / (2 * count)
          for (const r of [radius, radius - 1.1])
            k.rod(px(a, r), py(a, r), side, px(b, r), py(b, r), side, 0.114, cream)
          const r = i % 2 ? radius - 1.1 : radius,
            other = i % 2 ? radius : radius - 1.1
          k.rod(px(a, r), py(a, r), side, px(b, other), py(b, other), side, 0.072, berry)
          for (const c of [a, (a + b) / 2])
            k.glow(px(c), py(c), side + 0.12 * s, 0.174, 0.174, 0.16, i % 5 ? yellow : teal)
          if (i % 2 === 0) {
            k.rod(x, y, side, px(a), py(a), side, 0.083, cream)
            k.rod(px(b, 2.1), py(b, 2.1), side, px(a), py(a), side, 0.036, teal)
            for (let j = 2; j <= 8; j += 1.3)
              k.glow(px(a, j), py(a, j), side + 0.08 * s, 0.112, 0.112, 0.116, i % 4 ? mint : peach)
          }
        }
      }
      for (let i = 0; i < count; i++) {
        const a = (tau * i) / count,
          bx = px(a),
          by = py(a),
          col = candy[i % 6]
        k.rod(bx, by, z - 1.35, bx, by, z + 1.35, 0.089, navy)
        k.motion(
          [bx, by, z],
          (t, p) => {
            p.rotation.z = -rate * t + 0.043 * Math.sin(1.21 * t + i)
          },
          () => {
            k.box(bx, by - 1.48, z, 1.68, 0.57, 1.76, col)
            k.box(bx, by - 1.72, z, 1.42, 0.28, 1.55, col)
            k.box(bx, by - 1.22, z, 1.72, 0.11, 1.78, cream)
            k.box(bx, by - 0.31, z, 1.85, 0.17, 1.86, col)
            k.box(bx, by - 0.19, z, 1.39, 0.12, 1.47, cream)
            for (const j of sides) {
              k.box(bx, by - 0.13, z + j * 0.73, 0.08, 0.31, 0.1, navy)
              for (const s of sides) k.box(bx + s * 0.71, by - 0.76, z + j * 0.71, 0.067, 0.97, 0.073, navy)
              if (i % 4 !== 1)
                k.motion(
                  [bx + j * 0.33, by - 1.31, z],
                  (_, p) => {
                    p.scale.setScalar(Math.max(0.001, k.attendance(i * 0.527 + j * 0.273)))
                  },
                  () => visitor(k, bx + j * 0.33, by - 1.995, z - 0.11, i * 2 + (j + 1) / 2, 'gondola', j * 0.21),
                )
            }
          },
        )
      }
    },
  )
  k.box(x, -2.895, -106.9, 8, 0.21, 2.4, peach)
  k.rail(x - 4, -106, x - 4, -108)
  k.rail(x + 4, -106, x + 4, -108)
  k.box(x, 0.45, -106.65, 7.8, 1.23, 0.38, berry)
  k.sign(x, 0.45, -106.85, 7.66, 1.04, 'SUNSET PIER', cream, berry, Math.PI)
  for (const side of sides) k.box(x + side * 3.63, -1.35, -106.65, 0.22, 3.3, 0.22, cream)
}

function carousel(k: Boardwalk) {
  const x = 11,
    z = -110
  k.cyl(x, -2.77, z, 5.3, 5.4, 0.46, berry, 24)
  k.cyl(x, -2.45, z, 5.1, 5.12, 0.26, yellow, 24)
  k.cyl(x, -2.27, z, 4.95, 4.95, 0.16, cream, 24)
  k.cyl(x, 0.1, z, 0.81, 0.81, 4.9, yellow, 16)
  k.cyl(x, 2, z, 5.38, 5.38, 0.49, berry, 24)
  k.cyl(x, 2.32, z, 5.54, 5.54, 0.17, yellow, 24)
  k.cyl(x, 4.88, z, 0.61, 0.86, 0.52, berry, 16)
  k.rod(x, 5, z, x, 6.53, z, 0.06, navy)
  k.tri([x, 6.5, z], [x + 0.03, 5.65, z], [x + 1.54, 6.24, z + 0.17], berry)
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24,
      b = (tau * (i + 1)) / 24
    const c = Math.cos(a),
      s = Math.sin(a)
    k.tri(
      [x, 5, z],
      [x + c * 5.5, 2.4, z + s * 5.5],
      [x + Math.cos(b) * 5.5, 2.4, z + Math.sin(b) * 5.5],
      i % 2 ? cream : berry,
    )
    k.glow(x + c * 5.38, 2, z + s * 5.38, 0.27, 0.25, 0.27, yellow)
    k.ball(x + c * 5.17, 1.77, z + s * 5.17, 0.54, 0.31, 0.54, i % 2 ? teal : cream)
  }
  k.motion(
    [x, -2.18, z],
    (t, p) => {
      p.rotation.y = t * 0.37
    },
    () => {
      for (let i = 0; i < 10; i++) {
        const angle = (tau * i) / 10
        k.motion(
          [x, 0, z],
          (_, p) => {
            p.rotation.y = angle
          },
          () => {
            const a = x + 3.62
            k.rod(a, -2.21, z, a, 1.99, z, 0.052, yellow)
            k.motion(
              [a, -1, z],
              (t, p) => {
                p.position.y = 0.26 * Math.sin(2.5 * t + i)
              },
              () => {
                const horse = i % 2 ? cream : mint
                k.ball(a, -1.14, z, 0.31, 0.3, 0.74, horse)
                k.rod(a, -1.12, z - 0.41, a, -0.48, z - 0.69, 0.19, horse)
                k.ball(a, -0.48, z - 0.78, 0.2, 0.24, 0.35, horse)
                k.ball(a, -0.68, z - 0.48, 0.165, 0.29, 0.18, berry)
                k.ball(a, -1.25, z + 0.64, 0.14, 0.3, 0.21, berry)
                k.box(a, -0.9, z, 0.61, 0.18, 0.45, candy[i % 6])
                for (const s of sides)
                  for (const v of sides)
                    k.rod(a + s * 0.14, -1.25, z + v * 0.43, a + s * 0.17, -1.71, z + v * 0.65, 0.075, horse)
              },
            )
          },
        )
      }
    },
  )
}
function stall(k: Boardwalk, x: number, z: number, col: string, name: string) {
  k.box(x, -1.39, z + 0.53, 5.1, 3.22, 2.6, col)
  k.box(x, -0.96, z - 0.842, 4.69, 1.88, 0.168, navy)
  k.box(x, -2.43, z - 1.32, 5.1, 1.14, 1.03, col)
  for (const side of sides) k.box(x + side * 2.425, -0.881, z - 1.32, 0.25, 2.03, 1.03, col)
  k.motion(
    [x, -3, z - 1.36],
    (_, p) => {
      if (k.crowd < 0.06) p.position.y = -5
    },
    () => {
      visitor(k, x, -2.758, z - 1.346, Math.floor(Math.abs(x)) + 2, 'idle', 0.11)
    },
  )
  k.box(x, -2.897, z - 1.3, 4.56, 0.22, 0.91, navy)
  k.box(x, -1.86, z - 2.1, 5.25, 0.18, 0.84, cream)
  for (let i = -5; i <= 5; i++) {
    k.box(x + i * 0.495, 0.17, z - 2.14, 0.494, 0.14, 1.69, i % 2 ? cream : col, 0, -0.33)
    k.box(x + i * 0.495, -0.17, z - 2.935, 0.494, 0.28, 0.14, i % 2 ? cream : col)
    if (Math.abs(i) > 1) {
      const flavor = candy[(i + 5) % 6]
      const a = x + i * 0.38
      k.cyl(a, -1.647, z - 2.1, 0.106, 0.084, 0.246, col, 7)
      k.ball(a, -1.51, z - 2.1, 0.109, 0.091, 0.11, flavor)
      k.box(a, -1.67, z - 2.1, 0.061, 0.237, 0.213, cream)
    }
  }
  k.shutter(x, -0.12, z - 1.99, 4.65, 1.62, col)
  k.box(x, 0.31, z, 5.51, 0.33, 4.05, cream)
  for (let i = -6; i <= 6; i++) k.glow(x + i * 0.391, 0.33, z - 2.07, 0.135, 0.165, 0.129, i % 2 ? yellow : peach)
  k.sign(x, -2.41, z - 1.84, 4.46, 0.79, name, cream, col, Math.PI)
  k.guest(x - 0.73, z - 3.51, -3, 'idle', -2.69)
  k.guest(x + 0.52, z - 3.1, -3, 'idle', 2.73)
}
export function sunsetPier(k: Boardwalk) {
  k.deck(0, -107, 42, 28)
  k.deck(0, -79, 7, 28)
  for (const s of sides) {
    k.rail(s * 3.42, -65, s * 3.42, -93)
    k.rail(s * 20.77, -93, s * 20.77, -121)
    k.rail(s * 20.77, -93.1, s * 3.42, -93.1)
    k.bulbs(s * 3.33, -68, s * 3.33, -80)
    k.bulbs(s * 3.33, -80, s * 3.33, -92)
    for (const z of [-100, -119]) k.planter(s * 18.62, z)
    k.bulbs(s * 20, -94, s * 20, -107)
    k.bulbs(s * 20, -107, s * 20, -120)
    k.bulbs(s * 19.98, -120, s * 7, -120)
  }
  k.rail(-20.7, -120.82, 20.7, -120.82)
  k.walkers(-68, -95, 14)
  wheel(k)
  carousel(k)
  stall(k, -12, -115, berry, 'GELATO')
  stall(k, 12, -97, teal, 'LEMONADE')
  // Shaded picnic circle and a bin of oversized helium balloons.
  for (const s of sides) {
    const a = -16
    const z = -99 + s * 2.68
    k.umbrella(a, -3, z, 2.06, s > 0 ? berry : teal)
    k.cyl(a, -2.18, z, 1, 1, 0.14, cream, 8)
    for (const dir of sides) {
      k.box(a + dir * 1.25, -2.48, z, 0.59, 0.1, 1.57, sand)
      for (const j of sides) k.box(a + dir * 1.25, -2.76, z + 0.53 * j, 0.43, 0.46, 0.11, berry)
    }
    k.guest(a, z - 1.51)
  }
  k.cyl(-16.76, -2.45, -110, 0.51, 0.42, 1.06, teal, 10)
  for (let i = 0; i < 8; i++) {
    const x = -16.76 + Math.cos(2.41 * i) * 0.79
    const z = -110 + Math.sin(2.41 * i) * 0.71
    const y = 1.15 + 0.31 * i
    k.motion(
      [-16.76, -2, -110],
      (t, p) => {
        p.rotation.z = 0.092 * Math.sin(0.97 * t) + 0.021 * Math.sin(i + t)
        p.rotation.x = 0.057 * Math.sin(1.65 * t + 0.08 * i)
      },
      () => {
        k.rod(-16.76, -2, -110, x, y, z, 0.021, cream)
        k.ball(x, y, z, 0.44, 0.54, 0.44, candy[i % 6])
      },
    )
  }
  stall(k, -5, -115, blue, 'ARCADE')
  k.cyl(-12, 1.43, -115, 0.79, 0.12, 1.99, sand, 12)
  k.cyl(-12, 2.23, -115, 0.85, 0.84, 0.16, yellow, 12)
  for (let i = 0; i < 3; i++)
    k.ball(-12 + 0.32 * Math.cos(i * 2.55), 2.74 + i * 0.58, -115, 0.85, 0.74, 0.81, [mint, cream, berry][i])
  k.ball(-11.87, 4.61, -115, 0.26, 0.28, 0.25, berry)
  k.rod(-11.87, 4.7, -115, -11.63, 5.1, -115, 0.048, jade)
  for (let i = 0; i < 12; i++) {
    k.guest((i % 2 ? 1 : -1) * (1.71 + k.rnd()), -66 - i * 2.16)
    if (i % 2 === 0) k.guest((i - 5) * 3.13, -119.83, -3, 'idle', i * 0.08 - 0.42)
    if (i % 3 !== 0) k.guest(-15.48 + k.rnd() * 11, -112 + k.rnd() * 3)
    if (i % 2 === 0) k.guest(4.44, -102 - i * 1.28)
  }
}
