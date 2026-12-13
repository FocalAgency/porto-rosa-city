import type { Kit } from './kit.ts'

const cream = '#fff2d1',
  aqua = '#4ee3d5',
  ink = '#302948',
  raspberry = '#e32868',
  pink = '#fa89a1',
  gold = '#ffb432'
const sides = [-1, 1]

function flamingo(k: Kit) {
  // Bent knee, curled neck and black-tipped beak above the café.
  const x = 127 / 3,
    z = -10
  k.cyl(x, 12.56, z, 1.34, 1.34, 0.4, ink, 16)
  k.cyl(x, 12.8, z, 1.24, 1.24, 0.1, aqua, 16)
  k.rod(x - 0.3, 12.85, z, x - 0.3, 15, z, 0.077, '#ff7737')
  k.rod(x - 0.99, 13.89, z, x + 0.55, 13.72, z, 0.071, '#fa983e')
  k.rod(x + 0.55, 13.72, z, x, 15, z, 0.074, '#fa983e')
  k.ball(x - 0.21, 15, z, 1.45, 0.72, 0.64, raspberry)
  k.ball(x - 0.31, 15.24, z + 0.19, 1.13, 0.56, 0.6, '#ff6886')
  for (let i = 0; i < 3; i++) k.rod(x - 1.9 + i * 0.25, 15.63 - i * 0.3, z, x - 0.55, 15.01, z + 0.48, 0.143, pink)
  const neck = [
    [0.6, 15],
    [0.99, 15.57],
    [0.56, 16.33],
    [0.67, 17],
    [1.01, 17.23],
  ]
  for (let i = 1; i < neck.length; i++) {
    const [a, b] = neck[i - 1],
      [c, d] = neck[i]
    k.rod(x + a, b, z, x + c, d, z, 0.174, '#ff567a')
    k.ball(x + c, d, z, 0.179, 0.182, 0.18, '#ff567a')
  }
  k.ball(x + 1.1, 17.22, z, 0.49, 0.44, 0.38, '#ff6988')
  k.rod(x + 1.43, 17.21, z, x + 1.84, 17.04, z, 0.179, cream)
  k.rod(x + 1.84, 17.04, z, x + 1.92, 16.74, z, 0.132, ink)
  for (const s of sides) {
    k.ball(x + 1.28, 17.32, z + s * 0.31, 0.079, 0.079, 0.062, ink)
    k.glow(x - 0.44, 15.32, z + s * 0.72, 0.74, 0.13, 0.115, '#ff5980')
  }
}

function flora(k: Kit) {
  const x = 49.25
  k.box(x, 6.02, -18.25, 23, 12, 12.65, '#ffe9bd')
  k.box(x, 1.61, -11.94, 22.67, 3, 0.085, ink)
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const z = -22.95 + i * 2.86
      k.glow(x + s * 11.52, 1.89, z, 0.14, 2.74, 2.41, i % 2 ? '#398789' : '#ffbb65')
      k.box(x + s * 11.52, 0.52, z, 0.27, 0.38, 2.85, pink)
    }
    k.box(x + s * 11.68, 3.58, -18.03, 0.4, 0.76, 11.95, raspberry)
    k.glow(x + s * 11.93, 3.61, -18.03, 0.12, 0.13, 12.05, aqua)
  }
  for (const dx of [-10.95, 0, 10.95]) k.box(x + dx, 1.75, -11.82, 0.82, 3.5, 0.52, '#ffa3a4')
  // A pastry counter and a record display behind the two roll-down grilles.
  for (const dx of [43.5, 55]) {
    k.box(dx, 1.45, -11.87, 9.65, 2.38, 0.06, dx < 50 ? '#57707c' : '#623557')
    k.box(dx, 0.53, -11.845, 9.68, 0.63, 0.06, dx < 50 ? '#ae5a4a' : '#b03c56')
    for (let j = -3; j <= 3; j++) {
      const a = dx + 1.24 * j
      k.box(a - 0.61, 1.54, -11.84, 0.07, 2.26, 0.09, cream)
      k.glow(a, 2.34, -11.81, 0.85, 0.067, 0.078, '#ffd789')
      if (dx > 50) {
        k.cyl(a, 1.53, -11.793, 0.47, 0.47, 0.055, ink, 12, 0, Math.PI / 2)
        k.cyl(a, 1.53, -11.75, 0.17, 0.17, 0.06, j % 2 ? gold : pink, 10, 0, Math.PI / 2)
      } else {
        k.box(a, 0.98, -11.82, 1.17, 0.095, 0.12, gold)
        for (const s of sides)
          k.ball(a + s * 0.231, 1.117, -11.768, 0.205, 0.119, 0.095, j % 2 ? '#dc8e39' : '#e6bd71')
      }
    }
  }
  k.box(x, 1.36, -11.34, 1.02, 1.43, 0.13, ink)
  k.sign(x, 1.76, -11.26, 0.9, 0.47, 'CAFÉ', cream, ink)
  for (let j = 0; j < 4; j++)
    k.box(x, 1.48 - j * 0.18, -11.249, 0.71 - j * 0.047, 0.046, 0.056, j % 2 ? cream : gold)
  for (let i = 0; i < 6; i++) {
    const a = 39.95 + 3.55 * i + (i > 2 ? 0.95 : 0)
    const tint = i < 3 ? '#ad4147' : '#13898a'
    k.cyl(a, 0.138, -9.39, 1.52, 1.52, 0.022, '#e8987e', 16)
    k.cyl(a, 0.158, -9.39, 1.46, 1.46, 0.022, '#fbb391', 16)
    // Cane chairs with a sprung back, curved saddle and splayed legs.
    for (const s of sides) {
      const b = a + 0.79 * s
      for (const t of sides) {
        k.rod(b + 0.26 * s, 0.14, -9.39 + 0.208 * t, b + 0.192 * s, 0.9, -9.39 + 0.21 * t, 0.036, ink)
        k.rod(b - 0.25 * s, 0.14, -9.39 + 0.212 * t, b - 0.161 * s, 0.55, -9.39 + 0.206 * t, 0.032, ink)
      }
      k.cyl(b, 0.531, -9.39, 0.276, 0.265, 0.117, tint, 10)
      k.box(b + 0.228 * s, 0.869, -9.39, 0.065, 0.251, 0.478, tint)
      k.box(b + 0.23 * s, 0.889, -9.39, 0.075, 0.042, 0.481, cream)
      k.cyl(a + s * 0.283, 0.928, -9.34, 0.125, 0.125, 0.037, tint, 10)
      k.cyl(a + s * 0.283, 0.999, -9.34, 0.07, 0.054, 0.12, cream, 10)
    }
    k.cyl(a, 0.86, -9.39, 0.49, 0.49, 0.09, cream)
    k.rod(a, 0.12, -9.39, a, 0.82, -9.39, 0.06, ink)
    k.cyl(a, 0.185, -9.39, 0.29, 0.29, 0.095, ink)
    k.cyl(a, 0.994, -9.39, 0.118, 0.09, 0.21, i % 2 ? '#ff8951' : '#eff5c9')
    k.rod(a, 1.1, -9.39, a + 0.06, 1.25, -9.39, 0.012, raspberry)
    if (i === 2 || i === 5) continue
    k.box(a + 1.77, 0.4, -9.39, 0.55, 0.55, 1.09, tint)
    k.box(a + 1.77, 0.69, -9.39, 0.61, 0.073, 1.14, cream)
    for (let j = -1; j <= 1; j++) {
      k.ball(a + 1.77, 0.78, -9.39 + 0.33 * j, 0.321, 0.33, 0.306, j % 2 ? '#5d944e' : '#176d64')
      k.ball(a + 1.78, 0.94, -9.3 + 0.328 * j, 0.138, 0.134, 0.139, j % 2 ? raspberry : gold)
    }
  }
  // Rounded ocean-liner balconies wrap the east corner.
  k.cyl(58.13, 7.72, -13.53, 3, 3, 8.55, '#289698', 24)
  for (let j = 0; j < 3; j++) {
    const h = 4.53 + j * 2.56
    k.box(x, h, -18.12, 23.88, 0.34, 13.74, pink)
    k.box(x, h + 1.22, -11.89, 21.92, 1.66, 0.12, '#25617a')
    k.box(x, h + 1.22, -24.59, 21.91, 1.66, 0.13, '#26768c')
    for (const s of sides) {
      k.box(x + s * 11.51, h + 1.22, -18.3, 0.14, 1.6, 10.31, '#397b91')
      for (let i = 0; i < 6; i++) k.box(x + s * 11.55, h + 1.22, -22.8 + i * 1.8, 0.19, 1.67, 0.15, cream)
    }
    for (let i = 0; i < 13; i++) {
      k.box(38.51 + 1.69 * i, h + 1.21, -18.21, 0.125, 1.79, 12.95, cream)
      if (k.rnd() < 0.47) k.glow(39.35 + 1.69 * i, h + 1.17, -11.8, 1.55, 1.42, 0.09, '#ffc386')
    }
    k.cyl(58.13, h, -13.53, 3.63, 3.63, 0.35, pink, 24)
    k.cyl(58.13, h + 0.16, -13.53, 3.47, 3.47, 0.23, cream, 24)
    for (let i = 0; i < 11; i++) {
      const a = (i * Math.PI) / 20
      k.box(58.13 + 3 * Math.cos(a), h + 1.24, -13.53 + 3 * Math.sin(a), 0.143, 2.22, 0.135, cream)
    }
    k.box(48, h + 0.06, -11.21, 20.35, 0.19, 0.17, cream)
    k.glow(48, h - 0.134, -11.24, 20.35, 0.11, 0.19, aqua)
  }
  k.box(x, 12.11, -17.72, 23.61, 0.38, 14.08, cream)
  k.box(x, 12.269, -17.65, 22.82, 0.06, 13.28, '#ed7c67')
  k.box(x, 12.02, -10.57, 23.69, 0.37, 0.23, raspberry)
  k.glow(x, 12.24, -10.43, 23.76, 0.095, 0.098, '#ff5479')
  // Projecting stepped fin, a bullnose marquee and a continuous line of bulbs.
  k.box(43.17, 7.98, -11.27, 5.97, 7.94, 1.58, '#227581')
  for (let i = -3; i <= 3; i++) {
    const h = 7.06 - 0.52 * Math.abs(i)
    k.box(43 + i * 0.79, 4.42 + h / 2, -10.31, 0.64, h, 0.37, i % 2 ? aqua : cream)
    k.glow(43 + i * 0.79, 4.45 + h / 2, -10.11, 0.078, h - 0.32, 0.065, aqua)
  }
  k.box(42.75, 12.14, -10.74, 5.88, 0.58, 4.33, cream)
  k.box(43, 3.95, -11.32, 11.86, 1.26, 1.7, raspberry)
  k.sign(43, 3.95, -10.45, 9.6, 1.23, 'CAFÉ FLORA', cream, raspberry)
  k.sign(54.77, 3.85, -11.25, 9.91, 1.06, 'VINYL ROOM', ink, gold)
  k.box(54.77, 3.84, -11.61, 10.7, 1.18, 0.68, gold)
  for (let i = 0; i <= 30; i++) k.glow(37.52 + i * 0.37, 3.29, -10.45, 0.105, 0.111, 0.1, '#fff5b1')
  // The rooftop deck has a checkerboard floor and a permanent sound booth.
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 6; j++) {
      k.box(45.5 + i * 1.24, 12.31, -13.61 - j * 1.13, 1.19, 0.036, 1.1, (i + j) % 2 ? '#ffb580' : '#cd5377')
    }
  for (const s of sides) {
    k.box(x + s * 11.48, 12.62, -17.92, 0.25, 0.75, 13.58, pink)
    k.box(x, 12.67, -17.77 + s * 6.79, 22.91, 0.28, 0.18, cream)
  }
  k.box(50.23, 12.48, -21.23, 13.36, 0.36, 1.57, ink)
  k.box(50.23, 13.11, -20.83, 13.36, 0.97, 0.71, ink)
  k.box(50.23, 13.61, -20.88, 13.4, 0.12, 0.83, '#a15362')
  for (const side of sides) {
    k.cyl(50.23 + side * 0.55, 13.707, -20.96, 0.33, 0.33, 0.077, ink, 16)
    k.cyl(50.23 + side * 0.55, 13.75, -20.96, 0.097, 0.097, 0.038, side > 0 ? pink : aqua)
    for (let j = 0; j < 4; j++)
      k.glow(50.23 + side * (0.062 + j * 0.043), 13.677, -20.93, 0.024, 0.045, 0.275, j % 2 ? gold : pink)
  }
  // A low upholstered banquette and planters on the edges of the dance floor.
  for (const s of sides) {
    const u = s < 0 ? 39.6 : 59.19
    k.box(u, 12.53, -17.14, 1.31, 0.56, 6.5, ink)
    k.box(u + s * 0.51, 13.1, -17.14, 0.37, 0.78, 6.52, raspberry)
    for (let j = -2; j <= 2; j++) k.box(u, 12.88, -17.14 + j * 1.29, 0.99, 0.28, 1.22, j % 2 ? pink : '#fa8a73')
    for (const t of sides) {
      k.cyl(u, 12.78, -17.14 + t * 3.93, 0.65, 0.49, 0.95, cream, 10)
      k.ball(u, 13.36, -17.14 + t * 3.93, 0.68, 0.69, 0.65, '#328866')
    }
  }
  k.box(50.23, 14.64, -22.43, 13.77, 4.71, 0.49, '#156676')
  k.sign(50.23, 15.45, -22.16, 9.33, 2.07, 'FLORA', '#ff97b1', ink)
  for (const s of sides) {
    k.palm(49 + s * 9.66, 12.3, -22.95, 4.83)
    k.box(50.23 + s * 6.12, 14.63, -21.95, 1.14, 4.4, 0.93, ink)
    for (let i = 0; i < 3; i++)
      k.cyl(50.23 + s * 6.12, 13.23 + i * 1.36, -21.45, 0.43, 0.43, 0.15, '#705f81', 12, 0, Math.PI / 2)
  }
  for (let i = 0; i < 3; i++)
    k.glow(50.23, 17.08 + i * 0.28, -22.37, 15.18 - i * 1.78, 0.13, 0.37, i === 1 ? '#ff467b' : aqua)
  for (const z of [-12.95, -18.95]) {
    const height = z > -14 ? 17.83 : 15
    for (const s of sides) k.rod(x + s * 9.54, 12.22, z, x + s * 9.54, height + 1.22, z, 0.084, ink)
    for (let i = -10; i < 10; i++) {
      const a = x + i * 0.954,
        h = height + 0.012 * i * i
      k.rod(a, h, z, a + 0.954, height + 0.012 * (i + 1) ** 2, z, 0.031, ink)
      k.glow(a, h - 0.12, z, 0.17, 0.23, 0.17, i % 2 ? '#ffcd74' : '#ff7d92')
    }
  }
  flamingo(k)
}

function theatre(k: Kit, x: number, west: boolean) {
  const colour = west ? '#d34a5c' : '#27b4b1',
    trim = west ? gold : aqua,
    height = west ? 12 : 9
  k.box(x, height / 2, -17.8, 25.62, height, 14.48, colour)
  k.box(x, 2, -10.57, 24.76, 3.59, 0.18, ink)
  k.box(x, height, -17.8, 26.41, 0.59, 14.98, cream)
  k.box(x, height + 0.4, -17.6, 25, 0.29, 13.59, trim)
  k.box(x, height + 1.42, -20.35, 9.1, 2, 6.31, cream)
  for (const s of sides) {
    for (let i = 0; i < 5; i++) {
      k.box(x + s * 12.87, height * 0.59, -23 + i * 2.54, 0.14, height * 0.54, 1.81, ink)
      k.box(x + s * 12.94, height * 0.59, -23 + i * 2.54, 0.16, 0.18, 1.93, trim)
    }
    for (let j = 0; j < 2; j++) {
      k.box(x + s * 8.18, 5.84 + j * 2.25, -10.51, 7.89, 1.62, 0.15, ink)
      k.box(x + s * 8.18, 5 + j * 2.25, -10.46, 8.66, 0.22, 0.62, cream)
    }
    k.box(x + s * 7.2, 2, -10.34, 10.68, 3.1, 0.35, '#223457')
    for (let i = 0; i < 5; i++) {
      const u = x + s * (3.33 + i * 1.97)
      k.glow(u, 1.94, -10.13, 1.76, 2.6, 0.13, i % 2 ? '#ffad78' : '#4096a1')
      k.box(u, 1.93, -10.03, 0.088, 2.66, 0.09, cream)
    }
  }
  for (let i = -2; i <= 2; i++) {
    const h = height + 6.62 - Math.abs(i) * 2.14
    k.box(x + i * 1.52, h / 2, -10.56, 1.42, h, 1.55, cream)
    k.glow(x + i * 1.52, h / 2, -9.72, 0.28, h - 0.48, 0.14, trim)
  }
  k.box(x, 4.11, -9.73, 23, 1.62, 3.91, trim)
  k.sign(x, 4.07, -7.748, 15.85, 1.28, west ? 'TONIGHT  •  BOLERO' : 'SURF  •  SWIM  •  SKATE', ink, cream)
  for (const y of [3.39, 4.84])
    for (let i = -15; i <= 15; i++) k.glow(x + i * 0.71, y, -7.67, 0.139, 0.14, 0.16, '#fff4ac')
  const title = west ? 'RITMO' : 'TIDE'
  k.box(x, 5.53 + title.length, -9.48, 2.59, title.length * 2.12, 0.98, ink)
  for (const s of sides) k.glow(x + s * 1.34, 5.53 + title.length, -8.97, 0.16, title.length * 2.12, 0.15, trim)
  for (let j = 0; j < title.length; j++)
    k.sign(x, 6.56 + 2 * (title.length - j - 1), -8.961, 2.28, 2.04, title[j], trim, ink)
  for (let i = 0; i < 3; i++) k.glow(x, height - 1 + i * 0.47, -10.14, 24.11, 0.19, 0.43, trim)
}

export function neonStrip(k: Kit) {
  flora(k)
  theatre(k, 14.57, true)
  theatre(k, 83.74, false)
  for (const x of [39.6, 58.7, 72.3, 94.9]) {
    k.palm(x, 0.12, 19.74, 5.41 + k.rnd() * 2)
    for (let i = 0; i < 4; i++)
      k.ball(x - 0.7 + i * 0.58, 0.54, 19.71, 0.75, 0.53, 0.79, i % 2 ? '#61922d' : '#1e795c')
  }
  // Mosaic plaza and peppermint parasols opposite the club.
  for (const x of [49.18, 83.61]) {
    for (let i = 0; i < 4; i++)
      k.cyl(
        x,
        0.14 + i * 0.024,
        15.76,
        6.33 - i * 0.73,
        6.33 - i * 0.73,
        0.04,
        [cream, '#4bbab5', cream, '#f16a6a'][i],
        24,
      )
    for (let i = 0; i < 10; i++) {
      const t = (i * Math.PI) / 5
      k.box(x + 2.3 * Math.cos(t), 0.244, 15.76 + 2.3 * Math.sin(t), 3.19, 0.045, 0.44, cream, -t)
    }
    for (const s of sides) {
      k.umbrella(x + s * 8.44, 0.14, 11.52, 1.78, s < 0 ? raspberry : '#0c9c98')
      k.box(x + s * 8.44, 0.56, 13.5, 3.58, 0.18, 0.78, '#c96348')
      for (const a of sides) k.box(x + s * 8.44 + a * 1.37, 0.31, 13.5, 0.17, 0.49, 0.64, ink)
    }
  }
}
