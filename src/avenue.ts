import type { Kit } from './kit'
import { buildLot } from './avenue-buildings'

import { width } from './district-grid'
import type { Destination } from './boulevard'

const block = width / 3,
  lane = 3.5,
  road = '#484354',
  paper = '#fff0d0',
  paint = '#ffc142',
  dark = '#293955',
  curb = '#ffe4cb',
  pink = '#f5a29f'
const greens = ['#447351', '#639043', '#376948', '#699b5f']
const enamel = ['#e04857', '#39649a', '#ffa941', '#32b6ac', '#f5dfc5', '#ff839d']
const streetX = [block, 2 * block]

function light(k: Kit, x: number, z: number) {
  k.box(x, 2.09, z, 0.11, 4, 0.11, dark)
  k.box(x, 0.52, z, 0.26, 0.82, 0.26, dark)
  k.glow(x, 4.17, z, 0.39, 0.58, 0.39, '#ffe599')
  k.box(x, 4.49, z, 0.56, 0.11, 0.56, dark)
}

function parked(k: Kit, x: number, z: number) {
  const colour = enamel[Math.floor(k.rnd() * enamel.length)]
  const hardtop = Math.sin(x + z) > 0
  const trim = hardtop ? paper : colour
  k.box(x, 0.061, z, 3.79, 0.063, 1.58, '#342f43')
  k.box(x, 0.53, z, 3.94, 0.59, 1.61, colour)
  k.box(x - 0.12, 1.038, z, 1.94, 0.463, 1.4, '#37536a')
  k.box(x - 0.15, 1.3, z, 1.95, 0.11, 1.45, trim)
  k.box(x - 0.34, 1.03, z, 0.093, 0.5, 1.49, trim)
  k.box(x, 0.811, z, 3.89, 0.044, 1.64, paper)
  for (const sx of [-1, 1]) {
    const wheel = x + sx * 1.241
    k.cyl(wheel, 0.305, z, 0.306, 0.306, 1.717, '#282737', 10, 0, Math.PI / 2)
    k.cyl(wheel, 0.305, z, 0.168, 0.168, 1.739, '#b4b8b9', 10, 0, Math.PI / 2)
    k.box(x + sx * 1.98, 0.356, z, 0.102, 0.127, 1.65, '#d5c8b0')
    k.box(x + sx * 1.979, 0.56, z, 0.074, 0.214, 0.658, sx < 0 ? '#dc9c42' : dark)
    k.box(x - 0.12 + sx * 1.015, 1.019, z, 0.281, 0.57, 1.4, '#37536a', 0, 0, sx * 0.57)
    k.box(x - 0.12 + sx * 0.91, 1.057, z, 0.074, 0.548, 1.442, trim, 0, 0, sx * 0.57)
    k.box(x + 0.674, 0.936, z + sx * 0.81, 0.194, 0.129, 0.213, colour)
    for (const sz of [-1, 1])
      k.box(x + sx * 1.98, 0.59, z + sz * 0.54, 0.08, 0.22, 0.37, sx < 0 ? '#c82f44' : paper)
  }
}

// Real kerbs sit a step above the tarmac. Ground and road crossings share one
// surface so there are no flickering planes or gaps across a district join.
function streets(k: Kit, coastal: boolean, variant: number) {
  const start = coastal ? -50 : 0,
    end = coastal ? 115 : 96
  k.box(width / 2, -3, (start + end) / 2, width, 6, end - start, road)
  const routes = coastal ? [-47, 0, 46, 68, 90] : [4, 36, 68]
  const half = (z: number) => (z === 0 ? 5 : z === -47 ? 3 : coastal ? lane : 4)
  for (const z of routes) {
    const radius = half(z)
    for (let i = 0; i < 16; i++) {
      const x = ((i + 0.5) * width) / 16
      if (streetX.some((c) => Math.abs(c - x) < 6.6)) continue
      if (z !== 0) k.box(x, 0.015, z, 2.25, 0.02, 0.11, curb)
    }
    for (let col = 0; col < 3; col++) {
      const x = (col + 0.5) * block
      if (z === 0) {
        const span = block - (col === 1 ? 2 : 1) * lane
        const lineX = x + (col - 1) * lane * 0.5
        for (const s of [-1, 1]) {
          k.box(lineX, 0.015, s * 0.111, span, 0.02, 0.08, paint)
          k.box(lineX, 0.015, s * 4.54, span, 0.02, 0.095, curb)
          for (let i = -2; i <= 2; i++) {
            const u = x + i * 5.05
            if (i === 0) light(k, u, s * 5.48)
            else {
              k.box(u, 0.155, s * 5.68, 1, 0.08, 1, '#9f5947')
              k.palm(u, 0.19, s * 5.68, 4.6 + k.rnd() * 3.1)
            }
          }
        }
      } else if (z !== -47 && (variant + col + z) % 3 !== 0) {
        parked(k, x - 5 + k.rnd() * 9, z + (!coastal && z === 36 ? -1 : 1) * (radius - 1.12))
      }
    }
    for (const x of streetX) {
      for (const s of [-1, 1]) {
        const u = x + s * (lane + 1.5)
        for (let j = 0; j < (z === 0 ? 10 : 6); j++) {
          const v = z === 0 ? j * 0.93 - 4.21 : j - 0.5 * 5
          k.box(u, 0.022, z + v, 1.93, 0.022, 0.45, paper)
        }
        if (z - radius > start || s > 0) {
          for (let j = -3; j <= 3; j++)
            k.box(x + 0.92 * j, 0.022, z + s * (radius + 1.44), 0.44, 0.022, 1.94, paper)
        }
        light(k, x + s * (lane + 0.65), z + (z - radius > start ? s : 1) * (radius + 0.77))
      }
    }
  }
  for (const x of streetX) {
    for (let z = start + 3; z < end - 1; z += 6) {
      if (routes.some((center) => Math.abs(z - center) < half(center) + 3.8)) continue
      k.box(x, 0.016, z, 0.11, 0.02, 2.38, curb)
    }
  }
}

function court(k: Kit, x: number, z: number, w: number, d: number) {
  // Fenced neighbourhood hard court with a painted centre circle and two hoops.
  k.box(x, 0.155, z, w, 0.06, d, '#379c91')
  k.cyl(x, 0.199, z, 1.73, 1.73, 0.02, paper, 16)
  k.cyl(x, 0.214, z, 1.61, 1.61, 0.018, '#dd8250', 16)
  k.box(x, 0.23, z, w, 0.014, 0.1, paper)
  for (const a of [-1, 1]) {
    k.box(x + a * (w / 2 - 0.52), 0.199, z, 0.11, 0.02, d - 0.93, paper)
    k.box(x, 0.199, z + a * (d / 2 - 0.52), w - 1, 0.02, 0.11, paper)
    k.box(x, 0.197, z + a * (d / 2 - 1.75), 3.47, 0.018, 2.38, '#dd8250')
    k.box(x, 0.208, z + a * (d / 2 - 2.93), 3.47, 0.014, 0.1, paper)
    k.box(x, 1.91, z + a * (d / 2 - 0.21), 0.14, 3.47, 0.14, dark)
    k.box(x, 3.66, z + a * (d / 2 - 0.43), 1.78, 1.05, 0.14, paper)
    k.box(x, 3.49, z + a * (d / 2 - 0.52), 0.68, 0.48, 0.08, '#bd494b')
    k.cyl(x, 3.24, z + a * (d / 2 - 0.84), 0.34, 0.23, 0.16, '#fa752f')
    for (const b of [-1, 1]) {
      const u = x + a * (w / 2 - 0.1)
      k.box(u, 1.25, z + b * (d / 2 - 0.1), 0.11, 2.18, 0.11, dark)
      k.box(u, 1.25 + b * 1.06, z, 0.09, 0.09, d - 0.11, dark)
    }
  }
  k.ball(x + 1.18, 0.38, z + 0.64, 0.16, 0.16, 0.16, '#ff7619')
}

function pocket(k: Kit, x: number, z: number, w: number, d: number, theme: number) {
  if (theme === 0) {
    court(k, x, z, Math.min(w, 10), Math.min(d, 16))
    return
  }
  k.box(x, 0.14, z, w, 0.04, d, '#8bb563')
  k.box(x, 0.17, z, 1.61, 0.028, d, curb)
  k.box(x, 0.17, z, w, 0.032, 1.59, curb)
  const cafe = theme === 1
  if (cafe) {
    k.box(x, 0.19, z, 5.8, 0.08, 4.24, '#ecaf83')
    for (const a of [-1, 1]) {
      const u = x + a * 1.46
      if (a < 0) k.umbrella(u, 0.22, z, 1.38, '#fb5477')
      k.cyl(u, 0.91, z, 0.71, 0.71, 0.11, paper, 10)
      for (const b of [-1, 1]) k.box(u, 0.53, z + b * 1.04, 0.58, 0.63, 0.47, paint)
    }
  } else {
    k.cyl(x, 0.32, z, 2.14, 2.22, 0.32, curb, 16)
    k.cyl(x, 0.489, z, 1.88, 1.9, 0.07, '#42cade', 16)
    k.cyl(x, 1.03, z, 0.21, 0.43, 1.09, paper)
    k.cyl(x, 1.49, z, 0.95, 0.23, 0.39, paper)
    k.cyl(x, 1.69, z, 0.83, 0.82, 0.06, '#6fdddf')
    k.ball(x, 1.94, z, 0.25, 0.42, 0.25, '#b7e7eb')
  }
  for (const a of [-1, 1]) {
    k.box(x + 3.42 * a, 0.5, z, 0.64, 0.64, 2.42, '#b36052')
    k.box(x + 3.73 * a, 0.97, z, 0.12, 0.42, 2.4, '#cc825d')
    for (const b of [-1, 1]) {
      const u = x + a * (w / 2 - 1.44),
        v = z + b * (d / 2 - 1.7)
      k.palm(u, 0.16, v, 5.54 + k.rnd() * 3.42)
      for (let i = 0; i < 3; i++)
        k.ball(
          u + 0.63 * Math.sin(i * 1.9),
          0.63,
          v + 0.78 * Math.cos(i * 1.9),
          0.69,
          0.53 + k.rnd() * 0.62,
          0.84,
          greens[i],
        )
    }
  }
}

export function buildStreets(k: Kit, coastal: boolean, variant: number, district?: Destination): void {
  streets(k, coastal, variant)
  const rows = coastal
    ? [
        [-44, -26],
        [-26, -5],
        [5, 26],
        [26, 42.5],
        [49.5, 64.5],
        [71.5, 86.5],
        [93.5, 115],
      ]
    : [
        [8, 32],
        [40, 64],
        [72, 96],
      ]
  const open = (variant * 5 + 2) % 6
  const families: number[] = []
  const offsets = [0, 3, 1, 5, 2, 4, 0]
  for (let j = 0; j < rows.length; j++) {
    const garden = (open + (variant > 3 ? -1 : 1) * offsets[j] + 6) % 6
    const [from, to] = rows[j]
    const front = from === 5 ? 4.85 : from === -26 || from === 26 ? 0.74 : 1.83
    const back = to === -5 ? 4.85 : to === 115 || to === -26 || to === 26 ? 0.74 : 1.83
    const depth = Math.min(18.5, to - from - front - back)
    const z = (from + front + to - back) / 2
    for (let col = 0; col < 3; col++) {
      const left = col * block + (col === 0 ? 0 : lane)
      const right = (col + 1) * block - (col === 2 ? 0 : lane)
      const x = (left + right) / 2
      const span = right - left
      k.box(x, 0.06, (from + to) / 2, span, 0.12, to - from, from < 26 && coastal ? pink : '#edac95')
      if (from === 5 || to === -5) {
        const s = from === 5 ? 1 : -1
        k.box(x, 0.13, s * 5.08, span, 0.08, 0.16, curb)
        for (let i = 3; i < span; i += 3) k.box(left + i, 0.125, s * 6.82, 0.022, 0.01, 3.35, '#c5787b')
      }
      // Leave the raised pavement, markings and moving traffic intact on special blocks.
      if (district === 'neon' && (to === -5 || (from === 5 && col !== 0))) continue
      if (district === 'downtown' && (from === 8 || from === 40 || (from === 72 && col !== 0))) continue
      const start = left + (col === 0 ? 0.75 : 1.59)
      const end = right - (col === 2 ? 0.75 : 1.59)
      const split = (start + end) / 2 + (col === 1 ? 0 : (k.rnd() - 0.5) * 1.88)
      for (let side = 0; side < 2; side++) {
        const a = side === 0 ? start : split + 0.57
        const b = side === 0 ? split - 0.57 : end
        const center = (a + b) / 2
        const column = col * 2 + side
        if ((column === garden && (coastal || j !== 1)) || (coastal && j === 6 && (garden + 3) % 6 === column)) {
          pocket(k, center, z, b - a, depth, (variant + j + side) % 3)
        } else {
          // The final digit selects a building family. Avoid clusters of identical silhouettes.
          const index = 6 * j + column
          const nearby = [1, 2, 5, 6, 7].map((offset) => families[index - offset])
          let style = Math.floor(k.rnd() * 1024)
          while (nearby.includes(style % 10)) style = (style + 1) % 1024
          families[index] = style % 10
          buildLot(k, center, z, b - a, depth, style, coastal)
        }
      }
      if (from !== 5 && from !== -26 && from !== 26) {
        for (const dx of [-1, 1]) {
          const u = x + dx * span * 0.33
          k.palm(u, 0.12, from + 0.8, 4.7 + k.rnd() * 3.45)
          k.ball(u, 0.51, from + 0.88, 0.75, 0.63, 0.63, greens[(j + col + variant) % 4])
        }
      }
    }
  }
}
