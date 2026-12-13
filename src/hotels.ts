import type { Kit } from './kit'
import type { StreetHours } from './streetscape'

const cream = '#fff3cf',
  porcelain = '#fff9ec',
  blue = '#284266',
  cool = '#457ea2',
  turquoise = '#21c3c6',
  lemon = '#ffc235',
  coral = '#ff6370',
  rose = '#fa4796',
  jade = '#168274',
  gold = '#ed9660'
const hotels = [
  // Stucco, trim, rail, glass, shop awning, marquee, ground floor.
  ['#ff8ccc', '#ffd4e2', '#29c9c8', '#204564', lemon, 'ROSA', 'PASTICCERIA'],
  ['#ff99bd', '#93edce', '#ffe2e3', '#215077', rose, 'FLORA', 'GELATO'],
  ['#fff0e8', '#96dfdf', '#f7fbfd', '#386484', lemon, 'LIDO', 'CAFFÈ'],
  ['#ffba16', '#ffdb54', '#ffa52d', '#32577b', turquoise, 'ALBA', 'LIBRERIA'],
  ['#acdeff', '#365996', '#fff9e5', '#284165', '#ff725d', 'AZUR', 'JAZZ BAR'],
  ['#ff937d', '#ffe47b', '#ffbd98', '#375272', rose, 'SOL', 'FIORI'],
  ['#fd6945', '#ffcd58', '#fa6776', '#4a345f', lemon, 'PALMA', 'GALLERIA'],
  ['#71e3d0', '#ffddaf', '#34a9c3', '#176987', turquoise, 'RIVA', 'CINEMA'],
  ['#ad97dc', '#c8b5fb', '#87b8da', '#504476', '#ff6059', 'BELLA', 'OSTERIA'],
  ['#ff9886', '#619bdf', '#ffdfc6', '#264275', lemon, 'MARE', 'PIZZERIA'],
]

type Pt = [number, number, number]
const halfPi = Math.PI / 2

// A hotel's positive local Z points out through the lobby. Reuse the same
// frame on the three other façades, including rotated furniture on the roof.
class Frame {
  c: number
  s: number
  constructor(
    public k: Kit,
    public x: number,
    public z: number,
    public yaw: number,
    public hours?: StreetHours,
  ) {
    this.c = Math.cos(yaw)
    this.s = Math.sin(yaw)
  }
  p(u: number, h: number, v: number): Pt {
    return [this.x + this.c * u + this.s * v, h + 0.12, this.z + this.c * v - this.s * u]
  }
  side(i: number) {
    return new Frame(this.k, this.x, this.z, this.yaw + i * halfPi, this.hours)
  }
  box(u: number, h: number, v: number, w: number, t: number, d: number, col: string, tilt = 0, turn = 0) {
    this.k.box(...this.p(u, h, v), w, t, d, col, this.yaw + turn, tilt)
  }
  light(u: number, h: number, v: number, w: number, t: number, d: number, col: string) {
    this.k.glow(...this.p(u, h, v), w, t, d, col, this.yaw)
  }
  drum(u: number, h: number, v: number, r: number, t: number, col: string, b = r) {
    this.k.cyl(...this.p(u, h, v), r, b, t, col, 16, this.yaw)
  }
  rod(a: Pt, b: Pt, r: number, col: string) {
    this.k.rod(...this.p(...a), ...this.p(...b), r, col)
  }
  sign(u: number, h: number, v: number, w: number, t: number, text: string, fg: string, bg: string) {
    this.k.sign(...this.p(u, h, v), w, t, text, fg, bg, this.yaw)
  }
  plant(u: number, h: number, v: number, size = 1) {
    this.drum(u, h + 0.23 * size, v, 0.39 * size, 0.46 * size, this.k.rnd() < 0.5 ? gold : cream, 0.27 * size)
    for (let j = -1; j <= 1; j++)
      this.k.ball(
        ...this.p(u + j * 0.22 * size, h + (j ? 0.68 : 0.85) * size, v),
        size * 0.24,
        size * (j ? 0.31 : 0.46),
        size * 0.29,
        [jade, '#6bb958', '#43965e'][j + 1],
      )
  }
}
function rail(f: Frame, x: number, y: number, z: number, length: number, col = blue, h = 0.89) {
  const n = Math.ceil(length / 2.3)
  for (let i = 0; i <= n; i++) f.box(x + length * (i / n - 0.5), y + h / 2, z, 0.045, h, 0.045, col)
  for (const dh of [0.46, 1]) f.box(x, y + h * dh, z, length + 0.06, 0.055, 0.055, col)
}
const guestSchedule = {
  social: 'terrace',
  dance: 'party',
  commuter: 'commute',
  barista: 'coffee',
  dj: 'party',
  pool: 'pool',
} as const

function guest(
  f: Frame,
  x: number,
  y: number,
  z: number,
  color: string,
  seated = false,
  activity: keyof typeof guestSchedule = 'social',
) {
  const h = seated ? 0.45 : 0.812
  const phase = f.x * 0.63 + z + x * 1.4 + y
  const profile = Math.abs(Math.round(phase * 8.37)) % 4
  const skin = ['#da8862', '#b96841', '#804135', '#ffb77e'][profile]
  const hair = ['#523855', '#38243c', '#202137', '#874932'][profile]
  const face = (u: number, height: number, v: number, w: number, t: number, d: number, col: string) =>
    f.k.ball(...f.p(x + u, y + h + height, z + v), w, t, d, col)
  const dj = activity === 'dj'
  const dance = activity === 'dance' || dj
  const shift = guestSchedule[activity]
  const feet = f.p(x, y, z)
  f.k.motion(
    feet,
    (t, p) => {
      const hours = f.hours
      if (hours && (!hours.people || !hours[shift])) {
        p.position.y = -80
        return
      }
      if (dance) {
        const groove = Math.sin(5.1 * t + phase)
        p.rotation.z = 0.063 * groove
        p.position.y = 0.035 * (1 + groove)
      }
    },
    () => {
      for (const a of [-1, 1]) {
        const leg = x + a * 0.096
        const step = seated ? 0.318 : a * 0.072
        const knee: Pt = [leg, y + 0.416, z + (seated ? 0.346 : step)]
        const heel: Pt = [leg + a * 0.026, y + 0.098, z + step]
        f.rod([leg, y + h, z], knee, 0.092, blue)
        f.rod(knee, heel, 0.077, profile % 2 ? skin : cool)
        f.box(heel[0], y + 0.069, heel[2] + 0.046, 0.15, 0.104, 0.25, cream)
        f.box(heel[0], y + 0.033, heel[2] + 0.046, 0.155, 0.044, 0.263, blue)
      }
      f.k.motion(
        f.p(x, y + h, z),
        (t, p) => {
          p.rotation.y = 0.32 * Math.sin(phase + t * (dance ? 3.28 : 0.73))
          p.rotation.z = (dance ? 0.165 : 0.062) * Math.sin(phase + t * (dance ? 5.1 : 1.62))
          p.rotation.x = 0.045 * Math.cos(phase + t * 1.7)
        },
        () => {
          f.drum(x, y + h + 0.006, z, 0.177, 0.171, blue, 0.182)
          f.drum(x, y + h + 0.31, z, 0.204, 0.52, color, 0.157)
          f.drum(x, y + h + 0.089, z, 0.165, 0.038, cream)
          face(0, 0.509, 0, 0.254, 0.116, 0.185, color)
          f.drum(x, y + h + 0.616, z, 0.088, 0.13, skin)
          face(0, 0.756, 0, 0.17, 0.204, 0.171, skin)
          face(0, 0.853, -0.044, 0.189, 0.139, 0.175, hair)
          if (profile === 1) face(0, 0.804, -0.174, 0.111, 0.135, 0.124, hair)
          if (dj) {
            for (const a of [-1, 1]) {
              face(a * 0.177, 0.754, 0.011, 0.063, 0.107, 0.093, blue)
              face(a * 0.222, 0.764, 0.024, 0.037, 0.071, 0.063, turquoise)
            }
            f.drum(x, y + h + 0.964, z, 0.142, 0.043, blue)
          } else if (color === rose || color === lemon) {
            f.drum(x, y + h + 0.912, z, 0.233, 0.039, cream)
            f.drum(x, y + h + 0.973, z, 0.143, 0.107, cream, 0.161)
            f.drum(x, y + h + 0.949, z, 0.163, 0.039, color)
          }
          for (const a of [-1, 1]) {
            face(a * 0.066, 0.784, 0.148, 0.064, 0.046, 0.034, '#2a2940')
            const shoulder: Pt = [x + a * 0.19, y + h + 0.5, z]
            f.k.motion(
              f.p(...shoulder),
              (t, p) => {
                if (dj || activity === 'barista') {
                  const reach = (dj ? 1.047 : 0.753) + 0.25 * Math.cos(t * (dj ? 4.1 : 2.32) + a)
                  p.rotation.x = -reach * f.c
                  p.rotation.z = reach * f.s
                } else {
                  const gesture = Math.max(0, Math.sin(phase + t * 0.82 + a * 1.8)) ** 4
                  const angle = dance
                    ? 1.34 + 0.98 * Math.sin(phase + a + t * 5.1)
                    : gesture * (seated ? 0.42 : 1.27 + 0.26 * Math.cos(7 * t))
                  p.rotation.z = a * angle * f.c
                  p.rotation.x = -a * angle * f.s
                }
              },
              () => {
                const elbow: Pt = [x + a * 0.264, y + h + 0.274, z + 0.045]
                const hand: Pt = [x + a * 0.231, y + h + (seated ? 0.221 : 0.11), z + (seated ? 0.243 : 0.148)]
                f.rod(shoulder, elbow, 0.073, color)
                f.rod(elbow, hand, 0.062, skin)
                f.k.ball(...f.p(...hand), 0.068, 0.086, 0.071, skin)
              },
            )
          }
        },
      )
    },
  )
}

// Reuse the same articulated guests at the coffee window and in the two shelters.
export function streetGuest(
  k: Kit,
  hours: StreetHours,
  x: number,
  y: number,
  z: number,
  yaw: number,
  barista = false,
) {
  guest(
    new Frame(k, x, z, yaw, hours),
    0,
    y - 0.12,
    0,
    barista ? cream : rose,
    !barista,
    barista ? 'barista' : 'commuter',
  )
}
// The corner of the rooftop doubles as a dance floor after the pool closes.
function sunsetClub(f: Frame, y: number) {
  const barY = y + 0.124
  const deckX = 3.565,
    deckZ = 7.266
  for (let n = -8; n <= 8; n++)
    f.box(deckX + n * 0.33, barY + 0.011, deckZ, 0.307, 0.035, 1.72, n % 2 ? '#d4825a' : '#d9905d')
  for (const d of [-1, 1]) {
    f.box(deckX, barY + 0.038, deckZ + 0.826 * d, 5.67, 0.036, 0.066, cream)
    const post = deckX + d * 2.812
    f.rod([post, barY, deckZ - 0.836], [post, barY + 2.59, deckZ - 0.836], 0.04, blue)
    f.drum(post, barY + 0.133, deckZ - 0.836, 0.115, 0.286, lemon)
  }
  const wire = (i: number): Pt => [
    deckX + (i - 6) * 0.469,
    barY + 2.58 - 0.34 * Math.sin((i * Math.PI) / 12),
    deckZ - 0.836,
  ]
  for (let i = 1; i <= 12; i++) {
    f.rod(wire(i - 1), wire(i), 0.016, blue)
    if (i < 12) {
      const [x, h, z] = wire(i)
      f.box(x, h - 0.071, z, 0.054, 0.146, 0.054, blue)
      f.light(x, h - 0.183, z, 0.137, 0.134, 0.137, [lemon, porcelain, rose, turquoise][i % 4])
    }
  }
  const stageX = 3.45
  f.box(stageX, y + 0.681, 0.88, 2.552, 1.098, 0.727, blue)
  f.box(stageX, y + 1.234, 0.88, 2.695, 0.078, 0.867, cream)
  f.sign(stageX, y + 0.733, 1.253, 2.292, 0.651, 'ROSA  FM', cream, '#d52c76')
  for (const a of [-1, 1]) {
    const x = stageX + a * 0.763
    f.drum(x, y + 1.298, 0.857, 0.324, 0.072, blue)
    f.drum(x, y + 1.344, 0.857, 0.102, 0.048, rose)
    f.rod([x + 0.274, y + 1.372, 0.575], [x + 0.101, y + 1.372, 0.928], 0.017, gold)
    const speaker = stageX + a * 1.694
    f.box(speaker, y + 0.86, 1, 0.64, 1.421, 0.56, blue)
    for (const [h, r] of [
      [0.575, 0.24],
      [1.164, 0.153],
    ]) {
      f.k.cyl(...f.p(speaker, y + h, 1.294), r, r, 0.079, '#171939', 10, f.yaw, halfPi)
      f.k.cyl(...f.p(speaker, y + h, 1.342), r * 0.47, r * 0.47, 0.041, cool, 10, f.yaw, halfPi)
    }
  }
  // A small VU display follows the same pulse as the dancers.
  for (let i = -5; i <= 5; i++) {
    const u = stageX + 0.192 * i
    f.k.motion(
      f.p(u, y + 0.211, 1.255),
      (t, p) => {
        if (f.hours && !f.hours.party) p.position.y = -64
        else p.scale.y = 0.52 + 0.43 * Math.sin(5.1 * t + i * 1.37)
      },
      () => f.light(u, y + 0.296, 1.255, 0.141, 0.17, 0.028, i % 3 ? turquoise : rose),
    )
  }
  for (let n = -2; n <= 2; n++) {
    f.box(stageX + 0.123 * n, y + 1.293, 0.897, 0.065, 0.046, 0.387, blue)
    f.box(
      stageX + 0.123 * n,
      y + 1.337,
      0.897 + 0.083 * Math.sin(n * 3.8),
      0.076,
      0.046,
      0.06,
      n % 2 ? turquoise : rose,
    )
  }
  guest(f, stageX, barY, 0.268, lemon, false, 'dj')
  for (let i = 0; i < 4; i++)
    guest(
      f,
      1.681 + i * 1.27,
      barY + 0.049,
      deckZ + (i % 2 ? 0.254 : -0.245),
      [jade, rose, lemon, porcelain][i],
      false,
      'dance',
    )
  // Low coral stools and brass toe rail at the cocktail window.
  for (let i = 0; i < 5; i++) {
    const x = -6.1 + i * 2.05
    f.drum(x, y + 0.172, -1.18, 0.251, 0.101, blue)
    f.drum(x, y + 0.492, -1.18, 0.06, 0.68, gold)
    f.drum(x, y + 0.851, -1.18, 0.316, 0.137, coral)
    f.drum(x, y + 0.812, -1.18, 0.331, 0.042, cream)
  }
  f.rod([-6.61, y + 0.445, -1.503], [3.64, y + 0.445, -1.503], 0.044, lemon)
  for (let n = 0; n < 13; n++) {
    const x = -6.52 + n * 0.782
    f.box(x, y + 0.791, -1.659, 0.059, 1.142, 0.076, '#de8150')
    f.drum(x, y + 1.717, -2.321, 0.058, 0.307, [rose, jade, turquoise][n % 3])
    f.drum(x, y + 1.912, -2.321, 0.029, 0.097, lemon)
  }
  f.sign(-1.53, y + 2.69, -1.102, 5.455, 0.324, 'S U N S E T   C L U B', cream, blue)
  // Vertical brass seams and floor indicator on the lift.
  for (const a of [-1, 1]) {
    f.box(6.87 + a * 0.352, y + 1.462, -1.073, 0.657, 1.825, 0.043, cool)
    f.box(6.87 + a * 0.723, y + 1.461, -1.045, 0.042, 1.951, 0.084, lemon)
    f.light(6.87 + a * 0.905, y + 1.897, -1.111, 0.122, 0.528, 0.093, cream)
  }
  f.box(6.87, y + 1.168, -1.036, 0.045, 1.978, 0.061, blue)
}

function poolDeck(f: Frame, y: number, w: number, d: number) {
  const px = -0.18 * w,
    pz = 0.21 * d,
    pw = 0.52 * w,
    pd = 0.29 * d
  const left = px - pw / 2,
    right = px + pw / 2
  f.box(px, y + 0.16, pz, pw + 0.58, 0.32, pd + 0.58, '#62b5cc')
  f.box(px, y + 0.34, pz, pw, 0.06, pd, '#21cde0')
  for (const a of [-1, 1]) {
    f.box(px, y + 0.38, pz + (a * (pd + 0.29)) / 2, pw + 0.58, 0.13, 0.29, porcelain)
    f.box(px + (a * (pw + 0.29)) / 2, y + 0.38, pz, 0.29, 0.13, pd, porcelain)
    f.box(px, y + 0.38, pz + a * pd * 0.45, pw - 0.17, 0.02, 0.07, '#a3fff4')
  }
  for (let i = 0; i < 33; i++) {
    const u = left + 0.8 + f.k.rnd() * (pw - 1.6),
      v = pz + (f.k.rnd() - 0.5) * (pd - 0.9)
    f.k.motion(
      f.p(u, y + 0.388, v),
      (t, p) => {
        const wave = Math.sin(2.3 * t + u * 1.6 + v * 2.7)
        p.position.x = 0.22 * wave * f.c
        p.position.z = -0.22 * wave * f.s
        p.scale.x = 0.81 + 0.49 * Math.sin(3.1 * t + i)
      },
      () =>
        f.box(
          u,
          y + 0.388,
          v,
          0.15 + f.k.rnd() * 0.72,
          0.016,
          0.058,
          i % 3 ? '#a2fcfb' : '#24acd0',
          0,
          f.k.rnd() * 0.42 - 0.21,
        ),
    )
  }
  for (const x of [left + 1.25, left + 1.89]) {
    const v = pz + pd / 2
    f.rod([x, y + 0.38, v - 0.38], [x, y + 1.1, v - 0.38], 0.04, cream)
    f.rod([x, y + 1.1, v - 0.38], [x, y + 1.1, v + 0.44], 0.04, cream)
    f.rod([x, y + 0.19, v + 0.44], [x, y + 1.1, v + 0.44], 0.04, cream)
  }
  // Small inset tiles and under-lip lights around the waterline.
  for (const s of [-1, 1]) {
    f.light(px, y + 0.281, pz + s * (pd * 0.5 + 0.294), pw + 0.356, 0.042, 0.044, turquoise)
    for (let j = -13; j <= 13; j++)
      f.box(px + j * 0.323, y + 0.451, pz + s * (pd * 0.5 + 0.146), 0.196, 0.015, 0.133, j % 2 ? turquoise : cool)
    for (let j = -8; j <= 8; j++)
      f.box(px + s * (pw * 0.5 + 0.146), y + 0.451, pz + j * 0.321, 0.133, 0.015, 0.196, j % 2 ? cool : turquoise)
  }
  // Floating rings and a swimmer.
  for (const [x, z, col] of [
    [px + 0.9, pz - 0.8, lemon],
    [right - 1.42, pz + 0.67, coral],
  ] as const) {
    f.k.motion(
      f.p(x, y + 0.48, z),
      (t, p) => {
        const drift = 0.43 * Math.sin(t * 0.92 + x)
        p.position.set(drift * f.c, 0.024 * Math.sin(t * 2.73 + z), -drift * f.s)
        p.rotation.z = 0.079 * Math.cos(t * 1.81 + x)
      },
      () => {
        const edge = (i: number): Pt => [
          x + 0.385 * Math.sin((i * Math.PI) / 8),
          y + 0.461,
          z + 0.385 * Math.cos((i * Math.PI) / 8),
        ]
        for (let i = 0; i < 16; i++) f.rod(edge(i), edge(i + 1), 0.113, i % 4 === 0 ? porcelain : col)
      },
    )
  }
  // Paddle in the clear lane to the left of the floats, turning smoothly at either end.
  const sx = px - pw * 0.21,
    sz = pz + 0.33
  f.k.motion(
    f.p(sx, y + 0.41, sz),
    (t, p) => {
      if (f.hours && !f.hours.pool) {
        p.position.y = -68
        return
      }
      const a = t * 0.64
      const u = Math.sin(a) * pw * 0.163,
        v = -0.43 * Math.cos(a)
      p.position.set(f.c * u + f.s * v, 0.042 * Math.sin(3.84 * t), f.c * v - f.s * u)
      p.rotation.y = Math.atan2(pw * 0.163 * Math.cos(a), 0.43 * Math.sin(a))
    },
    () => {
      f.drum(sx, y + 0.524, sz, 0.118, 0.163, '#a65f4a')
      f.k.ball(...f.p(sx, y + 0.594, sz), 0.166, 0.194, 0.173, '#b6694c')
      f.drum(sx, y + 0.667, sz, 0.179, 0.072, blue)
      f.k.ball(...f.p(sx, y + 0.69, sz - 0.023), 0.174, 0.099, 0.171, lemon)
      for (const a of [-1, 1]) f.k.ball(...f.p(sx + a * 0.071, y + 0.612, sz + 0.159), 0.072, 0.053, 0.047, blue)
      for (const a of [-1, 1]) {
        const shoulder: Pt = [sx + 0.12 * a, y + 0.42, sz]
        f.k.motion(
          f.p(...shoulder),
          (t, p) => {
            p.rotation.y = a * 0.94 * Math.cos(t * 3.84)
          },
          () => f.rod(shoulder, [sx + 0.56 * a, y + 0.39, sz + 0.14], 0.078, '#cf835d'),
        )
      }
    },
  )

  for (let i = 0; i < 4; i++) {
    const x = right + 1.41 + i * 1.54,
      z = pz + (i % 2) * 0.27
    f.box(x, y + 0.27, z, 0.89, 0.15, 1.54, cream)
    f.box(x, y + 0.65, z - 0.95, 0.89, 0.13, 0.93, cream, 1.02)
    for (let j = -1; j <= 1; j++) {
      const col = i % 2 ? coral : turquoise
      f.box(x + j * 0.3, y + 0.353, z, 0.14, 0.02, 1.48, col)
      f.box(x + j * 0.3, y + 0.69, z - 0.875, 0.14, 0.022, 0.9, col, 1.02)
    }
    for (const a of [-1, 1]) f.box(x, y + 0.115, z + a * 0.57, 0.72, 0.23, 0.11, gold)
  }
  for (const [x, z, col] of [
    [right + 5.32, pz + 1.42, lemon],
    [left + 2.06, 0.25, rose],
    [px + 1.45, 0.25, rose],
  ] as const) {
    f.k.umbrella(...f.p(x, y, z), 1.63, col)
    f.drum(x, y + 0.62, z, 0.5, 0.1, porcelain)
    f.drum(x + 0.23, y + 0.81, z, 0.085, 0.27, coral)
  }
  for (const [x, z] of [
    [w / 2 - 1, d / 2 - 1],
    [-w / 2 + 0.8, d / 2 - 0.88],
    [right + 1, d / 2 - 0.9],
    [left + 4, 0.38],
    [w / 2 - 1, -0.83],
  ])
    f.plant(x, y, z)
  guest(f, right + 2.61, y + 0.114, pz + 1.39, rose, false, 'pool')
  guest(f, px + 2.43, y + 0.114, 0.55, blue)
  const stoolX = left + 2.94
  f.drum(stoolX, y + 0.33, 0.46, 0.084, 0.465, blue)
  f.drum(stoolX, y + 0.527, 0.46, 0.259, 0.105, coral)
  guest(f, stoolX, y + 0.141, 0.46, lemon, true)

  sunsetClub(f, y)
  // Rooftop bar and lift-house rising above the pink flank.
  f.box(0, y + 1.93, -0.32 * d, w - 0.14, 3.86, 0.35 * d, '#ff91bf')
  f.box(0, y + 3.94, -0.32 * d, w + 0.12, 0.18, 0.35 * d + 0.16, cream)
  f.box(-0.09 * w, y + 1.64, -0.143 * d, w * 0.63, 2.7, 0.26, blue)
  f.box(-0.09 * w, y + 0.7, -0.143 * d + 0.59, w * 0.64, 1.4, 0.86, '#fec99e')
  f.box(-0.09 * w, y + 1.45, -0.143 * d + 0.6, w * 0.66, 0.16, 1.05, cream)
  for (let j = 0; j < 9; j++)
    f.drum(-0.37 * w + j * 1.21, y + 1.72, -0.143 * d + 0.58, 0.095, 0.39, [lemon, rose, jade][j % 3])
  f.box(-0.09 * w, y + 3.01, -0.143 * d + 0.78, w * 0.68, 0.23, 1.62, turquoise, 0.14)
  f.box(-0.09 * w, y + 2.69, -0.143 * d + 1.56, w * 0.68, 0.4, 0.1, '#12a5af')
  f.box(0.404 * w, y + 3, -0.255 * d, w * 0.19, 6, 0.38 * d, '#ff8fba')
  f.box(0.404 * w, y + 6.08, -0.255 * d, w * 0.2, 0.16, 0.39 * d, cream)
  f.box(0.404 * w, y + 1.28, -0.064 * d, 1.6, 2.56, 0.13, blue)
  f.sign(0.404 * w, y + 3.11, -0.062 * d + 0.06, 1.77, 0.49, 'LIFT', cream, blue)
  f.box(-0.17 * w, y + 4.96, -0.29 * d, w * 0.53, 2.12, 0.21 * d, '#f9a0c4')
  f.box(-0.17 * w, y + 6.07, -0.29 * d, w * 0.53 + 0.28, 0.17, 0.21 * d + 0.24, cream)
  f.sign(-0.17 * w, y + 5, -0.184 * d + 0.08, w * 0.49, 1.63, 'R O S A', cream, '#cf4077')
  for (const a of [-1, 1]) {
    rail(f.side(a), -a * 0.19 * d, y + 0.67, w / 2 - 0.2, 0.59 * d, cream, 0.56)
    f.plant(a * 0.44 * w, y + 4.05, -0.455 * d, 0.87)
  }
  rail(f, 0, y + 0.67, d / 2 - 0.18, w - 0.38, cream, 0.56)
}

// A low trough with foliage spilling across the parapet and clusters of flowers.
function flowers(f: Frame, x: number, y: number, z: number, width: number, blossom: string) {
  f.box(x, y + 0.18, z, width, 0.36, 0.47, '#bb6b55')
  f.box(x, y + 0.34, z, width + 0.07, 0.1, 0.52, '#ffb18d')
  for (let i = 0; i < 6; i++) {
    const u = x + ((i - 2.5) * width) / 6
    const v = z + (i % 2 ? 0.11 : -0.03)
    const top = y + 0.48 + 0.14 * Math.sin(i * 5 + x)
    f.k.ball(...f.p(u, top, v), width * 0.175, 0.27, 0.32, [jade, '#519449', '#85b94d'][i % 3])
    if (i % 2) f.k.ball(...f.p(u, top + 0.16, v + 0.19), 0.145, 0.128, 0.11, blossom)
    if (i === 2 || i === 5) f.k.ball(...f.p(u, top - 0.17, v + 0.26), 0.18, 0.31, 0.16, jade)
  }
}

function extractor(f: Frame, x: number, y: number, z: number, w: number, full: boolean) {
  f.box(x, y + w * 0.34, z, w, w * 0.68, w, '#b8a9ab')
  f.box(x, y + w * 0.62, z, w * 1.06, w * 0.11, w * 1.06, '#ddd0bc')
  f.box(x, y + w * 0.33, z + w * 0.505, w * 0.8, w * 0.38, 0.05, blue)
  f.drum(x, y + w * 0.69, z, w * 0.41, 0.05, blue)
  if (full) {
    for (let i = 0; i < 4; i++) f.box(x, y + w * (0.18 + i * 0.1), z + w * 0.53, w * 0.81, 0.046, 0.09, '#8198aa')
    f.k.motion(
      f.p(x, y + w * 0.73, z),
      (t, p) => (p.rotation.y = t * (1.88 + 0.16 * Math.sin(x))),
      () => {
        for (let i = 0; i < 4; i++)
          f.box(x, y + w * 0.73, z, w * 0.78, 0.051, 0.08, '#8995ab', 0, (i * Math.PI) / 4)
      },
    )
    f.drum(x, y + w * 0.765, z, w * 0.11, 0.085, cream)
  }
}

function pergola(f: Frame, x: number, y: number, z: number, w: number, d: number) {
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) f.box(x + (a * w) / 2, y + 1.34, z + (b * d) / 2, 0.11, 2.68, 0.11, blue)
    f.box(x + (a * w) / 2, y + 2.74, z, 0.14, 0.18, d + 0.36, gold)
    f.box(x, y + 2.63, z + (a * d) / 2, w + 0.22, 0.18, 0.11, blue)
  }
  for (let i = 0; i < 10; i++) {
    const v = z + ((i - 4.5) * d) / 9
    f.box(x, y + 2.88, v, w + 0.51, 0.09, 0.17, i % 2 ? '#fb9986' : '#ffc17a')
  }
  flowers(f, x, y, z - d / 2, w, rose)
  f.box(x, y + 0.47, z - 0.68, w * 0.72, 0.22, 0.76, '#f8d8b5')
  f.box(x, y + 0.82, z - 0.99, w * 0.72, 0.55, 0.15, '#f6ac83')
  for (const a of [-1, 1]) f.box(x + a * w * 0.27, y + 0.2, z - 0.68, 0.21, 0.44, 0.61, blue)
  guest(f, x - 0.75, y + 0.1, z - 0.59, turquoise, true)
  guest(f, x + 0.38, y + 0.1, z - 0.59, rose, true)
  f.box(x, y + 0.27, z + 0.37, 1.82, 0.47, 0.68, cream)
  for (const a of [-1, 1]) f.drum(x + a * 0.58, y + 0.63, z + 0.37, 0.09, 0.24, a < 0 ? lemon : rose)
}

function roofDetails(f: Frame, w: number, d: number, y: number, s: number, hero: boolean) {
  const accent = hotels[s][1]
  const paving = [
    '#ecc9af',
    '#99c5ba',
    '#cbc0c0',
    '#ead1ad',
    '#97aed6',
    '#d68d78',
    '#efc792',
    '#f2cf82',
    '#a496d2',
    '#d7c2a8',
  ][s]
  f.box(0, y + 0.093, 0, w - 0.48, 0.055, d - 0.48, paving)
  const pitch = hero ? 1.46 : 2.7
  for (let j = -w / 2 + pitch; j < w / 2 - 0.4; j += pitch)
    f.box(j, y + 0.122, 0, 0.029, 0.015, d - 0.48, '#b3989a')
  for (let j = -d / 2 + pitch; j < d / 2 - 0.4; j += pitch)
    f.box(0, y + 0.126, j, w - 0.48, 0.012, 0.031, '#ab9399')
  for (const a of [-1, 1]) {
    f.box(a * (w * 0.5 - 0.58), y + 0.13, 0, 0.26, 0.034, d - 0.94, cream)
    f.box(0, y + 0.135, a * (d * 0.5 - 0.58), w - 1.46, 0.034, 0.26, cream)
  }
  if (!hero) {
    // A different use on each terrace, even in the second row.
    if (isRoofClub(f, w, s)) return westTerraces(f, w, d, y, s)
    if (s % 3 === 1) flowers(f, -w * 0.24, y + 0.11, d * 0.38, 2.58, rose)
    if (s % 3 === 2) pergola(f, 0, y + 0.11, d * 0.167, w * 0.44, d * 0.26)
    if (s === 6) for (const a of [-1, 1]) extractor(f, a * w * 0.21, y + 0.14, d * 0.16, 1.56, false)
    return
  }
  if (s === 0) {
    // Service roof over the bar, with skylights, a fan bank and hot-water pipes.
    const top = y + 6.16
    f.box(-2.89, top, -5.51, 9.1, 0.09, 3.85, '#c18b9b')
    for (let i = 0; i < 3; i++) {
      f.box(-6.59 + i * 1.44, top + 0.17, -5.52, 1.38, 0.29, 2.62, blue)
      f.box(-6.59 + i * 1.44, top + 0.32, -5.52, 1.33, 0.048, 2.42, '#61add0')
      for (const a of [-1, 1]) f.box(-6.59 + i * 1.44, top + 0.36, -5.52 + a * 0.42, 1.4, 0.062, 0.05, cream)
    }
    for (const x of [-2.13, -0.26]) extractor(f, x, top, -5.77, 1.73, true)
    for (const a of [0, 0.24]) {
      f.box(-0.59, top + 0.21, -4.35 + a, 3.85, 0.13, 0.13, '#8b7484')
      f.box(1.28, top + 0.21, -5.61 + a, 0.14, 0.13, 2.64, '#8b7484')
    }
    f.box(6.87, top, -4.84, 3.12, 0.06, 7.09, '#ebc3ae')
    extractor(f, 6.87, top, -6.4, 1.8, true)
    for (const a of [-1, 1]) {
      f.drum(6.87 + a * 0.68, top + 0.49, -4.43, 0.24, 0.98, '#bb8e86')
      f.drum(6.87 + a * 0.68, top + 1, -4.43, 0.39, 0.15, cream)
      f.box(6.87 + a * 1.45, top + 0.18, -4.84, 0.17, 0.33, 7.11, cream)
      f.box(6.87, top + 0.18, -4.84 + a * 3.46, 3.03, 0.33, 0.18, cream)
    }
    for (let i = 0; i < 4; i++) flowers(f, -6.53 + i * 4.37, y + 0.13, d * 0.43, 2.41, i % 2 ? rose : lemon)
    for (let i = 0; i < 3; i++) guest(f, -5.26 + i * 2.36, y + 0.12, d * 0.39, [rose, porcelain, turquoise][i])
    for (let i = 0; i < 8; i++) {
      f.box(-6.98 + i * 1.55, y + 3.162, -1.93, 0.083, 0.073, 1.63, cream, 0.14)
      f.light(-6.98 + i * 1.55, y + 2.38, -1.28, 0.12, 0.25, 0.12, lemon)
    }
    for (const a of [-1, 1]) f.box(6.87 + a * 0.42, y + 1.46, -1.12, 0.69, 1.86, 0.06, '#56778c')
    f.box(6.87, y + 2.61, -0.94, 2.08, 0.165, 0.85, cream)
    return
  }
  // A small putting green, a timber roof garden, a skylight or plant room.
  if (s === 3) {
    for (let i = 0; i < 4; i++)
      f.box(
        -w * 0.18 + i * w * 0.116,
        y + 0.143,
        d * 0.18,
        w * 0.116,
        0.06,
        d * 0.32,
        i % 2 ? '#81b666' : '#6aa266',
      )
    for (const a of [-1, 1]) f.box(0, y + 0.2, d * (0.18 + a * 0.16), w * 0.51, 0.2, 0.16, cream)
    f.drum(1.74, y + 0.2, 2, 0.16, 0.035, blue)
    f.rod([1.74, y + 0.18, 2], [1.74, y + 2.19, 2], 0.041, porcelain)
    f.k.tri(f.p(1.74, y + 2.19, 2), f.p(1.74, y + 1.64, 2), f.p(2.68, y + 2.02, 2), rose)
    guest(f, -1.82, y + 0.18, 3.16, porcelain)
    f.rod([-1.56, y + 1.12, 3.16], [-1.06, y + 0.2, 2.8], 0.04, blue)
    f.drum(-0.94, y + 0.25, 2.82, 0.08, 0.12, cream)
  } else if (s === 1 || s === 6) {
    pergola(f, -w * 0.19, y + 0.12, d * 0.12, w * 0.42, d * 0.263)
  } else if (s === 4 || s === 5) {
    for (let i = 0; i < 3; i++) extractor(f, -w * 0.28 + i * 1.91, y + 0.12, d * 0.112, 1.77, true)
    for (let i = 0; i < 3; i++) {
      f.box(-0.47, y + 0.47, d * 0.222 + i * 0.225, w * 0.55, 0.18, 0.15, i === 1 ? cool : '#907578')
      f.box(w * 0.241, y + 0.47, d * 0.136 + i * 0.225, 0.15, 0.18, d * 0.18, i === 1 ? cool : '#907578')
    }
    for (const a of [-1, 1]) f.box(a * w * 0.2, y + 0.28, d * 0.236, 0.18, 0.38, 0.87, blue)
  }
  for (const a of [-1, 1]) flowers(f, a * w * 0.29, y + 0.12, d * 0.397, 2.18, a < 0 ? rose : lemon)
  if (s === 1 || s === 7 || s === 9) {
    const x = w * 0.339,
      z = d * 0.32
    f.drum(x, y + 0.55, z, 0.67, 1, accent, 0.49)
    f.k.palm(...f.p(x, y + 1, z), 3.82)
  }
}
function roof(f: Frame, w: number, d: number, y: number, s: number, hero: boolean) {
  const [wall, trim, , , awning, name] = hotels[s]
  for (let i = 0; i < 4; i++) {
    const a = f.side(i),
      length = i % 2 ? d : w,
      z = (i % 2 ? w : d) / 2 - 0.16
    a.box(0, y + 0.34, z, length - 0.25, 0.68, 0.29, wall)
    a.box(0, y + 0.71, z, length - 0.21, 0.08, 0.35, cream)
    if ((hero || s % 3 === 2) && i !== 2) rail(a, 0, y + 0.74, z, length - 0.4, blue, 0.36)
  }
  roofDetails(f, w, d, y, s, hero)
  if (s === 0) {
    poolDeck(f, y, w, d)
    return
  }
  const liftX = (s % 2 ? 1 : -1) * w * 0.235,
    liftZ = -d * 0.24
  const liftW = w * (s === 9 ? 0.49 : s === 5 ? 0.21 : s === 1 ? 0.41 : 0.32),
    liftH = s === 9 ? 4.4 : s === 5 || s === 6 || s === 2 || (s === 8 && hero) ? 1.21 : 2.94
  f.box(liftX, y + liftH / 2, liftZ, liftW, liftH, d * 0.33, wall)
  f.box(liftX, y + liftH + 0.08, liftZ, liftW + 0.21, 0.16, d * 0.33 + 0.22, cream)
  if (liftH > 2) {
    if (hero) {
      for (const a of [-1, 1]) {
        const side = f.side(a),
          offset = liftW * 0.5 + a * liftX
        side.box(-a * liftZ, y + 1.69, offset, d * 0.232, 0.96, 0.095, blue)
        for (let i = -1; i <= 1; i++)
          side.box(-a * liftZ + i * d * 0.061, y + 1.69, offset + 0.078, 0.078, 0.99, 0.11, cream)
        side.box(-a * liftZ, y + 1.16, offset + 0.086, d * 0.244, 0.13, 0.33, cream)
      }
      if (s !== 8 && s !== 9) extractor(f, liftX + 0.14, y + liftH + 0.16, liftZ - 0.8, 1.38, true)
    }
    f.box(liftX, y + 1.15, -0.074 * d, 1.42, 2.3, 0.08, blue)
    f.box(liftX, y + 2.52, -0.074 * d + 0.36, 1.84, 0.13, 0.84, trim)
  } else {
    const n = Math.floor(liftW / 0.98)
    for (let j = 0; j < n; j++) {
      const x = liftX + ((j - (n - 1) * 0.5) * liftW) / n
      f.box(x, y + liftH + 0.185, liftZ, liftW / n - 0.1, 0.08, d * 0.27, cool)
      for (let i = 0; i < 4; i++)
        f.box(x, y + liftH + 0.24, liftZ + (i - 1.5) * d * 0.067, liftW / n - 0.06, 0.055, 0.072, cream)
    }
  }
  if (s === 9 || (s === 8 && !hero)) {
    f.box(liftX, y + liftH + 1, liftZ, liftW * 0.72, 2, d * 0.22, trim)
    f.box(liftX, y + liftH + 2, liftZ, liftW * 0.76, 0.21, d * 0.24, cream)
  }
  if (s === 5 && f.z > 25) {
    const tx = -liftX,
      tz = -d * 0.26
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        f.rod([tx + i * 1.45, y, tz + j * 1.45], [tx + i, y + 3.4, tz + j], 0.115, blue)
        f.rod([tx + i * 1.45, y, tz + j * 1.45], [tx - i, y + 3.4, tz + j], 0.052, blue)
        f.rod([tx + i * 1.45, y, tz + j * 1.45], [tx + i, y + 3.4, tz - j], 0.052, blue)
      }
    f.box(tx, y + 3.35, tz, 3.54, 0.24, 3.54, blue)
    f.drum(tx, y + 5.17, tz, 1.61, 3.4, '#d69871')
    for (let j = 0; j < 4; j++) f.drum(tx, y + 3.74 + j * 0.91, tz, 1.65, 0.075, blue)
    f.drum(tx, y + 7.32, tz, 0.13, 0.94, '#ffc990', 1.87)
  } else {
    for (let i = 0; i < (hero ? 3 : 1); i++) {
      const x = -liftX + (hero ? i - 1 : 0) * 1.69,
        z = liftZ
      f.box(x, y + 0.57, z, 1.56, 1.14, 1.7, '#abb2c1')
      f.box(x, y + 0.62, z + 0.86, 1.24, 0.61, 0.04, cool)
      f.drum(x, y + 1.16, z, 0.64, 0.06, blue)
      if (hero)
        f.k.motion(
          f.p(x, y + 1.21, z),
          (t, p) => (p.rotation.y = t * (2.08 + 0.31 * Math.sin(x))),
          () => {
            for (let j = 0; j < 3; j++) f.box(x, y + 1.21, z, 1.13, 0.06, 0.13, '#bec0c0', 0, (j * Math.PI) / 3)
          },
        )
    }
    if (s !== 5 && s !== 2 && s !== 6 && s !== 8) {
      f.rod([liftX, y + liftH, liftZ], [liftX, y + liftH + 3.45, liftZ], 0.046, blue)
      for (let j = 0; j < 3; j++) f.box(liftX, y + liftH + 2.56 + j * 0.35, liftZ, 2 - j * 0.45, 0.054, 0.08, blue)
    }
  }
  if (s === 1 || s === 3 || s === 7 || s === 9 || hero) {
    const count = hero
      ? s === 3 || s === 4 || s === 5
        ? 0
        : s === 1 || s === 6 || s === 8
          ? 1
          : s === 2
            ? 2
            : 3
      : 1
    for (let i = 0; i < count; i++) {
      const x = count === 1 && hero ? w * 0.255 : (i - (count - 1) / 2) * w * (s === 2 ? 0.453 : 0.302),
        z = d * (i % 2 ? 0.25 : 0.146)
      f.drum(x, y + 0.78, z, 0.78, 0.12, cream)
      f.drum(x, y + 0.39, z, 0.092, 0.78, blue)
      for (const a of [-1, 1]) {
        f.box(x + a * 1.07, y + 0.28, z, 0.49, 0.56, 0.54, trim)
        f.box(x + a * 1.29, y + 0.78, z, 0.12, 0.54, 0.54, trim)
      }
      if ((i % 2 === 0 || s === 1) && (s !== 7 || i !== 2))
        f.k.umbrella(...f.p(x, y, z), Math.min(w * 0.14, 1.68), i === 2 ? lemon : awning)
      if (hero) {
        guest(f, x + 1.04, y + 0.12, z, coral, true)
        f.drum(x + 0.41, y + 0.98, z - 0.17, 0.114, 0.25, rose)
      }
    }
    if (hero) guest(f, -w * 0.29, y + 0.12, 0.31 * d, lemon)
  }
  if (hero || s === 1 || s === 6) {
    for (const a of [-1, 1]) f.plant(a * (w * 0.5 - 1), y, d * 0.5 - 1, 1.35)
    for (let i = 0; i < (hero ? 6 : 2); i++)
      f.plant(w * (f.k.rnd() - 0.5) * 0.7, y, d * 0.43, 0.59 + f.k.rnd() * 0.35)
  }
  if (s === 2 || s === 5 || (s === 8 && !hero) || s === 9) {
    const sx = -0.12 * w,
      sz = d * 0.44
    for (const a of [-1, 1]) {
      f.box(sx + a * w * 0.2, y + 1.46, sz, 0.107, 2.92, 0.14, blue)
      f.rod([sx + a * w * 0.2, y + 2.65, sz], [sx + a * w * 0.2, y, sz - 1.26], 0.061, blue)
    }
    f.box(sx, y + 2, sz, w * 0.53, 1.69, 0.22, trim)
    f.sign(sx, y + 2, sz + 0.13, w * 0.5, 1.51, name, porcelain, s === 8 ? rose : blue)
  }
}

function storefront(f: Frame, w: number, d: number, s: number, hero: boolean) {
  const [wall, trim, , glass, awning, name, shop] = hotels[s],
    z = d / 2
  const shops = w > 13 ? 3 : 2
  const bay = (w - 1) / shops
  for (let i = 0; i < shops; i++) {
    const x = (i - (shops - 1) / 2) * bay
    f.box(x, 1.4, z, bay - 0.24, 2.79, 0.17, glass)
    for (const a of [-1, 1]) {
      f.box(x + a * (bay / 2 - 0.1), 1.54, z + 0.11, 0.24, 3.08, 0.47, trim)
      f.light(x + a * bay * 0.328, 1.41, z + 0.1, bay * 0.24, 1.8, 0.08, i % 2 ? '#85bacd' : '#ffd69c')
      if (hero) {
        f.box(x + a * bay * 0.173, 1.18, z + 0.14, 0.09, 2.36, 0.09, cream)
        f.box(x + a * 0.14, 1.23, z + 0.18, 0.064, 0.46, 0.1, lemon)
      }
    }
    const stripes = hero ? 9 + 2 * ((i + s) % 3) : 7
    for (let j = 0; j < stripes; j++) {
      const dx = x + ((j + 0.5) / stripes - 0.5) * (bay - 0.15)
      const col =
        j % 2
          ? cream
          : i === 1 && s === 1
            ? lemon
            : i === 0 && s === 9
              ? coral
              : i === 2 && s === 4
                ? turquoise
                : awning
      f.box(dx, 2.64, z + 0.88, (bay - 0.15) / stripes, 0.11, 1.85, col, 0.275)
      if (hero) f.box(dx, 2.29, z + 1.75, (bay - 0.15) / stripes, 0.25, 0.1, col)
    }
    if (s !== 0)
      f.sign(
        x,
        3.098,
        z + 0.45,
        bay - 0.37,
        0.61,
        i === 0 ? 'HOTEL ' + name : i === 1 ? shop : 'BAR ' + name,
        cream,
        i === 1 ? rose : blue,
      )
    if (hero) {
      f.plant(x - bay * 0.5 + 0.19, 0.03, z + 0.56, 0.95)
      for (const a of [-1, 1]) {
        f.box(x + a * bay * 0.326, 0.67, z + 0.214, bay * 0.247, 0.16, 0.3, trim)
        f.box(x + a * bay * 0.326, 1.58, z + 0.207, bay * 0.247, 0.08, 0.29, cream)
        for (let j = -1; j <= 1; j++)
          f.box(
            x + a * bay * 0.326 + j * 0.246,
            0.87,
            z + 0.194,
            0.18,
            0.32 + 0.1 * j,
            0.156,
            [turquoise, coral, lemon][j + 1],
          )
      }
      if (i === 0 || s === 1) {
        f.box(x + bay * 0.385, 0.55, z + 1.24, 0.72, 1.09, 0.096, gold, 0.21)
        f.box(x + bay * 0.385, 0.55, z + 1.38, 0.72, 1.09, 0.096, gold, -0.21)
        f.sign(x + bay * 0.385, 0.68, z + 1.557, 0.64, 0.52, 'MENU', cream, blue)
      }
    }
  }
  if (s === 8 || s === 3) {
    for (let i = 0; i < shops; i++) {
      const x = (i - (shops - 1) / 2) * bay,
        r = bay * 0.48
      for (let j = 0; j < 10; j++) {
        const a = (j * Math.PI) / 10,
          b = ((j + 1) * Math.PI) / 10
        f.rod(
          [x + Math.cos(a) * r, 1.66 + Math.sin(a) * 1.27, z + 1.98],
          [x + Math.cos(b) * r, 1.66 + Math.sin(b) * 1.27, z + 1.98],
          0.139,
          cream,
        )
      }
      for (const a of [-1, 1]) f.box(x + a * r, 0.83, z + 1.98, 0.28, 1.66, 0.28, cream)
    }
  }
  f.box(0, 3.08, z + 0.13, w, 0.69, 0.57, wall)
}

function balcony(f: Frame, w: number, z: number, y: number, s: number, hero: boolean) {
  const [wall, trim, edge] = hotels[s],
    depth = s === 0 ? 1.39 : 1.05
  f.box(0, y, z + depth * 0.5, w + 0.39, 0.23, depth + 0.29, cream)
  f.box(0, y + 0.35, z + depth, w + 0.16, 0.61, 0.15, edge)
  f.box(0, y + 0.13, z + depth + 0.03, w + 0.25, 0.14, 0.17, s === 0 ? '#0d93af' : trim)
  f.box(0, y + 0.96, z + depth, w + 0.15, 0.078, 0.079, hero ? cream : edge)
  const divisions = Math.round(w / 3)
  for (let j = 0; j <= (hero ? divisions : 2); j++) {
    const x = w * (j / (hero ? divisions : 2) - 0.5)
    f.box(x, y + 0.82, z + depth, 0.069, 0.39, 0.089, cream)
    if (hero && j < divisions) {
      for (const m of [1, 2, 3])
        f.box(x + (m * w) / (4 * divisions), y + 0.812, z + depth, 0.036, 0.31, 0.044, cream)
    }
    if (hero && j < divisions && f.k.rnd() > 0.56) {
      if (s === 6 || f.k.rnd() > 0.48) f.plant(x + 1.13, y + 0.2, z + depth * 0.6, 0.91)
      else {
        f.box(x + 1.28, y + 0.75, z + depth + 0.107, 0.78, 0.65, 0.076, wall)
        f.box(x + 1.28, y + 0.53, z + depth + 0.153, 0.78, 0.079, 0.03, cream)
      }
    }
  }
  for (const a of [-1, 1]) f.box(a * w * 0.5, y + 0.48, z + depth * 0.48, 0.17, 1, depth, wall)
  if (hero) {
    const floor = Math.round(y / 3.1)
    for (const a of [-1, 1]) {
      const x = a * w * (0.15 + 0.08 * ((floor + (a === 1 ? 1 : 0)) % 3))
      if ((floor + a) % 3 === 0) flowers(f, x, y + 0.63, z + depth - 0.085, 1.63, rose)
      else {
        f.box(x, y + 0.48, z + 0.58, 0.72, 0.14, 0.61, cream)
        f.box(x, y + 0.85, z + 0.33, 0.72, 0.68, 0.1, floor % 2 ? gold : rose, 0.18)
        for (const sign of [-1, 1]) f.box(x + sign * 0.29, y + 0.31, z + 0.58, 0.067, 0.38, 0.54, cream)
        f.drum(x + 0.72, y + 0.7, z + 0.65, 0.31, 0.078, cream)
        f.drum(x + 0.72, y + 0.39, z + 0.65, 0.04, 0.57, blue)
        f.drum(x + 0.72, y + 0.87, z + 0.65, 0.09, 0.27, floor % 2 ? rose : lemon)
      }
    }
    if (f.k.rnd() > 0.55)
      guest(
        f,
        (f.k.rnd() - 0.5) * w * 0.36,
        y + 0.15,
        z + depth * 0.65,
        [lemon, porcelain, coral, turquoise][floor % 4],
      )
    if (s === 0) {
      f.box(0, y - 0.18, z + 0.77, w + 0.19, 0.147, 1.56, '#a8538a')
      for (const a of [-1, 1]) f.box(a * w * 0.166, y + 1.54, z + 0.92, 0.11, 3.1, 1.06, '#ef91be')
      for (let i = 0; i < 5; i++) f.light((i - 2) * w * 0.186, y + 2.78, z + 0.74, 0.29, 0.089, 0.25, '#ffda7c')
    }
  }
}

function serviceWall(f: Frame, w: number, z: number, h: number, s: number) {
  const main = s === 0 ? -0.28 * w : 0.31 * w
  const cable = s === 0 ? '#a94780' : '#6c586e'
  for (const dx of [0, 0.14]) {
    f.box(main + dx, h * 0.5, z + 0.174, 0.057, h, 0.077, cable)
    for (const i of [1, 2, 3]) {
      const y = i * 3.1 + 0.92 + dx
      const x = main + (s === 0 ? 2.58 : -2.38)
      f.rod([main + dx, y, z + 0.22], [x, y - 0.41, z + 0.22], 0.028, blue)
      f.rod([x, y - 0.41, z + 0.22], [2 * x - main, y + 0.14, z + 0.22], 0.028, blue)
    }
  }
  for (let i = 2; i < h / 3.1; i += 3) {
    const y = i * 3.1 + 0.48
    f.box(main + 0.08, y, z + 0.23, 0.55, 0.57, 0.32, '#c69196')
    f.box(main + 0.08, y + 0.08, z + 0.406, 0.36, 0.13, 0.05, blue)
  }
  if (s === 0 || s === 6 || s === 9) {
    const x = -w * 0.11,
      y = 3.1 * Math.min(4, Math.floor(h / 3.1) - 1) + 1.24
    f.box(x, y, z + 0.413, 3.1, 0.16, 0.81, cream)
    for (const a of [-1, 1]) {
      f.box(x + a * 1.28, y - 0.27, z + 0.31, 0.11, 0.58, 0.65, cable)
      f.box(x + a * 1.45, y + 0.72, z + 0.76, 0.051, 1.36, 0.052, blue)
    }
    f.rod([x - 1.42, y + 1.27, z + 0.76], [x + 1.42, y + 1.27, z + 0.76], 0.034, blue)
    for (let i = 0; i < 4; i++) {
      const u = x - 1.03 + i * 0.66
      const t = 0.64 + (i % 3) * 0.164
      f.box(u, y + 1.31 - t * 0.5, z + 0.783, 0.52, t, 0.065, [turquoise, cream, rose, lemon][i])
      f.box(u, y + 1.42 - t, z + 0.831, 0.52, 0.065, 0.052, cream)
    }
  }
}
// The switchback is contained within two reserved bays. Each landing has
// a door back into the building and a pair of under-slung iron brackets.
function escapeStair(f: Frame, x: number, z: number, bay: number, levels: number) {
  const run = bay * 1.1
  const ink = '#3d3855'
  for (let i = 1; i < levels; i++) {
    const y = i * 3.1 + 0.14,
      dir = i % 2 ? 1 : -1
    const start = x - (dir * run) / 2,
      end = x + (dir * run) / 2
    const door = start - dir * 0.55
    f.box(door, y + 1.08, z, 1, 2.16, 0.12, blue)
    f.box(door, y + 1.44, z + 0.07, 0.71, 0.95, 0.07, i % 3 ? cool : '#ffcb99')
    f.box(door, y - 0.09, z + 0.61, 1.21, 0.18, 1.28, ink)
    rail(f, door, y, z + 1.2, 1.14, ink)
    for (const a of [-1, 1]) {
      const u = door + a * 0.54
      f.rod([u, y - 0.86, z], [u, y - 0.12, z + 1.17], 0.058, ink)
    }
    f.box(door - dir * 0.57, y + 0.88, z + 0.62, 0.066, 0.072, 1.19, ink)
    if (i === levels - 1) break
    if (i % 3 === 1) {
      const labels = i === 1 ? ['SODA', 'LIME', '25¢'] : ['CLUB', 'JAZZ', 'LIVE']
      for (const [j, label] of labels.entries()) {
        const width = (run - 0.4) * (1 - 0.16 * j)
        const v = y + 2.49 - j * 0.73
        f.box(x, v, z + 0.075, width, 0.69, 0.16, cream)
        f.sign(x, v, z + 0.17, width - 0.071, 0.61, label, cream, [rose, blue, jade][j])
      }
    }
    for (let j = 0; j < 15; j++) {
      const t = (j + 0.5) / 15,
        u = start + dir * run * t
      f.box(u, y + 3.1 * t, z + 0.75, run / 15 + 0.024, 0.086, 0.91, '#90666a')
      if (j % 3 === 1) f.box(u, y + 3.1 * t + 0.44, z + 1.2, 0.045, 0.91, 0.045, ink)
    }
    for (const h of [-0.04, 0.42, 0.89])
      f.rod([start, y + h, z + 1.2], [end, y + h + 3.1, z + 1.2], h < 0 ? 0.089 : 0.042, ink)
    f.rod([start, y - 0.04, z + 0.32], [end, y + 3.06, z + 0.32], 0.089, ink)
  }
}

// Neighbouring tenants have added their own cloth shades, signs and planters.
function shopShade(f: Frame, x: number, y: number, z: number, w: number, index: number) {
  const [label, dye, paint] = [
    ['FOTO', '#fa5550', '#902e59'],
    ['VINILI', '#32cca8', '#214a63'],
    ['DISCO', '#ff66ac', '#55225b'],
    ['LIMONE', lemon, '#107c76'],
    ['CAFFÈ', '#52aff1', '#214d93'],
    ['FIORI', rose, '#952948'],
    ['MODA', '#ac7edf', '#413971'],
    ['VINO', coral, '#922f44'],
  ][index % 8]
  for (let j = -3; j <= 3; j++) {
    const u = x + (j * w) / 7,
      col = j % 2 ? dye : cream
    f.box(u, y + 2.2, z + 0.57, w / 7, 0.085, 1.25, col, 0.31)
    f.box(u, y + 1.93, z + 1.15, w / 7, 0.19, 0.071, col)
  }
  f.box(x, y + 2.69, z + 0.18, w, 0.61, 0.39, paint)
  f.sign(x, y + 2.69, z + 0.39, w - 0.1, 0.56, label, cream, paint)
  f.box(x, y + 0.53, z + 0.37, w, 0.12, 0.78, cream)
  if (index % 3) flowers(f, x + w * 0.16, y + 0.59, z + 0.45, w * 0.56, dye)
  else rail(f, x, y + 0.59, z + 0.71, w, blue, 0.6)
}

function goldRibs(f: Frame, w: number, z: number, h: number, count: number) {
  for (let i = 1; i < count; i++) {
    const x = ((i - count / 2) * (w - 0.85)) / count
    f.box(x, (h + 3.3) / 2, z + 0.26, 0.66, h - 3.3, 0.56, '#d87d14')
    for (const j of [-1, 0, 1]) {
      const top = h + 0.64 - 0.31 * Math.abs(j)
      f.box(x + j * 0.21, (top + 3.3) / 2, z + 0.58, 0.155, top - 3.3, 0.19, j ? '#ffc31f' : '#ffea83')
    }
  }
}

function facade(f: Frame, w: number, z: number, levels: number, side: number, s: number, hero: boolean) {
  const [wall, trim, edge, glass] = hotels[s]
  const front = side === 0,
    lateral = side % 2 === 1
  const selected = front && (s === 0 || s === 6 || s === 9)
  const apartmentsBlock = Math.abs(f.x) > 52 && (s === 4 || s === 1 || s === 2 || s === 5)
  const segmented =
    (apartmentsBlock && !front) || (lateral && (s === 0 || s === 5 || s === 6 || s === 9)) || (!front && s === 8)
  const count = Math.max(2, Math.round(w / (segmented ? 4 : 3.12)))
  const bay = (w - 0.85) / count
  const stair = hero && side === 1 && (s === 6 || s === 9) && bay > 3.05
  const tower = s === 3 && levels >= 10 && hero
  if (tower && (front || lateral)) goldRibs(f, w, z, levels * 3.1, count)
  if (stair) escapeStair(f, (1 - count * 0.5) * bay, z, bay, levels)
  if (!front) {
    f.box(0, 1.54, z, w - 0.65, 2.57, 0.13, glass)
    for (let j = 1; j < count; j++) f.box((j - count * 0.5) * bay, 1.55, z + 0.1, 0.35, 3.1, 0.36, wall)
  }
  for (let level = 1; level < levels; level++) {
    const y = level * 3.1
    if (segmented) {
      for (let j = 0; j < count; j++) {
        if (s === 0 && (j === 0 || (level + j * 7) % 9 === 1)) continue
        const x = (j - (count - 1) * 0.5) * bay
        const lit = f.k.rnd() < 0.17
        const cooler = hero && f.k.rnd() < 0.13
        if (stair && j < 2) continue
        const seed = (level * 37 + j * 17 + side * 5 + s * 19 + level * j * 5) % 23
        const ww = bay * (s === 0 ? (j % 2 ? 0.31 : 0.5) : [0.47, 0.74, 0.56, 0.41][(j + s) % 4]),
          h = s === 0 ? (j % 2 ? 1.23 : 0.78) : [1.95, 1.31, 1.59, 1.87][(j + s) % 4]
        const mid = y + 1.63
        if (lit) f.light(x, mid, z, ww, h, 0.12, '#8bb9bc')
        else f.box(x, mid, z, ww, h, 0.12, glass)
        const variant = (level * 11 + j * 7 + side * 3 + s) % 13
        if (!hero && lateral && seed < 9) {
          f.box(x, mid - h / 2, z + 0.146, ww + 0.27, 0.11, 0.35, cream)
          if (seed < 4)
            f.box(x, mid + h / 2, z + 0.35, ww + 0.33, 0.16, 0.79, seed % 2 ? hotels[s][4] : trim, 0.23)
          else f.box(x + ww * 0.29, mid, z + 0.09, ww * 0.28, h * 0.88, 0.09, seed % 2 ? gold : '#81b3b2')
        }
        if (hero && s !== 0 && side !== 2) {
          if ((seed < 5 || (stair && j === 2 && level < 4)) && level > 1) {
            shopShade(f, x, y, z, bay * 0.9, seed + level + s)
            continue
          }
          if (seed < 13) {
            const height = h * (0.32 + 0.11 * (seed % 5))
            const top = mid + h / 2
            f.box(x, top - height / 2, z + 0.16, ww, height, 0.09, seed % 2 ? trim : '#7fb1ae')
            for (let i = 1; i <= 4; i++)
              f.box(x, top - (i * height) / 4, z + 0.22, ww, 0.052, 0.081, seed % 2 ? '#ba6265' : blue)
          } else if (seed % 2) {
            for (const a of [-1, 1])
              f.box(x + a * (ww / 2 + 0.16), mid, z + 0.09, 0.26, h, 0.21, seed % 3 ? trim : jade)
          }
        }
        if (hero || variant % 2 === 0) {
          f.box(x, mid + h * 0.21, z + 0.083, ww, 0.072, 0.081, '#90a4bb')
          if (variant < 6)
            f.box(
              x + ww * 0.235,
              mid - h * 0.135,
              z + 0.081,
              ww * 0.33,
              h * 0.56,
              0.063,
              variant % 2 === 0 ? '#ce8f92' : '#508ba1',
            )
        }
        if (hero) {
          if (variant === 2 || variant === 9) {
            f.box(x, mid + h * 0.5, z + 0.317, ww + 0.34, 0.1, 0.79, variant === 2 ? hotels[s][4] : cream, 0.24)
            for (const a of [-1, 1])
              f.rod(
                [x + a * ww * 0.47, mid + h * 0.5 - 0.49, z + 0.07],
                [x + a * ww * 0.47, mid + h * 0.5 - 0.091, z + 0.619],
                0.034,
                blue,
              )
          }
          if (variant === 6 && side !== 2) flowers(f, x, mid - h * 0.5, z + 0.187, ww * 0.93, rose)
          f.box(x, mid - h / 2, z + 0.092, ww + 0.22, 0.11, 0.29, s === 0 ? wall : cream)
          f.box(x, mid, z + 0.071, 0.063, h, 0.08, cool)
          if (cooler) {
            f.box(x, mid - 0.28, z + 0.29, 0.74, 0.51, 0.5, cream)
            f.box(x, mid - 0.28, z + 0.55, 0.55, 0.31, 0.03, cool)
            for (let i = 0; i < 3; i++) f.box(x, mid - 0.39 + i * 0.106, z + 0.576, 0.56, 0.028, 0.043, cream)
            f.rod([x + 0.38, mid - 0.44, z + 0.22], [x + 0.43, mid - 0.91, z + 0.079], 0.025, blue)
          }
        }
      }
      continue
    }
    const full = front || hero || (side === 1 && Math.abs(f.x) < 95)
    if (hero && front && !selected && !tower && level < 4 && s !== 7) {
      const a = s === 5 ? -1 : 1
      const offset = s === 3 ? 0.16 : level === 2 ? 0.285 : 0.32
      if (level === 1 || ((level + s) % 3 !== 0 && (s !== 1 || level % 2 === 1)))
        shopShade(f, a * w * offset, y, z, w * (level === 2 && s !== 4 ? 0.37 : 0.28), level * 3 + s)
    }
    const wh = selected ? 2.57 : tower ? 1.83 : s === 3 || s === 8 ? 1.59 : 1.98
    const ww = w - (selected ? 0.47 : s === 3 ? 1 : 0.21)
    const mid = y + 1.46
    f.box(0, mid, z, ww, wh, 0.135, tower && level % 3 === 0 ? '#443660' : glass)
    if (full) {
      for (let j = 0; j < count; j++) {
        const x = (j - (count - 1) * 0.5) * bay
        if (j > 0)
          f.box(x - bay * 0.5, mid, z + 0.083, s === 3 || s === 6 ? 0.46 : 0.16, wh, 0.21, selected ? trim : wall)
        const lit = f.k.rnd()
        if (lit < 0.36)
          f.light(x, mid, z + 0.078, bay * 0.68, wh * 0.8, 0.042, lit < 0.125 ? '#ffd3a0' : '#72bcd2')
        if ((hero || front) && (level + side + j) % 3 === 1) {
          // Louvres and half-drawn roman blinds catch the afternoon light.
          const shade = ['#8d638a', '#72adbb', '#f3a09c', '#e7c68a', '#82a6c8'][(level + j + s) % 5]
          const h = wh * (0.2 + 0.08 * ((level * 3 + j) % 4))
          f.box(x + 0.16 * bay, mid + wh * 0.23 - h * 0.5, z + 0.12, bay * 0.33, h, 0.055, shade)
          f.box(x + 0.16 * bay, mid + wh * 0.23 - h, z + 0.157, bay * 0.34, 0.06, 0.065, cream)
        }
        if (hero && !front) f.box(x, mid, z + 0.13, 0.069, wh, 0.093, '#8995b0')
        if (hero && front) {
          // Reflected sky in the transom, curtains below it.
          if (lit < 0.54) f.box(x, mid + wh * 0.387, z + 0.091, bay * 0.72, wh * 0.13, 0.043, '#78b7cf')
          f.box(x + 0.063, mid, z + 0.112, 0.072, wh, 0.07, cool)
          if (lit > 0.51)
            f.box(x - bay * 0.32, mid, z + 0.097, bay * 0.21, wh - 0.18, 0.06, lit > 0.81 ? '#ffd0cc' : '#5592aa')
        }
      }
    } else {
      const x = bay * (Math.floor(f.k.rnd() * count) - (count - 1) * 0.5)
      f.light(x, mid, z + 0.072, bay * 0.61, wh - 0.15, 0.048, '#82b8c2')
    }
    if (hero || front) f.box(0, mid + wh * 0.28, z + 0.13, ww, 0.074, 0.078, cool)
    if (selected) balcony(f, w, z, y, s, hero)
    else {
      f.box(0, y + 0.22, z + 0.122, w + 0.23, 0.28, 0.59, edge)
      if (full) f.box(0, y + 0.47, z + 0.22, w + 0.18, 0.112, 0.49, cream)
      if (front && hero && s === 1 && level % 2 === 0)
        for (let j = -1; j <= 1; j++) f.plant(j * w * 0.32, y + 0.5, z + 0.29, 0.72)
    }
  }
  if (!front && !segmented && !hero)
    for (let i = 1; i < count; i++) {
      f.box((i - count * 0.5) * bay, levels * 1.55, z + 0.087, 0.26, levels * 3.1, 0.22, wall)
    }
  if (!hero && lateral && segmented && f.x < -52) {
    // Balcony gardens and painted drainpipes in the old western blocks.
    for (const a of [-1, 1]) {
      f.box(a * (w * 0.5 - 0.29), levels * 1.55, z + 0.1, 0.114, levels * 3.1, 0.13, cream)
    }
    for (let j = 1; j < levels; j += 2) {
      const x = (((j + s) % count) - (count - 1) / 2) * bay,
        y = 3.1 * j + 0.16
      f.box(x, y, z + 0.44, bay * 0.91, 0.19, 1.04, trim)
      rail(f, x, y + 0.08, z + 0.91, bay * 0.9, blue, 0.89)
      flowers(f, x, y + 0.85, z + 0.88, bay * 0.73, j % 3 ? rose : lemon)
    }
  }
  if (lateral && hero) {
    if (segmented && !stair) serviceWall(f, w, z, levels * 3.1, s)
    for (const x of [-0.42 * w, 0.41 * w]) {
      f.box(x, levels * 1.55, z + 0.1, 0.105, levels * 3.1, 0.14, trim)
      for (let i = 1; i < levels; i += 2) f.box(x, i * 3.1, z + 0.13, 0.18, 0.14, 0.2, blue)
    }
  }
}

function crown(f: Frame, w: number, d: number, h: number, s: number, hero: boolean) {
  const [wall, trim, edge, glass, , name] = hotels[s]
  const z = d / 2
  if (s === 0) {
    // Exposed lift core and its vertical expansion joint on the pink flank.
    for (const a of [-1, 1]) {
      const side = f.side(a)
      side.box(a * d * 0.097, h * 0.5, w / 2 + 0.06, 0.3, h, 0.2, wall)
      side.box(a * d * 0.097 + 0.15, h * 0.5, w / 2 + 0.147, 0.035, h, 0.024, '#da508b')
    }
    f.box(0, 3.64, z + 0.19, w - 0.45, 0.33, 0.62, cream)
    for (let j = -1; j <= 1; j++) {
      const x = j * w * 0.31
      f.box(x, 3.18, z + 0.49, 5.68, 0.86, 0.43, rose)
      f.sign(
        x,
        3.18,
        z + 0.72,
        5.57,
        0.8,
        j === 0 ? 'H O T E L   R O S A' : j === 1 ? 'PASTICCERIA' : 'BAR ROSA',
        cream,
        '#b6326b',
      )
    }
  }
  if (s === 7) {
    const x = w * 0.5 - 1.99,
      r = 2.08
    for (let i = 0; i < h - 0.5; i += 3.1) {
      f.drum(x, i + 1.55, z - 0.67, r, 3.1, glass)
      f.drum(x, i + 0.35, z - 0.67, r + 0.22, 0.72, wall)
      f.drum(x, i + 0.76, z - 0.67, r + 0.24, 0.128, cream)
      f.drum(x, i + 2.49, z - 0.67, r + 0.031, 0.1, edge)
      if (hero)
        for (let j = -2; j <= 3; j++) {
          f.drum(x + Math.sin(j * 0.5) * r, i + 1.94, z - 0.67 + Math.cos(j * 0.5) * r, 0.062, 2.3, trim)
        }
    }
    f.drum(x, h + 0.53, z - 0.67, r + 0.24, 1.14, wall)
    f.drum(x, h + 1.14, z - 0.67, r + 0.25, 0.15, cream)
    f.plant(x, h + 1.22, z - 0.67, 1.51)
  }
  if (s === 3 || s === 6 || s === 9) {
    for (const a of [-1, 1]) {
      const x = a * (w / 2 - 0.55)
      f.box(x, h * 0.5 + 1.02, z + 0.46, 1.26, h + 2.04, 1.52, s === 9 ? wall : trim)
      for (let j = -1; j <= 1; j++) {
        const height = h + 1.24 - Math.abs(j) * 0.64
        f.box(
          x + j * 0.337,
          height / 2 + 0.74,
          z + 1.26,
          0.242,
          height - 1.48,
          0.28,
          j ? cream : s === 3 ? wall : glass,
        )
      }
      f.box(x, h + 2.07, z + 0.46, 1.39, 0.17, 1.59, cream)
    }
  }
  if (s === 1 || s === 4 || s === 5 || s === 8 || s === 9) {
    const x = w * (s === 5 ? 0.367 : s === 1 ? -0.21 : s === 9 ? -0.411 : 0)
    const height = h + (s === 4 ? 3.68 : 1.84)
    const b = s === 4 ? 2.58 : 1.88
    f.box(x, (height + 2.83) / 2, z + 0.46, b, height - 2.83, 1.36, trim)
    f.box(x, (height + 2.52) / 2, z + 1.16, b * 0.59, height - 4.34, 0.36, s === 5 ? edge : glass)
    for (const a of [-1, 1]) f.box(x + a * b * 0.39, (height + 3.3) / 2, z + 1.19, 0.12, height - 3.3, 0.33, cream)
    f.box(x, height + 0.09, z + 0.46, b + 0.18, 0.19, 1.55, cream)
    f.box(x, height + 0.47, z + 0.46, b * 0.73, 0.61, 1.18, trim)
    if (s === 4) {
      f.drum(x, height + 2.27, z + 0.46, 0.047, 3.17, blue, 0.14)
      f.light(x, height + 3.91, z + 0.46, 0.18, 0.23, 0.18, rose)
    }
    const step = Math.min(1.68, (height - 4.85) / name.length)
    for (let i = 0; i < name.length; i++)
      f.sign(x, height - 1.28 - i * step, z + 1.38, b * 0.55, step * 0.94, name[i], cream, s === 1 ? rose : blue)
  }
}

// These buildings are often seen from behind. Vary all four elevations by
// address without consuming the random stream that lays out the next block.
function outerHotel(f: Frame, w: number, d: number, floors: number, s: number) {
  const [wall, trim, edge, glass, awning] = hotels[s]
  const h = floors * 3.1
  const kind = Math.floor(Math.abs(f.z) * 0.19 + Math.abs(f.x) * 0.58 + s) % 5
  const tile = ['#df8a7a', '#99bcaf', '#b79caf', '#ffcc80', '#8fc1cc'][kind]
  for (let i = 0; i < 4; i++) {
    const g = f.side(i),
      span = i % 2 ? d : w,
      v = (i % 2 ? w : d) * 0.5
    const bays = kind === 3 ? 4 : 3,
      step = (span - 0.78) / bays
    // Continuous windows for the streamline hotels, inset bays for apartments.
    for (let j = 0; j < floors; j++) {
      const y = j * 3.1 + 1.55,
        bay = (i * 7 + j * 5 + s) % bays,
        u = step * (bay - (bays - 1) / 2)
      g.box(0, y, v, span - 0.78, kind === 2 ? 1.36 : 1.9, 0.12, glass)
      if ((j + i + s) % 3 === 0) g.light(u, y, v + 0.078, step * 0.64, 1.19, 0.058, j % 2 ? '#ffc288' : '#8bcddc')
      else if ((j + i) % 2 === 1) g.box(u, y + 0.43, v + 0.085, step * 0.65, 0.54, 0.08, tile)
      if (kind === 3 || (kind === 0 && j % 2 === 0)) {
        g.box(0, y - 0.98, v + 0.25, span + 0.2, 0.19, 0.73, edge)
        g.box(0, y - 0.58, v + 0.54, span, 0.54, 0.13, j % 3 ? cream : tile)
      } else if (kind === 1 && j % 2) g.box(u, y + 0.94, v + 0.33, step * 0.89, 0.13, 0.75, awning, 0.19)
    }
    for (let b = 1; b < bays; b++) {
      const x = (b - bays * 0.5) * step
      g.box(x, h * 0.5, v + 0.11, kind === 1 || kind === 2 ? 0.7 : 0.18, h, 0.23, kind === 4 ? cream : wall)
    }
    if (kind === 4)
      for (const a of [-1, 1]) {
        g.box(a * (span / 2 - 0.61), h * 0.5 + 0.61, v + 0.21, 0.72, h + 1.22, 0.51, trim)
        g.box(a * (span / 2 - 0.61), h * 0.5 + 0.59, v + 0.48, 0.18, h + 0.77, 0.09, cream)
      }
    g.box(0, h + 0.31, v - 0.14, span - 0.04, 0.58, 0.26, wall)
    g.box(0, h + 0.62, v - 0.14, span, 0.064, 0.31, cream)
  }
  f.box(0, 3, 0, w + 0.61, 0.49, d + 0.61, edge)
  f.box(0, h + 0.11, 0, w - 0.4, 0.08, d - 0.4, tile)
  const x = (kind % 2 ? -0.228 : 0.228) * w,
    z = d * 0.18,
    width = 0.342 * w,
    depth = 0.358 * d
  const top = h + (kind === 2 ? 1.23 : 2.78)
  f.box(x, (top + h) / 2, z, width, top - h, depth, trim)
  f.box(x, top + 0.07, z, width + 0.26, 0.14, depth + 0.24, cream)
  f.box(x, top - 0.71, z - depth / 2, width * 0.74, 0.61, 0.13, glass)
  for (const a of [-1, 1]) f.box(x + a * width * 0.5, top - 0.68, z, 0.11, 0.6, depth * 0.68, glass)
  extractor(f, -x, h + 0.15, z, 1.59, false)
  if (kind === 4) {
    // Stepped radio house with a single red obstruction light.
    for (let j = 0; j < 3; j++) {
      const span = width * (0.79 - j * 0.18)
      f.box(x, top + 0.55 + j * 0.91, z, span, 0.91, span, wall)
      f.box(x, top + 0.98 + j * 0.91, z, span + 0.11, 0.12, span + 0.11, cream)
    }
    f.rod([x, top + 2.82, z], [x, top + 5.22, z], 0.068, blue)
    f.light(x, top + 5.31, z, 0.17, 0.26, 0.17, coral)
  } else if (kind === 0 || kind === 1) {
    f.box(-x, h + 0.43, z - d * 0.08, 0.23, 0.21, d * 0.16, cream)
    f.box(-x, h + 0.27, z - d * 0.16, 0.23, 0.36, 0.24, cream)
    f.box(x, top + 1.32, z, 0.08, 2.48, 0.08, blue)
    for (let i = 0; i < 3; i++) f.box(x, top + 2.46 - i * 0.33, z, 2.28 - i * 0.45, 0.068, 0.08, blue)
  }
  const terrace = h + 0.155
  if (kind === 3) {
    f.drum(0, terrace + 0.3, -d * 0.224, 2.85, 0.6, cream)
    f.drum(0, terrace + 0.62, -d * 0.224, 2.53, 0.09, '#3ecce3')
    for (let i = 0; i < 4; i++)
      f.box(0.48 * Math.sin(i * 4.2), terrace + 0.68, -d * 0.224 + (i - 1.5) * 0.84, 1.03, 0.026, 0.087, '#b5f3e9')
    f.k.umbrella(...f.p(-0.33 * w, terrace, -d * 0.18), 1.27, coral)
    guest(f, 0.32 * w, terrace, -d * 0.23, lemon)
  } else if (kind === 0 || kind === 4) {
    const v = -d * 0.243
    for (const a of [-1, 1])
      for (const b of [-1, 1]) f.box(a * w * 0.27, terrace + 1.26, v + b * d * 0.114, 0.1, 2.52, 0.1, blue)
    for (let i = 0; i < 11; i++)
      f.box(
        (i - 5) * w * 0.054,
        terrace + 2.54,
        v,
        w * 0.054,
        0.15,
        d * 0.27,
        i % 2 ? cream : kind === 0 ? coral : turquoise,
      )
    f.box(0, terrace + 0.44, v, w * 0.44, 0.72, 1.19, trim)
    flowers(f, 0, terrace, -d * 0.42, w * 0.38, rose)
  } else {
    for (const a of [-1, 1]) {
      const u = a * w * 0.21
      if (kind === 2) extractor(f, u, terrace, -d * 0.18, 2.27, true)
      else f.k.umbrella(...f.p(u, terrace, -d * 0.18), 1.52, awning)
      flowers(f, u, terrace, -d * 0.41, 2.85, lemon)
    }
    rail(f, 0, h + 0.65, -d * 0.5 + 0.14, w - 0.34, blue, 0.57)
  }
}

export function hotel(
  k: Kit,
  x: number,
  z: number,
  w: number,
  d: number,
  floors: number,
  style: number,
  yaw: number,
  detail: number,
  hours?: StreetHours,
): void {
  const f = new Frame(k, x, z, yaw, hours)
  const h = floors * 3.1,
    hero = detail === 2
  const [wall, , edge] = hotels[style]
  f.box(0, h / 2, 0, w, h, d, wall)
  f.box(0, h + 0.04, 0, w + 0.21, 0.12, d + 0.21, cream)
  if (detail === 0) return outerHotel(f, w, d, floors, style)
  f.box(0, 3.08, 0, w + 0.59, 0.46, d + 0.6, edge)
  f.box(0, h - 0.25, 0, w + 0.36, 0.59, d + 0.36, style === 0 ? wall : edge)
  for (let i = 0; i < 4; i++) facade(f.side(i), i % 2 ? d : w, (i % 2 ? w : d) / 2, floors, i, style, hero)
  storefront(f, w, d, style, hero)
  roof(f, w, d, h, style, hero)
  crown(f, w, d, h, style, hero)
  if (hero || !isRoofClub(f, w, style)) apartments(f, w, d, h, style)
}

// Salvaged tile, radio aerials and washing on the older apartment roofs.
function apartments(f: Frame, w: number, d: number, h: number, s: number) {
  if (s === 0 || w < 9 || Math.abs(f.x) > 100) return
  const code = Math.round(Math.abs(f.x * 2 + f.z * 7))
  const side = s % 2 ? 1 : -1
  if (code % 3 !== 1 && s !== 7) {
    const u0 = w * 0.37,
      z = d * 0.037
    const line = (t: number): Pt => [(2 * t - 1) * u0, h + 3.36 - 1.85 * t * (1 - t), z]
    for (const a of [-1, 1]) {
      f.rod([a * u0, h, z], [a * u0, h + 3.47, z], 0.048, blue)
      f.drum(a * u0, h + 0.39, z, 0.165, 0.54, cream)
    }
    for (let j = 0; j < 10; j++) {
      const a = line(j / 10),
        b = line((j + 1) / 10)
      f.rod(a, b, 0.025, blue)
      if ((code + j * 7) % 9 < 3) continue
      const col = [rose, '#ffd046', cream, '#5de4cc', '#df684b', '#8b83e9', porcelain][(j + code) % 7]
      const x = (a[0] + b[0]) / 2,
        y = (a[1] + b[1]) / 2,
        dy = 0.62 + 0.115 * ((code + j) % 5)
      f.box(x, y - dy / 2, z + 0.077, u0 * 0.172, dy, 0.055, col, -0.16)
      f.box(x, y - dy + 0.16, z + (dy - 0.16) * 0.16, u0 * 0.17, 0.083, 0.095, cream, -0.16)
    }
  }
  if (s === 1 || s === 7 || s === 3 || s === 9 || s === 4 || s === 8) return
  const x = w * side * 0.235,
    z = -d * 0.24,
    y = h + 1.37
  if (code % 2 === 1) {
    // A rooftop relay mast with a red marker and triangular bracing.
    const tall = 4.82 + (code % 4)
    for (const m of [-1, 1]) {
      f.rod([x + m * 0.76, y, z], [x, y + tall, z], 0.059, blue)
      f.rod([x, y, z + m * 1.24], [x, y + tall, z], 0.032, blue)
    }
    for (let j = 0; j < 6; j++) {
      const r = 0.76 * (1 - j / 6)
      f.rod([x - r, y + (j * tall) / 6, z], [x + r - 0.127, y + ((j + 1) * tall) / 6, z], 0.035, coral)
    }
    for (let j = 0; j < 4; j++)
      f.box(x, y + tall - 0.63 * j, z, 3.25 - j * 0.68, 0.078, 0.09, j % 2 ? cream : blue)
    f.light(x, y + tall + 0.13, z, 0.18, 0.28, 0.18, rose)
  } else {
    const r = Math.min(0.93, w * 0.089)
    f.drum(x, y + 0.46, z, r, 0.92, '#438aac')
    f.drum(x, y + 1.01, z, r * 1.11, 0.17, cream)
    f.drum(x, y + 1.13, z, r * 0.74, 0.13, turquoise)
    f.rod([x, y + 0.55, z], [x, y + 0.55, z + d * 0.2], 0.07, blue)
    f.rod([x, y + 0.55, z + d * 0.2], [x, h + 0.13, z + d * 0.2], 0.07, blue)
  }
}

// A few roof clubs face the boardwalk above the lower western blocks.
function isRoofClub(f: Frame, w: number, s: number) {
  return f.x < -52 && f.z < 0 && (s === 2 || (s === 6 && w > 12))
}
function westTerraces(f: Frame, w: number, d: number, h: number, s: number) {
  if (s === 2) {
    // A small rooftop bar with a rounded corner, facing the sea.
    const x = w * 0.25,
      z = d * 0.209
    f.drum(x, h + 1.42, z, 1.71, 2.68, blue)
    f.drum(x, h + 0.57, z, 1.74, 1.01, '#f46b73')
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI) / 5
      f.drum(x + 1.72 * Math.sin(a), h + 1.8, z + 1.72 * Math.cos(a), 0.058, 1.56, cream)
    }
    f.drum(x, h + 2.8, z, 1.95, 0.31, '#e75470')
    f.drum(x, h + 3.04, z, 1.88, 0.17, cream)
    f.drum(x, h + 3.25, z, 1.46, 0.24, turquoise)
    f.drum(x, h + 4.38, z, 0.043, 2.17, blue)
    f.light(x, h + 5.49, z, 0.15, 0.2, 0.15, lemon)
    flowers(f, -w * 0.27, h + 0.13, 0.229 * d, w * 0.32, coral)
    f.k.umbrella(...f.p(-w * 0.22, h + 0.13, 0.062 * d), 1.28, lemon)
    guest(f, -0.057 * w, h + 0.13, 0.067 * d, rose)
  } else {
    // Striped parasols flank a narrow pool at the far end of the promenade.
    const z = d * 0.236
    f.box(0, h + 0.39, z, w * 0.59, 0.56, d * 0.315, cream)
    f.box(0, h + 0.69, z, w * 0.55, 0.091, d * 0.28, '#27abbf')
    for (let i = 0; i < 8; i++) {
      f.box(
        Math.sin(i * 5) * w * 0.18,
        h + 0.75,
        z + (i - 3.5) * d * 0.029,
        0.72 + 0.09 * i,
        0.029,
        0.071,
        '#a1e6d7',
      )
    }
    for (const a of [-1, 1]) {
      f.k.umbrella(...f.p(a * w * 0.385, h + 0.13, z), 1.39, a > 0 ? rose : lemon)
    }
    guest(f, w * 0.18, h + 0.13, 0.036 * d, lemon)
    for (const u of [-1, 1]) {
      f.rod([u * w * 0.17, h + 0.13, -0.008 * d], [u * w * 0.17, h + 3.64, -0.008 * d], 0.062, blue)
      f.rod([u * w * 0.17, h + 0.13, -0.135 * d], [u * w * 0.17, h + 3.27, -0.008 * d], 0.055, blue)
    }
    f.box(0, h + 2.71, -0.008 * d, w * 0.522, 1.94, 0.154, cream)
    f.sign(0, h + 2.71, -0.008 * d + 0.086, w * 0.508, 1.79, 'TROPICO', cream, '#b6326b')
  }
}
