import type { Kit } from './kit'
import { streetGuest } from './hotels.ts'

const white = '#fff5da',
  ink = '#203550',
  teal = '#008e97',
  mint = '#7de8cc',
  rose = '#fd4b71',
  yellow = '#ffbf37',
  copper = '#bd6742'

export function streetHours() {
  const hours = {
    coffee: true,
    commute: true,
    pool: true,
    party: false,
    people: true,
    terrace: true,
    sync(hour: number, rain: number, density: number) {
      hours.people = density > 0
      hours.terrace = hours.people && rain < 0.55 && (hour >= 6 || hour < 1.5)
      hours.coffee = hour >= 6 && hour < 18.5
      hours.commute = hours.people && ((hour >= 6 && hour < 10.5) || (hour >= 16.5 && hour < 20))
      hours.pool = hours.terrace && hour >= 8 && hour < 19.5
      hours.party = hours.terrace && (hour >= 19.5 || hour < 1.5)
      // Keep the instance replay cache valid when people change the hour while paused.
      return (
        +hours.coffee +
        2 * +hours.commute +
        4 * +hours.pool +
        8 * +hours.party +
        16 * +hours.people +
        32 * +hours.terrace
      )
    },
  }
  return hours
}
export type StreetHours = ReturnType<typeof streetHours>

// Motors, pedestrians and hand rails all stay on their own strips of pavement.
// Front faces of all timetables point into the relevant pedestrian route.
function transit(k: Kit, hours: StreetHours, x: number, z: number, ferry: boolean) {
  const d = ferry ? -1 : 1
  const panel = (u: number, h: number, v: number, w: number, height: number, depth: number, c: string) =>
    k.box(x + d * u, h, z + d * v, w, height, depth, c)
  const label = (
    u: number,
    h: number,
    v: number,
    w: number,
    height: number,
    text: string,
    fg: string,
    bg: string,
  ) => k.sign(x + d * u, h, z + d * v, w, height, text, fg, bg, ferry ? Math.PI : 0)
  panel(0, 0.181, 0, 3.78, 0.116, 1.41, '#e7c39e')
  for (const s of [-1, 1]) {
    panel(s * 1.69, 1.49, -0.47, 0.104, 2.63, 0.114, ink)
    panel(s * 1.69, 0.36, -0.47, 0.205, 0.346, 0.221, teal)
    k.rod(x + d * s * 1.69, 2, z - d * 0.47, x + d * s * 1.69, 2.65, z + d * 0.45, 0.052, ink)
  }
  // Folded enamel canopy, narrow white edge, ribbed teal soffit.
  panel(0, 2.796, 0.19, 3.94, 0.19, 1.86, teal)
  panel(0, 2.86, 0.19, 4.01, 0.069, 1.899, white)
  for (let i = -4; i <= 4; i++) panel(i * 0.408, 2.934, 0.19, 0.053, 0.077, 1.72, mint)
  panel(0, 2.598, 1.035, 3.88, 0.316, 0.114, ink)
  label(0, 2.606, 1.103, 3.75, 0.298, ferry ? 'ROSA  •  FERRY TERMINAL' : '07   PALM  •  MARINA', white, teal)
  k.glow(x, 2.665, z + d * 0.38, 2.8, 0.052, 0.119, '#fff3b8')
  // Seat and hand rests leave one accessible bay beside the printed route.
  for (let i = -1; i <= 1; i++) {
    panel(-0.483, 0.68, 0.076 + i * 0.151, 1.92, 0.072, 0.136, copper)
    panel(-0.483, 1.037 + i * 0.139, -0.265, 1.92, 0.115, 0.061, copper)
  }
  for (const u of [-1.285, 0.3]) {
    panel(u, 0.51, 0, 0.065, 0.58, 0.098, ink)
    panel(u, 0.867, 0.054, 0.075, 0.071, 0.526, ink)
    panel(u, 0.948, -0.189, 0.074, 0.58, 0.07, ink)
  }
  panel(1.091, 1.474, -0.424, 0.921, 1.811, 0.133, ink)
  panel(1.091, 1.474, -0.342, 0.822, 1.72, 0.05, white)
  label(1.091, 2.112, -0.302, 0.77, 0.228, ferry ? 'FERRY' : 'ROUTE 07', white, rose)
  panel(0.926, 1.364, -0.298, 0.049, 0.93, 0.026, teal)
  for (let i = 0; i < 5; i++) {
    panel(0.926, 0.917 + 0.209 * i, -0.264, 0.099, 0.09, 0.027, i === 3 ? rose : teal)
    panel(1.217, 0.919 + 0.209 * i, -0.273, 0.306, 0.028, 0.024, ink)
  }
  streetGuest(k, hours, x - d * 0.488, 0.247, z + d * 0.063, ferry ? Math.PI : 0)
  // A commuter's carry-on with an extended handle.
  k.motion(
    [x, 0.2, z],
    (_, p) => {
      if (!hours.commute) p.position.y = -20
    },
    () => {
      panel(-1.346, 0.595, 0.58, 0.47, 0.668, 0.346, yellow)
      for (const u of [-1.5, -1.193]) {
        panel(u, 0.287, 0.58, 0.084, 0.118, 0.246, ink)
        panel(u, 1.047, 0.45, 0.026, 0.354, 0.033, ink)
        panel(u, 0.608, 0.58, 0.03, 0.577, 0.354, copper)
      }
      panel(-1.347, 1.22, 0.45, 0.335, 0.05, 0.074, ink)
    },
  )
}

function cafe(k: Kit, hours: StreetHours) {
  // A Cuban-style coffee window fits between Rosa and Flora. The shutter
  // winds away behind the projecting canopy when the first shift starts.
  const x = -4.235,
    z = -8.643
  const box = (u: number, y: number, v: number, w: number, h: number, d: number, c: string) =>
    k.box(x + u, y, z + v, w, h, d, c)
  box(0, 1.44, -1.015, 2.013, 2.615, 0.25, ink)
  box(0, 0.623, -0.117, 1.975, 0.97, 0.576, teal)
  for (let j = -7; j <= 7; j++) box(j * 0.129, 0.666, 0.188, 0.064, 0.812, 0.043, mint)
  box(0, 1.154, 0, 2.075, 0.115, 0.698, white)
  for (const s of [-1, 1]) box(0.949 * s, 1.53, -0.51, 0.109, 2.781, 1.048, '#ef8d66')
  box(0, 2.695, -0.678, 2.084, 0.202, 1.088, teal)
  for (let j = -4; j <= 4; j++) {
    const c = j % 2 === 0 ? rose : white
    k.box(x + 0.231 * j, 2.76, z + 0.084, 0.231, 0.107, 1.247, c, 0, 0.22)
    box(0.231 * j, 2.542, 0.693, 0.231, 0.23, 0.072, c)
  }
  box(0, 3.066, -0.037, 2.049, 0.576, 0.147, ink)
  k.sign(x, 3.066, z + 0.051, 1.966, 0.476, 'CAFÉ SOL', white, rose, 0)
  // An enamel cup, lit on both sides for people approaching along the street.
  box(-0.913, 3.416, 0.434, 0.067, 0.062, 1.009, ink)
  k.cyl(x - 0.913, 3.529, z + 0.821, 0.495, 0.495, 0.099, teal, 16, 0, 0, Math.PI / 2)
  for (const side of [-1, 1]) {
    const u = -0.913 + side * 0.066
    box(u, 3.442, 0.817, 0.05, 0.232, 0.346, white)
    box(u, 3.281, 0.817, 0.05, 0.049, 0.488, yellow)
    box(u, 3.466, 1.022, 0.048, 0.104, 0.113, white)
    for (const q of [-1, 0, 1]) k.glow(x + u, 3.695, z + 0.817 + q * 0.104, 0.054, 0.118, 0.044, yellow)
  }
  streetGuest(k, hours, x + 0.088, 0.15, z - 0.482, 0, true)
  // A copper espresso machine with group heads and a stack of paper cups.
  box(-0.512, 1.431, -0.119, 0.678, 0.418, 0.392, copper)
  box(-0.512, 1.542, 0.071, 0.689, 0.15, 0.133, yellow)
  for (const dx of [-0.653, -0.395]) {
    box(dx, 1.422, 0.124, 0.079, 0.131, 0.082, ink)
    k.cyl(x + dx, 1.289, z + 0.133, 0.068, 0.053, 0.146, white, 8)
    k.cyl(x + dx, 1.764, z - 0.144, 0.086, 0.056, 0.248, white, 8)
  }
  for (let i = -2; i <= 2; i++) {
    box(i * 0.284, 1.82, -0.809, 0.251, 0.328, 0.133, i % 2 === 0 ? rose : yellow)
    box(i * 0.284, 1.824, -0.73, 0.172, 0.122, 0.032, white)
  }
  box(0, 1.63, -0.745, 1.77, 0.078, 0.319, copper)
  k.glow(x, 2.361, z - 0.291, 1.642, 0.06, 0.097, '#fff48a')
  box(0.481, 1.273, 0.048, 0.609, 0.088, 0.269, white)
  for (const a of [-1, 0, 1]) k.ball(x + 0.488 + a * 0.194, 1.368, z + 0.064, 0.107, 0.089, 0.115, '#eb8741')
  k.motion(
    [x, 2.532, z + 0.213],
    (_, p) => {
      if (hours.coffee) p.position.y = -20
    },
    () => {
      for (let n = 0; n < 12; n++)
        box(0, 1.056 + 0.12 * n, 0.392, 2.015, 0.112, 0.091, n % 2 ? '#367e89' : '#2d646b')
      box(0, 1.755, 0.462, 0.726, 0.103, 0.056, white)
    },
  )
}

function planter(k: Kit, x: number, z: number) {
  k.box(x, 0.407, z, 1.054, 0.514, 0.514, '#e77452')
  k.box(x, 0.654, z, 1.11, 0.109, 0.593, white)
  for (let n = -2; n <= 2; n++) {
    k.ball(x + n * 0.204, 0.824, z, 0.218, 0.253 + 0.11 * Math.cos(n * 2), 0.246, n % 2 ? '#188b6a' : '#437833')
    k.ball(x + n * 0.202, 0.898, z + 0.151, 0.084, 0.104, 0.079, n % 2 ? rose : yellow)
  }
}

function hydrant(k: Kit, x: number, z: number) {
  k.cyl(x, 0.48, z, 0.128, 0.128, 0.642, rose, 8)
  for (const h of [0.196, 0.694]) k.cyl(x, h, z, 0.17, 0.17, 0.077, ink, 8)
  k.ball(x, 0.834, z, 0.166, 0.162, 0.166, rose)
  k.rod(x - 0.208, 0.556, z, x + 0.208, 0.556, z, 0.093, rose)
  for (const s of [-1, 1]) k.rod(x + s * 0.18, 0.556, z, x + s * 0.25, 0.556, z, 0.101, yellow)
  k.cyl(x, 0.995, z, 0.055, 0.055, 0.066, ink, 6)
}

function marker(k: Kit, x: number, z: number, name: string, across: string) {
  k.cyl(x, 1.741, z, 0.043, 0.055, 3.221, ink, 8)
  k.cyl(x, 0.321, z, 0.102, 0.12, 0.39, ink, 8)
  for (const [index, text] of [name, across].entries()) {
    const y = 3.15 - index * 0.414
    const heading = index === 0 ? 1.23 : 2.801
    k.box(x, y, z, 2.04, 0.383, 0.106, white, heading)
    for (const s of [-1, 1])
      k.sign(
        x + s * 0.061 * Math.sin(heading),
        y,
        z + s * 0.061 * Math.cos(heading),
        1.984,
        0.323,
        text,
        white,
        teal,
        heading + (s < 0 ? Math.PI : 0),
      )
  }
  k.ball(x, 3.396, z, 0.106, 0.113, 0.106, yellow)
}

function lifeRing(k: Kit, x: number, y: number, z: number, side: number) {
  for (let i = 0; i < 16; i++) {
    const point = (n: number): [number, number, number] => [
      x + 0.357 * Math.cos((n * Math.PI) / 8),
      y + 0.357 * Math.sin((n * Math.PI) / 8),
      z,
    ]
    k.rod(...point(i), ...point(i + 1), 0.088, i % 4 < 3 ? '#fd5729' : white)
  }
  k.box(x, y, z + side * 0.104, 0.066, 0.765, 0.116, ink)
}

export function streetscape(k: Kit, hours: StreetHours) {
  transit(k, hours, -24.58, -8.871, false)
  transit(k, hours, 46.48, 111.597, true)
  cafe(k, hours)
  marker(k, 2.527, -5.312, 'PALM BLVD', 'ROSA WAY')
  marker(k, -25.571, 5.399, 'PALM BLVD', 'DECO QTR')
  marker(k, 87.482, -5.319, 'PALM BLVD', 'HARBOUR')
  for (const x of [-40.6, -17.39, -2.42, 8.094, 97.42]) hydrant(k, x, -5.37)
  for (const x of [-22.77, -8.14, 2.61, 87.51]) hydrant(k, x, 5.378)
  for (const x of [-13.14, 12.57, 22.44, 32.47, 42.57, 52.43, 62.48, 72.54]) planter(k, x, -5.35)
  for (const x of [-42.5, -17.5, -2.56]) planter(k, x, 5.35)
  for (const x of [32, 42, 52, 62, 72]) {
    for (const d of [-1, 1]) planter(k, x + 2.276 * d, 110.226)
    for (let n = -2; n <= 2; n++) k.box(x, 0.679, 110 + n * 0.144, 3.122, 0.029, 0.123, '#ce864b')
  }
  for (const x of [33, 45, 57, 69]) {
    lifeRing(k, x, 0.64, 106.95, 1)
    k.box(x, 0.682, 107.11, 1.38, 1.131, 0.111, teal)
  }
}
