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

function anchor(k: Boardwalk) {
  const z = -99
  k.cyl(0, -2.69, z, 1.71, 1.89, 0.61, peach, 12)
  k.cyl(0, -2.31, z, 1.84, 1.84, 0.16, cream, 12)
  k.rod(0, -1.98, z, 0, 1.54, z, 0.175, yellow)
  k.rod(-1.14, 0.89, z, 1.14, 0.89, z, 0.132, yellow)
  for (let i = 0; i < 14; i++) {
    const a = (tau * i) / 14,
      b = (tau * (i + 1)) / 14
    k.rod(
      0.43 * Math.cos(a),
      1.85 + 0.43 * Math.sin(a),
      z,
      0.43 * Math.cos(b),
      1.85 + 0.43 * Math.sin(b),
      z,
      0.106,
      yellow,
    )
  }
  for (const s of sides) {
    k.ball(1.14 * s, 0.89, z, 0.19, 0.19, 0.19, yellow)
    for (let i = 0; i < 8; i++) {
      const a = i * 0.154,
        b = (i + 1) * 0.154
      k.rod(
        s * 1.72 * Math.sin(a),
        -0.23 - 1.72 * Math.cos(a),
        z,
        s * 1.72 * Math.sin(b),
        -0.23 - 1.72 * Math.cos(b),
        z,
        0.17,
        yellow,
      )
    }
    k.cyl(s * 1.62, -0.81, z, 0.03, 0.35, 0.87, yellow, 4, Math.PI / 4, 0, -0.43 * s)
  }
}

// Rounded hull stations narrow toward the bow and lift out of the water.
// The whole model heels and heaves in unison around the waterline.
function yacht(
  k: Boardwalk,
  x: number,
  z: number,
  color: string,
  length: number,
  rotate: number,
  flybridge: boolean,
) {
  k.footprints.push({ x, z, w: length * 0.31, d: length, round: 1 })
  const phase = k.rnd() * tau
  k.motion(
    [x, -5, z],
    (t, p) => {
      p.rotation.y = rotate + 0.012 * Math.cos(phase + 0.57 * t)
      p.rotation.z = 0.034 * Math.sin(1.63 * t + phase)
      p.rotation.x = 0.015 * Math.sin(1.4 * t + phase * 2)
      p.position.y = 0.094 * Math.sin(t * 1.42 + phase)
      p.scale.setScalar(length / 14)
    },
    () => {
      for (let j = 0; j < 18; j++) {
        const f = (j + 0.5) / 18,
          width = 4.25 * (1 - 0.15 * (1 - f) ** 7 - 0.85 * f ** 4),
          mid = z + 7 - f * 14,
          lift = 0.56 * f ** 4
        k.box(x, -4.84 + lift, mid, width, 1.6, 0.8, color)
        k.box(x, -4.21 + lift, mid, width + 0.035, 0.15, 0.8, cream)
        k.box(x, -4.04 + lift, mid, width + 0.1, 0.12, 0.805, cream)
        k.box(x, -3.98 + lift, mid, width * 0.84, 0.055, 0.79, sand)
      }
      k.box(x, -4.36, z + 7.43, 3.46, 0.24, 1, cream)
      k.box(x, -4.205, z + 7.43, 3.31, 0.078, 0.92, '#b96942')
      k.box(x, -3.63, z + 0.72, 3.55, 0.98, 6.91, cream)
      k.box(x, -2.81, z + 0.49, 3.31, 1.07, 5.61, navy)
      k.box(x, -2.8, z - 2.35, 3.29, 1.24, 0.21, '#23658a', 0, 0.58)
      k.box(x, -2.2, z + 0.79, 3.64, 0.18, 6.43, cream)
      k.box(x, -2.04, z + 0.79, 3.3, 0.19, 5.95, cream)
      k.box(x, -3.74, z - 4.1, 1.96, 0.25, 1.79, cream, 0, 0.078)
      k.box(x, -3.57, z - 4.1, 1.72, 0.104, 1.63, mint, 0, 0.078)
      k.guest(x, z - 4.59, -3.49, 'skipper', -0.18)
      if (flybridge) {
        k.guest(x + 1.17, z + 5.48, -3.82, 'seated', Math.PI / 2)
        k.guest(x - 1.17, z + 5.31, -3.82, 'seated', -Math.PI / 2)
        k.cyl(x, -3.57, z + 5.46, 0.068, 0.076, 0.79, cream, 8)
        k.cyl(x, -3.16, z + 5.46, 0.49, 0.49, 0.063, sand, 10)
        for (const s of sides) k.cyl(x + s * 0.25, -3.02, z + 5.46, 0.082, 0.064, 0.209, berry, 8)
      }
      for (let i = 0; i < 7; i++) k.box(x - 0.69 + 0.23 * i, -3.494, z - 4.1, 0.082, 0.021, 1.52, cream, 0, 0.078)
      for (const s of sides) {
        for (let i = 0; i < 5; i++) k.ball(x + s * 2.118, -4.57, z + 3.7 - i * 1.26, 0.058, 0.145, 0.23, navy)
        for (let i = 0; i < 4; i++)
          k.box(x + s * 1.666, -2.75, z + 2.94 - i * 1.49, 0.1, 1.03, 0.099, cream, 0, 0.36)
        for (const f of [-2.8, 3.62]) k.rod(x + s * 1.93, -4, z + f, x + s * 1.93, -3.34, z + f, 0.042, cream)
        k.rod(x + s * 1.93, -3.34, z + 3.62, x + s * 1.93, -3.34, z - 2.8, 0.042, cream)
        k.rod(x + s * 1.93, -3.34, z - 2.8, x + s * 0.39, -2.87, z - 6.62, 0.045, cream)
        k.rod(x + s * 0.39, -3.58, z - 6.62, x + s * 0.39, -2.87, z - 6.62, 0.04, cream)
        for (let j = 0; j < 3; j++) {
          k.rod(x + s * 2.2, -3.81, z + 2 * j - 1, x + s * 1.94, -3.36, z + 2 * j - 1, 0.022, navy)
          k.cyl(x + s * 2.2, -4.19, z + 2 * j - 1, 0.128, 0.128, 0.85, cream, 8)
        }
        k.box(x + s * 1.17, -3.72, z + 5.46, 0.71, 0.52, 1.97, cream)
        k.box(x + s * 1.17, -3.42, z + 5.46, 0.58, 0.13, 1.84, color)
        k.glow(x + s * 1.77, -2.11, z - 1.84, 0.14, 0.13, 0.25, s === 1 ? berry : teal)
      }
      if (flybridge) {
        k.box(x, -1.59, z + 0.64, 2.47, 0.67, 3.5, blue)
        k.box(x, -1.19, z + 0.64, 2.74, 0.19, 3.93, cream)
        k.box(x, -0.87, z + 1, 1.94, 0.5, 1.29, cream)
        k.cyl(x, -0.18, z + 1, 0.52, 0.49, 0.57, cream)
        k.rod(x, -1.24, z + 0.41, x, 0.59, z + 0.71, 0.053, navy)
        k.glow(x, 0.64, z + 0.71, 0.14, 0.14, 0.14, yellow)
      } else {
        k.cyl(x, -1.77, z + 1, 0.45, 0.45, 0.47, cream)
        k.rod(x, -1.94, z + 0.71, x, -1.21, z + 0.91, 0.08, shade)
        k.rod(x - 0.83, -1.24, z + 0.91, x + 0.83, -1.24, z + 0.91, 0.079, cream)
      }
      k.rod(x, -3.95, z + 6.68, x, -2, z + 6.81, 0.038, navy)
      k.box(x + 0.41, -2.3, z + 6.83, 0.75, 0.46, 0.06, berry)
      k.box(x + 0.41, -2.23, z + 6.84, 0.75, 0.088, 0.062, cream)
    },
  )
}
function bistro(k: Boardwalk, x: number, z: number, col: string, name: string, accent: string) {
  k.box(x, -0.48, z, 11.5, 5.04, 6, col)
  k.box(x, -0.68, z - 3, 10.75, 3.24, 0.21, navy)
  for (let i = -4; i <= 4; i++) {
    k.box(x + i * 1.18, -0.66, z - 3.136, 0.115, 3.12, 0.093, cream)
    k.glow(x + i * 1.18 + 0.47, -0.49, z - 3.14, 0.14, 2.68, 0.1, yellow)
  }
  for (let i = -10; i <= 10; i++) {
    const tone = i % 2 ? cream : accent
    k.box(x + i * 0.557, 1.02, z - 3.78, 0.556, 0.095, 2.16, tone, 0, -0.38)
    k.box(x + i * 0.557, 0.47, z - 4.78, 0.556, 0.39, 0.11, tone)
  }
  k.shutter(x, 0.94, z - 3.23, 10.75, 3.88, accent)
  k.box(x, 1.79, z - 3.035, 11.3, 1.42, 0.33, cream)
  k.sign(x, 1.79, z - 3.207, 10.75, 1.16, name, cream, accent, Math.PI)
  k.box(x, 2.41, z, 12.07, 0.27, 6.49, cream)
  k.box(x, 2.7, z, 11.79, 0.31, 6.3, col)
  k.box(x, 2.87, z, 10.58, 0.1, 5.37, '#af7560')
  k.box(x, 3.35, z, 2.93, 0.96, 1.45, cream)
  for (let j = 0; j < 9; j++) k.box(x - 1.22 + j * 0.31, 3.88, z, 0.13, 0.1, 1.32, shade)
  for (const s of sides) {
    const a = x + s * 3.7
    k.umbrella(a, -3, z - 7.2, 1.81, accent)
    k.cyl(a, -2.23, z - 7.2, 0.88, 0.88, 0.1, cream)
    for (const dir of sides) {
      k.guest(a + dir * 1.11, z - 7.2, -2.975, 'seated', (dir * Math.PI) / 2)
      k.cyl(a + dir * 0.39, -2.153, z - 7.37, 0.165, 0.161, 0.04, cream, 10)
      k.ball(a + dir * 0.39, -2.096, z - 7.37, 0.098, 0.081, 0.128, yellow)
      k.rod(a + dir * 0.59, -1.97, z - 7.2, a + dir * 0.64, -1.766, z - 7.16, 0.015, navy)
      k.box(a + dir * 1.11, -2.53, z - 7.2, 0.61, 0.17, 0.68, col)
      k.box(a + dir * 1.38, -2.23, z - 7.2, 0.11, 0.59, 0.68, col)
      for (const b of sides) k.box(a + dir * 1.11, -2.78, z - 7.2 + b * 0.23, 0.38, 0.41, 0.084, shade)
      k.cyl(a + dir * 0.59, -2, z - 7.2, 0.085, 0.082, 0.31, accent)
    }
  }
  // Kitchen chimney, copper pipes and a rooftop herb planter.
  if (x < 0) {
    for (const side of sides) {
      k.cyl(x - 3 + side * 0.42, 3.58, z + 0.85, 0.29, 0.29, 1.38, shade, 8)
      k.cyl(x - 3 + side * 0.42, 4.26, z + 0.85, 0.43, 0.45, 0.14, cream, 8)
      k.rod(x - 3 + side * 0.42, 3.11, z + 0.85, x - 3 + side * 0.42, 3.11, z - 1.96, 0.082, peach)
    }
  } else {
    k.box(x + 3.52, 3.21, z, 1.35, 0.56, 4.13, peach)
    for (let j = 0; j < 9; j++)
      k.ball(x + 3.52, 3.57, z - 1.66 + j * 0.42, 0.56, 0.42, 0.52, j % 3 ? jade : '#7a933d')
  }
  k.guest(x, z - 5.12, -3, 'idle', 0.91)
  k.guest(x - 0.91, z - 5.82, -3, 'idle', -2.04)
}

export function marina(k: Boardwalk) {
  k.deck(0, -95, 55, 13)
  k.deck(0, -76.75, 6, 23.5)
  for (const s of sides) {
    k.rail(2.85 * s, -65, 2.85 * s, -88.5)
    k.bulbs(2.85 * s, -66, 2.85 * s, -77)
    k.bulbs(2.85 * s, -77, 2.85 * s, -88)
    k.rail(27.33 * s, -88.64, 3 * s, -88.64)
    k.rail(27.33 * s, -88.64, 27.33 * s, -101.35)
    k.planter(3.65 * s, -90.2, -3, 7.83)
    k.planter(26 * s, -94, -3, 6.48)
    k.planter(16.1 * s, -92, -3, 8.11)
    k.rail(1.6 * s, -101.37, 10.54 * s, -101.37)
    k.rail(13.24 * s, -101.37, 22.56 * s, -101.37)
  }
  bistro(k, -22, -92, peach, 'CUCINA', berry)
  bistro(k, 22, -92, mint, 'CORAL', teal)
  bistro(k, -9.47, -92, mint, 'BLUE CRAB', blue)
  bistro(k, 9.47, -92, yellow, 'CITRUS', jade)
  anchor(k)
  k.walkers(-67, -93, 12)
  for (let i = -2; i <= 2; i++) {
    const x = i * 12
    k.deck(x, -113, 2.9, 23)
    for (let j = 0; j < 6; j++) {
      for (const s of sides) {
        const u = x + s * 1.31,
          v = -103 - j * 4.16
        k.cyl(u, -2.74, v, 0.13, 0.15, 0.8, navy, 8)
        k.cyl(u, -2.39, v, 0.149, 0.147, 0.14, cream, 8)
        if (j % 2 === 1) k.glow(u, -2.27, v, 0.19, 0.13, 0.19, yellow)
      }
    }
    for (let j = 0; j < 6; j++) k.guest(x - 0.82 + k.rnd() * 1.59, -103 - j * 3.71)
  }
  for (let i = -3; i < 3; i++) {
    const x = (i + 0.5) * 12
    const berth = -112 + k.rnd() * 1.3
    yacht(
      k,
      x,
      berth,
      [berry, navy, teal, blue, peach, navy][i + 3],
      i % 2 ? 15.3 : 12.1,
      i % 2 ? 0.031 : Math.PI + 0.061,
      i % 2 !== 0,
    )
    const dir = x > 0 ? -1 : 1
    for (const s of sides) {
      const post = x + dir * 4.69
      const attachment = x + dir * (i % 2 ? 2.16 : 1.66)
      k.rod(post, -2.71, -111.32 + 4.16 * s, attachment, -4.19, berth + s * 2.85, 0.044, cream)
    }
  }
  for (const x of [-24, -12, 0, 12, 24]) {
    k.rod(x, -3, -123.84, x, -1.65, -123.84, 0.056, navy)
    for (let j = 0; j < 16; j++) {
      const a = (j * tau) / 16,
        b = ((j + 1) * tau) / 16
      k.rod(
        x + 0.44 * Math.cos(a),
        -2.18 + 0.44 * Math.sin(a),
        -123.96,
        x + 0.44 * Math.cos(b),
        -2.18 + 0.44 * Math.sin(b),
        -123.96,
        0.129,
        j % 4 === 0 ? cream : berry,
      )
    }
  }
  for (let i = 0; i < 12; i++) {
    const px = -24 + i * 4.29
    if (Math.abs(px) > 2.1) k.guest(px, -100.72, -3, 'idle', i % 2 ? 0.31 : -0.53)
  }
}
