import type { Kit } from './kit.ts'
import { station as x } from './boulevard.ts'

const milk = '#fff2d4',
  ink = '#23324e',
  sun = '#ffad29',
  mint = '#41d6c3',
  rose = '#ff5774'
const sides = [-1, 1]

// Slabs and piers span both sides of the glass. Each tower has its own
// setback profile and sunshade rhythm, even when viewed from behind.
function tower(k: Kit, cx: number, z: number, levels: number, style: number) {
  const [facade, shade, glass, light] = [
    ['#f99479', '#fd556e', '#334474', '#ff824d'],
    ['#ffebc2', '#38cdb6', '#166081', '#69ffed'],
    ['#a195dc', '#ffb94a', '#354b85', '#ffab38'],
  ][style]
  const height = levels * 2.92
  k.box(cx, 2.04, z, 22, 4, 18, glass)
  k.box(cx, 4.07, z, 23, 0.38, 19, milk)
  for (let j = 0; j < levels; j++) {
    const level = j / levels
    const w = style === 1 ? 20 - 2 * Math.floor(j / 5) : style === 2 ? 20 - Math.floor(j / 3) * 2 : 21 - 0.36 * j
    const h = 4.34 + 2.92 * j
    const depth = style === 0 ? 17 - 0.42 * j : 16 - 3 * Math.floor(1.9 * level)
    k.box(cx, h + 1.39, z, w, 2.93, depth, j % 3 === 1 ? '#366989' : glass)
    k.box(cx, h, z, w + 1.28, 0.39, depth + 1.08, facade)
    k.box(cx, h + 0.28, z, w + 0.81, 0.17, depth + 0.79, shade)
    for (const s of sides) {
      for (let i = -3; i <= 3; i++) {
        const a = cx + (i * w) / 7
        if (k.rnd() < 0.38)
          k.glow(a, h + 1.53, z + (s * depth) / 2, w / 7 - 0.38, 1.52, 0.1, k.rnd() < 0.6 ? '#ffcb85' : '#8dc4d8')
        if (s > 0 && i < 3) k.box(a + w / 14, h + 1.57, z, 0.14, 2.62, depth + 0.25, facade)
      }
      for (let i = -2; i <= 2; i++) {
        const v = z + (i * depth) / 5
        if (k.rnd() < 0.4) k.glow(cx + (s * w) / 2, h + 1.61, v, 0.12, 1.59, depth / 5 - 0.42, '#ffbb8e')
        if (s > 0 && i < 2) k.box(cx, h + 1.53, v + depth / 10, w + 0.23, 2.6, 0.16, facade)
      }
      k.box(cx + s * (w / 2 - 0.46), h + 1.39, z, 0.63, 2.95, depth + 0.82, facade)
    }
    if (style === 0) {
      const a = cx + 7.93 - 0.12 * j
      k.cyl(a, h + 1.37, z + 5, 3.51, 3.51, 2.94, glass, 16)
      k.cyl(a, h, z + 5, 4.1, 4.1, 0.34, milk, 16)
      k.cyl(a, h + 0.24, z + 5, 3.89, 3.89, 0.19, shade, 16)
    }
    if (style === 2) k.glow(cx, h + 0.31, z + depth / 2 + 0.41, w + 0.73, 0.12, 0.12, light)
  }
  for (const s of sides) {
    for (let i = -3; i <= 3; i++) {
      k.box(cx + 3.22 * i, 2.03, z + s * 9.03, 0.49, 4.06, 0.74, facade)
      if (i < 3) k.glow(cx + 3.22 * i + 1.61, 2.13, z + s * 9.01, 2.67, 2.99, 0.12, '#95cddd')
    }
    k.box(cx + s * 7.87, 2.13, z + 9.54, 3.58, 0.68, 0.48, shade)
  }
  // Stepped sleeved crowns and an illuminated midnight beacon.
  for (let n = 0; n < 4; n++) {
    k.box(cx, height + 4.4 + n * 1.14, z, 15 - 2 * n, 1.35, 14 - 1.53 * n, n % 2 ? shade : facade)
    k.box(cx, height + 4.84 + n * 1.14, z, 15.53 - 2 * n, 0.25, 14.57 - 1.53 * n, milk)
  }
  for (let j = -2; j <= 2; j++) {
    const h = (style === 1 ? 10 : 6) - 1.66 * Math.abs(j)
    k.box(cx + j * 1.4, height + 6 + h / 2, z, 1.22, h, 6.43, facade)
    k.glow(cx + j * 1.4, height + 6 + h / 2, z + 3.3, 0.28, h, 0.21, light)
  }
  if (style === 1) {
    for (let j = -2; j <= 2; j++) {
      const h = height + 8 - 2.2 * Math.abs(j)
      k.box(cx + j * 1.65, h / 2, z + 8.99, 1.13, h, 0.64, facade)
      k.glow(cx + j * 1.65, h / 2, z + 9.33, 0.31, h, 0.12, light)
    }
    k.rod(cx, height + 15, z, cx, height + 20, z, 0.18, ink)
    k.glow(cx, height + 20, z, 0.43, 0.76, 0.43, rose)
  }
}

function sunClock(k: Kit) {
  k.cyl(x, 13.5, 40.61, 1.95, 1.95, 0.81, ink, 32, 0, Math.PI / 2)
  k.cyl(x, 13.5, 41.05, 1.79, 1.79, 0.19, sun, 32, 0, Math.PI / 2)
  k.cyl(x, 13.5, 41.17, 1.48, 1.48, 0.12, milk, 32, 0, Math.PI / 2)
  for (let i = -10; i <= 10; i++) {
    const y = i * 0.135
    k.glow(x, 13.5 + y, 41.232, 2 * Math.sqrt(2.04 - y * y), 0.136, 0.009, '#ffda81')
  }
  for (let n = 0; n < 24; n++) {
    const a = (n * Math.PI) / 12,
      len = n % 2 ? 0.54 : 1.12
    const dx = Math.sin(a),
      dy = Math.cos(a)
    k.rod(
      x + 1.87 * dx,
      13.5 + 1.87 * dy,
      40.67,
      x + (1.87 + len) * dx,
      13.5 + (1.87 + len) * dy,
      40.67,
      0.118,
      sun,
    )
    k.glow(x + (1.84 + len) * dx, 13.5 + (1.84 + len) * dy, 40.67, 0.28, 0.3, 0.23, '#ffdf7b')
    if (n % 2 === 0) k.box(x + dx * 1.24, 13.5 + dy * 1.24, 41.235, 0.088, 0.27, 0.05, ink, 0, 0, -a)
  }
  k.ball(x, 13.5, 41.45, 0.17, 0.17, 0.14, rose)
}

function central(k: Kit) {
  // Single shuttle spans the avenue. Piers stay outside the traffic lanes.
  k.box(x, 5.88, 36, 90.3, 0.91, 3.51, '#ae8382')
  k.box(x, 6.29, 36, 90.8, 0.32, 4.33, milk)
  for (const s of sides) {
    k.box(x, 6.11, 36 + s * 1.92, 90.42, 0.3, 0.09, rose)
    k.box(x, 6.47, 36 + s * 0.61, 89, 0.13, 0.22, ink)
    k.box(x + s * 44, 6.95, 36, 0.45, 1.47, 3.93, rose)
  }
  for (let i = 0; i < 65; i++) k.box(x - 43.21 + i * 1.35, 6.47, 36, 0.23, 0.11, 2.62, '#6b5c77')
  for (const a of [8, 21, 39, 51, 60, 74, 89]) {
    for (const s of sides) {
      k.box(a, 2.63, 36 + s * 4.55, 1.11, 5.26, 1, milk)
      k.box(a, 1.29, 36 + s * 4.55, 1.22, 0.51, 1.09, mint)
      k.box(a, 4.56, 36 + s * 4.55, 1.26, 0.34, 1.13, rose)
    }
    k.box(a, 5.16, 36, 1.34, 0.81, 10.13, milk)
    k.box(a, 5.55, 36, 1.36, 0.32, 10.16, mint)
  }
  for (const a of [x - 35, x, x + 35]) {
    const width = a === x ? 23.44 : 18.54
    // Tactile safety stripes run along the platform edge. The barriers have
    // a clear opening onto each staircase.
    for (const sign of sides) {
      const span = width / 2 - 2.4,
        u = a + sign * (2.4 + span / 2)
      k.box(u, 7.82, 41.05, span, 0.077, 0.071, ink)
      k.box(u, 7.33, 41.05, span, 0.051, 0.051, '#58838a')
      for (let i = 0; i <= 8; i++) k.box(a + sign * (2.4 + (i * span) / 8), 7.35, 41.05, 0.062, 0.96, 0.064, ink)
      for (let i = 0; i < 14; i++) {
        k.box(a + (sign * (i + 0.5) * width) / 28, 6.915, 37.87, 0.44, 0.028, 0.117, ink)
      }
      k.glow(u, 10.39, 40.21, span - 0.48, 0.117, 0.38, '#ffde86')
      if (a === x) {
        const t = u + sign * 1.63
        k.box(t, 7.26, 40.32, 2.97, 0.145, 0.61, '#b95a4d')
        for (let i = -1; i <= 1; i++) {
          k.box(t + i * 0.97, 7.61, 40.56, 0.91, 0.61, 0.11, '#dd7b52')
          k.box(t + i * 0.97, 7.08, 40.32, 0.093, 0.49, 0.41, ink)
        }
        k.box(u - sign * 2.76, 7.91, 40.42, 0.95, 2.09, 0.49, sign === 1 ? rose : mint)
        k.box(u - sign * 2.76, 8.17, 40.69, 0.67, 0.61, 0.061, ink)
        k.glow(u - sign * 2.76, 8.19, 40.74, 0.54, 0.45, 0.06, '#a2e6e6')
        k.box(u - sign * 2.76, 7.51, 40.73, 0.62, 0.15, 0.07, ink)
      }
    }
    for (const side of [-1, 1]) {
      k.box(a, 6.54, 36 + side * 3.41, width, 0.61, 3.58, '#fff0cb')
      k.box(a, 6.87, 36 + side * 1.88, width, 0.054, 0.37, sun)
      k.box(a, 6.41, 36 + side * 5.19, width, 0.36, 0.15, mint)
      k.glow(a, 6.27, 36 + side * 5.28, width, 0.097, 0.11, mint)
      for (const s of sides) {
        const u = a + s * (width / 2 - 0.62),
          v = 36 + side * 4.81
        k.box(u, 8.58, v, 0.33, 4, 0.3, ink)
        k.box(u, 9.83, v, 0.39, 0.52, 0.38, sun)
      }
      const shelter = side < 0 ? 3.92 : 1.93
      k.box(a, 10.66, 36 + side * (5.89 - shelter / 2), width + 0.46, 0.38, shelter, milk)
      k.box(a, 10.83, 36 + side * (5.89 - shelter / 2), width + 0.48, 0.11, shelter + 0.03, mint)
      k.box(a, 10.46, 36 + side * 5.89, width + 0.52, 0.31, 0.17, ink)
    }
    if (a !== x) {
      k.sign(a, 10.34, 41.99, 8, 0.88, a < x ? 'GARDENS' : 'BAYFRONT', milk, ink)
      k.box(a, 10.34, 41.91, 8.06, 1, 0.15, ink)
    }
    // Broad illuminated stair treads descend to each plaza.
    for (let j = 0; j < 23; j++) {
      const h = (6.7 * (23 - j)) / 23
      k.box(a, h / 2 + 0.12, 41.5 + j * 0.44, 4.8, h, 0.45, j % 2 ? '#e9b296' : '#ffd5b5')
      k.box(a, h + 0.129, 41.68 + j * 0.44, 4.72, 0.025, 0.063, milk)
      if (j % 4 === 0)
        for (const s of sides) {
          k.box(a + s * 2.335, h + 0.473, 41.51 + j * 0.44, 0.079, 0.87, 0.079, ink)
          k.glow(a + s * 2.11, h - 0.027, 41.73 + j * 0.44, 0.303, 0.098, 0.037, '#ffcd66')
        }
    }
    for (const side of sides) {
      k.rod(a + side * 2.33, 7.64, 41.34, a + side * 2.33, 1.13, 51.36, 0.081, ink)
      k.rod(a + side * 2.33, 1.13, 51.36, a + side * 2.33, 0.12, 51.36, 0.074, ink)
      const v = a + side * 4.31
      k.box(v, 1.37, 50.58, 0.13, 2.57, 0.13, ink)
      k.box(v, 2.55, 50.58, 2.89, 0.67, 0.135, ink)
      k.sign(v, 2.55, 50.66, 2.77, 0.61, side < 0 ? 'TRAINS →' : '← TRAINS', milk, ink)
      k.box(v, 0.42, 50.58, 1.69, 0.56, 1.37, '#cb6749')
      for (let i = -1; i <= 1; i++) k.ball(v + 0.42 * i, 0.81, 50.58, 0.51, 0.47, 0.64, i ? '#2f977b' : '#84aa51')
    }
  }
  k.box(x, 10.31, 41.94, 16.63, 1.43, 0.35, ink)
  k.sign(x, 10.31, 42.13, 13.29, 1.26, 'ROSA CENTRAL', milk, ink)
  for (const side of sides) {
    for (let j = 0; j < 3; j++)
      k.glow(x + side * 6.72, 11.39 + 0.36 * j, 40.64, 8.13 - j * 1.39, 0.19, 0.27, j === 1 ? rose : mint)
  }
  sunClock(k)
}

function plaza(k: Kit, cx: number, z: number) {
  k.box(cx, 0.16, z, 21, 0.074, 8.78, milk)
  for (let i = -7; i <= 7; i++) k.box(cx + i * 1.28, 0.212, z, 0.69, 0.022, 5.34, '#ef9283', 0.41)
  for (const side of sides) {
    k.box(cx + side * 8.54, 0.51, z, 3.08, 0.74, 8, milk)
    k.box(cx + side * 8.54, 0.87, z, 2.73, 0.23, 7.67, '#a95a49')
    for (let i = -2; i <= 2; i++) {
      k.ball(cx + side * 8.51, 0.99, z + i * 1.43, 1.3, 0.79, 1.07, i % 2 ? '#17866b' : '#7da63c')
    }
    k.palm(cx + side * 8.42, 0.94, z, 6.91 + k.rnd() * 2.1)
    k.box(cx + side * 6.52, 0.69, z, 1.04, 0.29, 6, '#b96043')
    for (const s of sides) k.box(cx + side * 6.52, 0.45, z + s * 2.44, 0.62, 0.44, 0.24, ink)
  }
}

export function skyline(k: Kit) {
  tower(k, 14.5, 19.81, 10, 0)
  tower(k, x, 19.81, 13, 1)
  tower(k, 83.17, 19.81, 11, 2)
  central(k)
  for (const cx of [x - 35, x, x + 35]) plaza(k, cx, 57.7)
  for (const cx of [x, x + 35]) {
    plaza(k, cx, 79)
    k.box(cx, 0.4, 90, 20, 0.57, 7.3, milk)
    k.box(cx, 0.71, 90, 19.33, 0.12, 6.83, '#34b5ba')
    for (let i = -3; i <= 3; i++) {
      const u = cx + 2.46 * i
      k.cyl(u, 0.93, 90, 0.47, 0.62, 0.37, ink)
      k.motion(
        [u, 1, 90],
        (t, p) => {
          p.scale.y = 0.75 + 0.41 * Math.sin(2.5 * t + i)
        },
        () => {
          k.cyl(u, 2.5, 90, 0.054, 0.15, 3.19, '#98ffef')
          k.ball(u, 4.1, 90, 0.21, 0.25, 0.21, milk)
        },
      )
    }
  }
}
