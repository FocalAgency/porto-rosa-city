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
  shade,
  sides,
  tau,
  teal,
  yellow,
} from './boardwalk'

function cay(k: Boardwalk) {
  k.footprints.push({ x: 0, z: -126, w: 66, d: 51, round: 2 }, { x: 0, z: -84, w: 6.2, d: 38, round: 0 })
  // Build the scalloped retaining wall from a superellipse. Contour rocks
  // soften the join with the water and leave room for a central garden.
  const point = (i: number, y: number, scale: number): [number, number, number] => {
    const n = (tau * i) / 64
    const curve = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.56)
    return [curve(Math.cos(n)) * 31 * scale, y, -126 + curve(Math.sin(n)) * 24 * scale]
  }
  for (let i = 0; i < 64; i++) {
    const a = point(i, -2, 1),
      b = point(i + 1, -2, 1)
    k.tri(a, b, [0, -2, -126], i % 6 ? '#8cb353' : '#8bb353')
    const terraces: [number, number, string][] = [
      [-2, 1, cream],
      [-2.08, 1.021, cream],
      [-2.32, 1.021, peach],
      [-2.95, 1.021, '#d08c72'],
      [-5.78, 1.056, '#995252'],
    ]
    for (let j = 1; j < terraces.length; j++) {
      const [lower, scale, col] = terraces[j],
        [upper, previous] = terraces[j - 1]
      const a = point(i, upper, previous),
        b = point(i + 1, upper, previous)
      const c = point(i, lower, scale),
        d = point(i + 1, lower, scale)
      k.tri(a, b, c, col)
      k.tri(b, c, d, col)
    }
    const [px, , pz] = point(i, -2, 1.063)
    if (Math.abs(px) > 5 || pz < -126) {
      k.ball(px, -4.86, pz, 1.08 + k.rnd(), 0.65 + 1.3 * k.rnd(), 1.09 + k.rnd(), i % 2 ? '#b47f68' : '#95786d')
      const [a, , b] = point(i, -2, 0.934)
      k.ball(a, -1.63, b, 1.77, 0.46 + k.rnd() * 0.46, 1.64, i % 3 ? jade : '#698b3b')
      for (let j = 0; j < 5; j++)
        k.ball(
          a + k.rnd() * 2 - 1,
          -1 + k.rnd() * 0.38,
          b + k.rnd() - 0.48,
          0.17,
          0.165,
          0.17,
          i % 3 ? berry : cream,
        )
      if (i % 3 === 1 && !(pz < -136 && Math.abs(px) < 19)) k.palm(a, -1.98, b, 5 + k.rnd() * 6.74)
    }
  }
  // Raised causeway with a gentle rise up from the beach.
  k.box(0, -2.79, -83.8, 6.48, 0.52, 38, sand, 0, 0.029)
  for (let i = 0; i < 38; i++) {
    const z = -65.28 - i,
      y = -3.04 + i * 0.029
    k.box(0, y, z, 6.26, 0.12, 0.98, i % 4 === 1 ? '#e3ad78' : '#f5cea1', 0, 0.029)
    if (i % 4 === 0)
      for (const s of sides) {
        k.cyl(s * 2.76, y - 1.61, z, 0.28, 0.36, 3.53, shade, 8)
        k.cyl(s * 2.76, y + 0.45, z, 0.14, 0.14, 1.04, cream, 8)
        k.glow(s * 2.76, y + 1.1, z, 0.27, 0.32, 0.27, yellow)
      }
  }
  for (const s of sides) k.rod(2.76 * s, -2.26, -65.28, 2.76 * s, -1.22, -101.28, 0.076, navy)
}
function wing(k: Boardwalk, x: number, y: number, z: number, w: number, d: number, col: string, floors: number) {
  for (let i = 0; i < floors; i++) {
    const h = y + i * 3.57
    k.box(x, h + 0.17, z, w + 0.34, 0.34, d + 0.72, cream)
    k.box(x, h + 1.88, z, w, 3.13, d, col)
    k.box(x, h + 1.95, z, w + 0.04, 2.71, d + 0.06, '#205670')
    const count = Math.floor(w / 1.86)
    for (const s of sides) {
      for (let j = 0; j <= count; j++) {
        const a = x + w * (j / count - 0.5)
        k.box(a, h + 1.91, z + (s * d) / 2, j % 3 ? 0.095 : 0.33, 3.16, 0.14, cream)
        if (j < count) {
          const px = a + w / count / 2
          if (k.rnd() > 0.4)
            k.glow(px, h + 1.83, z + s * (d / 2 + 0.037), w / count - 0.25, 2.34, 0.039, '#ffb44e')
          k.box(px - 0.42, h + 1.77, z + s * (d / 2 + 0.074), 0.26, 2.31, 0.038, '#7bc8b5')
        }
      }
      for (let j = 0; j < 10; j++) {
        k.box(x + s * (w / 2 + 0.11), h + 1.9, z + (j - 4.5) * 0.55, 0.2, 3.14, 0.19, sand)
      }
    }
    k.box(x, h + 3.4, z, w + 0.67, 0.37, d + 0.9, cream)
    k.box(x, h + 3.56, z, w + 0.87, 0.13, d + 1.09, col)
    if (i > 0) {
      k.box(x, h + 0.06, z - d / 2 - 0.97, w + 1.14, 0.27, 2.03, cream)
      k.rail(x - w * 0.5, z - d / 2 - 1.9, x + w * 0.5, z - d / 2 - 1.9, h + 0.19)
      for (const s of sides) k.rail(x + s * w * 0.5, z - d / 2 - 1.93, x + s * w * 0.5, z - d / 2, h + 0.19)
    }
  }
  const top = y + floors * 3.57
  k.box(x, top + 0.14, z, w - 0.26, 0.22, d - 0.27, '#d99970')
  for (const s of sides) {
    k.box(x, top + 0.23, z + s * d * 0.5, w, 0.4, 0.25, cream)
    k.box(x + s * w * 0.5, top + 0.23, z, 0.25, 0.4, d, cream)
  }
  k.box(x + 1, top + 0.61, z + 1, 2.4, 0.78, 1.33, cream)
  k.cyl(x + 1, top + 1.05, z + 1, 0.55, 0.55, 0.14, navy, 12)
  for (let i = 0; i < 5; i++) k.box(x + 0.58 + i * 0.21, top + 1.13, z + 1, 0.07, 0.05, 0.82, cream)
}
function villa(k: Boardwalk, x: number, z: number, col: string, strip: string, tall: boolean) {
  k.box(x, -1.93, z, 21.86, 0.3, 15.3, sand)
  wing(k, x - 2, -1.81, z + 2, 15.6, 7.2, col, tall ? 3 : 2)
  wing(k, x + 6.31, -1.745, z - 1, 7.84, 11.94, strip, 2)
  const roof = tall ? 9.15 : 5.58
  k.rail(x - 9.68, z - 1.48, x + 2.32, z - 1.48, roof)
  if (tall) {
    // A circular rooftop plunge bath with miniature rolling whitecaps.
    const px = x - 5.59,
      pz = z + 1.8
    k.cyl(px, roof + 0.39, pz, 2.49, 2.49, 0.78, peach, 24)
    k.cyl(px, roof + 0.83, pz, 2.53, 2.53, 0.2, cream, 24)
    k.cyl(px, roof + 0.94, pz, 2.13, 2.13, 0.05, teal, 24)
    for (let i = 0; i < 21; i++) {
      const a = (i * tau) / 21
      const u = px + 1.76 * Math.cos(a),
        v = pz + 1.76 * Math.sin(a)
      k.motion(
        [u, roof + 0.98, v],
        (t, p) => {
          p.scale.y = 0.81 + 0.58 * Math.sin(3.96 * t + i)
        },
        () => {
          k.ball(u, roof + 0.98, v, 0.19, 0.09, 0.17, cream)
        },
      )
    }
    k.umbrella(x - 1.63, roof, z + 0.3, 1.53, berry)
    k.guest(x - 2.36, z + 1.68, roof)
  } else {
    // A dappled roof garden above the west villa.
    k.bulbs(x - 9.23, z - 0.93, x + 1.89, z - 0.93, roof, 3.32)
    k.umbrella(x - 5.44, roof, z + 2, 2.1, teal)
    for (const dir of sides) {
      const a = x - 5.44 + dir * 1.69
      k.box(a, roof + 0.19, z + 2, 1.23, 0.37, 2.48, cream)
      k.box(a, roof + 0.43, z + 2, 1.07, 0.12, 2.28, teal)
      k.box(a, roof + 0.66, z + 2.91, 1.04, 0.31, 0.58, cream, 0, -0.4)
    }
    k.guest(x - 1.75, z + 1.32, roof)
    k.guest(x - 7.13, z + 2.29, roof + 0.2, 'lounge', 0)
  }
  k.planter(x + 6.42, z - 4.43, 5.65, 3.1)
  for (const v of sides) {
    const px = x + 6.32 + v * 2.16
    k.box(px, 5.87, z - 3.98, 0.92, 0.45, 4.2, cream)
    for (let i = 0; i < 9; i++) {
      k.ball(px, 6.19, z - 5.74 + 0.44 * i, 0.46, 0.41, 0.46, i % 3 ? jade : '#6f903d')
      k.ball(px, 6.51, z - 5.74 + 0.44 * i, 0.14, 0.11, 0.14, i % 2 ? berry : cream)
    }
  }
  for (const s of sides) {
    k.box(x + 2.52, -0.09, z - 4.03 + s * 2.67, 0.31, 3.41, 0.31, cream)
    k.box(x - 9.37, -0.09, z - 4.03 + s * 2.67, 0.31, 3.41, 0.31, cream)
  }
  for (let j = 0; j < 25; j++) k.box(x - 9.6 + j * 0.51, 1.49, z - 4.29, 0.169, 0.28, 5.51, '#b16d41')
  k.box(x - 3.49, 1.26, z - 6.81, 12.68, 0.34, 0.23, cream)
  k.box(x - 4.02, -1.46, z - 3.98, 5.34, 0.62, 1.28, cream)
  k.box(x - 4.02, -1.09, z - 3.78, 5.34, 0.48, 0.49, strip)
  for (const s of sides) {
    k.box(x - 4.02 + s * 2.74, -1.06, z - 4.14, 0.56, 0.67, 1.34, col)
    k.box(x - 4.02 + s * 1.78, -0.99, z - 4.24, 0.67, 0.57, 0.33, strip, 0, 0.22, 0.29 * s)
    k.planter(x - 3.98 + s * 4.6, z - 5, -1.76, 3.09)
  }
  k.box(x - 4.02, -1.43, z - 5.73, 2.84, 0.72, 0.91, cream)
  k.guest(x - 6.41, z - 5.72, -1.76, 'idle', -1.75)
  for (const side of sides) {
    k.guest(x - 4.02 + side * 0.86, z - 4.4, -1.62, 'seated', side * 0.39)
    k.cyl(x - 4.02 + side * 0.65, -0.941, z - 5.73, 0.109, 0.088, 0.246, strip, 8)
    k.rod(x - 4.02 + side * 0.65, -0.966, z - 5.73, x - 4.02 + side * 0.7, -0.716, z - 5.67, 0.016, cream)
  }
  k.ball(x - 4.02, -0.99, z - 5.73, 0.37, 0.13, 0.31, cream)
  for (let j = 0; j < 5; j++)
    k.ball(
      x - 4.02 + 0.194 * Math.cos(j * 1.26),
      -0.863,
      z - 5.73 + 0.18 * Math.sin(j * 1.26),
      0.113,
      0.109,
      0.117,
      j % 2 ? yellow : berry,
    )
}
function pool(k: Boardwalk, x: number, z: number, col: string) {
  const water = -1.73
  k.box(x, -1.92, z, 18.43, 0.27, 10.89, cream)
  k.box(x, water - 0.052, z, 14.43, 0.1, 7.81, blue)
  k.box(x, water, z, 14.11, 0.056, 7.44, '#30cfcb')
  for (let i = 0; i < 54; i++) {
    const u = x + (k.rnd() - 0.5) * 13.3,
      v = z + (k.rnd() - 0.5) * 7
    k.motion(
      [u, water, v],
      (t, p) => {
        p.scale.x = 0.68 + 0.31 * Math.sin(2.1 * t + i)
      },
      () => {
        k.box(u, water + 0.033, v, 0.11 + k.rnd() * 0.69, 0.011, 0.037, i % 3 ? mint : cream)
      },
    )
  }
  for (const s of sides) {
    const a = x + s * 8.03
    k.umbrella(a, -1.77, z, 1.58, col)
    for (const dir of sides) {
      const b = z + dir * 2.3
      k.box(a, -1.54, b, 0.91, 0.29, 1.79, col)
      k.box(a, -1.23, b + dir * 0.86, 0.91, 0.16, 0.72, cream, 0, -0.89 * dir)
      k.box(a, -1.36, b, 0.35, 0.06, 1.31, cream)
    }
    k.guest(a, z + s * 2.59, -1.663, 'lounge', s === 1 ? 0 : Math.PI)
  }
  k.motion(
    [x - 3, water, z],
    (t, p) => {
      p.position.x = 0.91 * Math.sin(t)
      p.position.y = 0.043 * Math.sin(3 * t)
    },
    () => {
      k.guest(x - 3, z, water - 1.216, 'swim')
      for (let n = 0; n < 10; n++) {
        const a = (tau * n) / 10
        const u = x - 3 + 0.67 * Math.cos(a),
          v = z + 0.67 * Math.sin(a)
        k.motion(
          [u, water, v],
          (t, p) => {
            p.scale.z = 0.41 + 0.296 * Math.cos(t * 3.53 + n)
            p.position.y = k.crowd > 0.08 ? 0.041 : -2
          },
          () => k.box(u, water, v, 0.042, 0.012, 0.34, cream, -a),
        )
      }
    },
  )
}
function flamingo(k: Boardwalk) {
  const x = -9,
    y = -1.47,
    z = -139
  const pink = '#ff4986'
  k.motion(
    [x, y, z],
    (t, p) => {
      p.rotation.y = 0.25 * Math.sin(0.64 * t)
      p.position.y = 0.05 * Math.sin(t * 1.64)
      p.position.z = 0.24 * Math.cos(0.54 * t)
    },
    () => {
      for (let i = 0; i < 18; i++)
        k.ball(x + Math.cos((tau * i) / 18), y, z + 0.9 * Math.sin((tau * i) / 18), 0.45, 0.34, 0.46, pink)
      k.rod(x + 0.98, y, z, x + 1.46, y + 1.49, z, 0.214, pink)
      k.ball(x + 1.56, y + 1.61, z, 0.48, 0.44, 0.38, pink)
      k.ball(x + 1.94, y + 1.56, z, 0.33, 0.22, 0.25, cream)
      k.ball(x + 2.13, y + 1.37, z, 0.23, 0.28, 0.19, navy)
      for (const s of sides) {
        k.ball(x + 1.6, y + 1.74, z + s * 0.34, 0.085, 0.086, 0.077, navy)
        k.ball(x - 0.22, y + 0.24, z + s * 0.98, 0.76, 0.29, 0.28, '#ff7da4')
      }
      k.ball(x - 1.23, y + 0.29, z, 0.41, 0.31, 0.36, pink)
    },
  )
}
export function palmIsland(k: Boardwalk) {
  cay(k)
  k.walkers(-67, -104, 13, -2.93, 0.029)
  k.box(0, -1.981, -113, 5.73, 0.09, 22, cream)
  for (let j = 0; j < 12; j++) {
    k.box(0.41, -1.92, -122 - j * 1.97, 2.34, 0.12, 1.31, sand)
    if (j % 3 === 0)
      for (const s of sides) {
        k.cyl(s * 1.79, -1.54, -122 - j * 1.97, 0.11, 0.14, 0.92, navy)
        k.glow(s * 1.79, -0.99, -122 - j * 1.97, 0.24, 0.32, 0.25, yellow)
      }
  }
  villa(k, -12, -124, peach, berry, true)
  villa(k, 13, -121, mint, teal, false)
  pool(k, -11, -138, berry)
  pool(k, 12, -137, teal)
  flamingo(k)
  for (const s of sides) {
    for (let j = 0; j < 4; j++) k.palm(s * 3.57, -1.93, -105 - j * 3.44, 6 + j * 0.93)
    k.palm(s * 22.3, -1.95, -134, 8.1)
    for (let j = 0; j < 7; j++) k.guest(s * (2.4 + k.rnd() * 5.3), -105 - j * 1.39, -1.97)
  }
}
