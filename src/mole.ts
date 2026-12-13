import type { Kit } from './kit'
import { visitor } from './coast'
// Sandy hook and the old ferry landing behind the hotels.
export function mole(k: Kit) {
  const cream = '#f6d6af'
  // The cove sweeps round the far end of the esplanade.
  const edge = (x: number) =>
    -80.5 - 0.82 * Math.max(0, -x - 18) - 4.25 * Math.sin(0.34 * x + 1) - 0.9 * Math.cos(0.86 * x)
  const section = (x: number): [number, number, number][] => {
    const z = edge(x)
    return [
      [x, -3.17, -61],
      [x, -3.27, z + 3.88],
      [x, -4.65, z + 0.7],
      [x, -5.32, z - 0.55],
    ]
  }
  for (let i = 0; i < 100; i++) {
    const x = -61 + i * 0.5,
      a = section(x),
      b = section(x + 0.5)
    for (let j = 0; j < 3; j++) {
      const shade = ['#ffdfba', '#ffecc9', '#f9dbbe'][j]
      k.tri(a[j], b[j], a[j + 1], shade)
      k.tri(a[j + 1], b[j], b[j + 1], shade)
    }
  }
  for (const [x, z] of [
    [-21, -76],
    [-25, -81],
    [-32, -83],
    [-36, -86],
    [-38, -88],
    [-51, -95],
    [-53, -97],
    [-50, -100],
  ]) {
    if (z < edge(x) + 4.8) continue
    k.umbrella(x, -3.2, z, 1.38, k.rnd() > 0.55 ? '#d94955' : '#407498')
    k.box(x + 1.5, -3.14, z, 0.75, 0.09, 1.87, cream, 0.32)
  }
  for (let i = 0; i < 21; i++) {
    const x = -55 + k.rnd() * 37,
      z = edge(x) + 4.6 + k.rnd() * 1.38
    visitor(k, x, -3.23, z, i)
  }
  for (let i = 0; i < 45; i++) {
    const span = i < 17 ? 13.5 - i * 0.16 : 11.1 - 0.18 * (i - 17)
    const x = -60 - i * 0.02
    k.box(x, -5, -78 - i, span, 2.1, 1.15, cream)
    for (const sign of [-1, 1]) {
      const edge = x + sign * (span * 0.48 + k.rnd() * 0.54)
      k.ball(edge, -4.55, -78 - i, 1.25, 0.85, 1.36, cream)
      for (let j = 0; j < 3; j++)
        k.ball(
          edge + sign * k.rnd() * 1.6,
          -4.89,
          -77.8 - i - k.rnd(),
          0.4 + k.rnd() * 0.49,
          0.46,
          0.55,
          '#d4a791',
        )
    }
    if (i % 4 === 2) k.palm(x - 1.9, -4, -78 - i, 4.2 + k.rnd() * 2.7)
  }
  for (let i = 0; i < 19; i++) {
    const x = -59 + i
    k.box(x, -3.62, -116, 0.96, 0.31, 2.65, i % 2 ? '#c48557' : '#cb9869')
    if (i % 2 === 0)
      for (const z of [-117.2, -114.8]) {
        k.cyl(x, -4.32, z, 0.125, 0.18, 2.9, '#76453c')
        k.cyl(x, -2.82, z, 0.14, 0.14, 0.12, cream)
        if (i < 18) {
          k.rod(x, -2.96, z, x + 2, -2.96, z, 0.038, '#624143')
          k.rod(x, -3.5, z, x + 2, -4.84, z, 0.08, '#834d3c')
        }
      }
  }
  for (const x of [-49, -43]) {
    k.cyl(x, -1.2, -115, 0.09, 0.13, 5, '#965240')
    k.rod(x - 1.2, 0.6, -115, x + 1.2, 0.6, -115, 0.07, '#563434')
    k.tri([x, 1.15, -115], [x, -0.07, -115], [x + 1.8, 0.4, -115], '#f43643')
  }
  // Net lockers and slatted crates at the landing. Leave a clear path to the end.
  for (let i = 0; i < 6; i++) {
    const x = -47.48 + i * 0.9,
      z = -115.73
    const crates = i === 1 || i === 3 ? 2 : 1
    for (let j = 0; j < crates; j++) {
      const y = -3.16 + j * 0.61
      k.box(x, y, z, 0.81, 0.61, 0.66, i % 2 ? '#d85e33' : '#e6a658')
      for (const v of [-0.29, 0.29]) {
        k.box(x + v, y, z, 0.05, 0.626, 0.69, '#984925')
        k.box(x, y, z + v, 0.85, 0.047, 0.13, '#b55332')
      }
    }
  }
  for (const x of [-54.6, -51, -50.2, -42]) visitor(k, x, -3.455, -116.51, Math.round(-x))
  for (const x of [-55, -41]) {
    k.cyl(x, -1.89, -117.12, 0.049, 0.064, 3.21, '#34566a')
    k.glow(x, -0.12, -117.12, 0.34, 0.39, 0.34, '#fff4b8')
    k.cyl(x, 0.16, -117.12, 0.081, 0.29, 0.18, '#e95849', 6)
  }
}
