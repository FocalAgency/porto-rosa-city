import { Kit } from './kit'
import { visitor, type ResortPose } from './coast'

export const cream = '#fff1ce',
  sand = '#ffca87',
  teal = '#1fb8ac',
  navy = '#173651',
  shade = '#513649',
  berry = '#df335e',
  peach = '#ff8267',
  yellow = '#ffb931',
  blue = '#2b68aa',
  jade = '#33875e',
  mint = '#7fe9c3'
export const sides = [-1, 1]
export const tau = Math.PI * 2

// All the dimensions below are in metres. The timber walk sits just above
// the sand at −3.15 m and 2 m above the ocean.
export class Boardwalk extends Kit {
  // Footprints for the shallow shadows where architecture meets the water.
  readonly footprints: { x: number; z: number; w: number; d: number; round: number }[] = []
  crowd = 1
  open = 1
  guestSeed = 0
  attendance(rank: number) {
    const offset = rank + (((this.guestSeed % 997) * 0.61803398875) % 1)
    return this.crowd > offset - Math.floor(offset) ? 1 : 0
  }
  guest(x: number, z: number, y = -3, pose: ResortPose = 'idle', facing?: number) {
    const index = Math.floor(this.rnd() * 83)
    const rank = this.rnd()
    this.motion(
      [x, y, z],
      (_t, p) => {
        const presence = this.attendance(rank)
        p.scale.setScalar(Math.max(0.001, presence))
        p.position.y = (presence - 1) * 0.45
      },
      () => visitor(this, x, y, z, index, pose, facing),
    )
  }
  // Opposing streams join through two semicircular turns. Each walker keeps
  // a fixed place in line and follows the height of the planked causeway.
  walkers(start: number, end: number, count: number, y = -3, slope = 0) {
    const length = start - end,
      radius = 0.88,
      half = length + Math.PI * radius,
      center = (start + end) / 2
    for (let i = 0; i < count; i++) {
      const rank = this.rnd(),
        phase = (i * 2 * half) / count
      const swing = (t: number) => Math.sin(5.73 * t + phase)
      this.motion(
        [0, y, center],
        (t, p) => {
          const route = (phase + 1.29 * t) % (2 * half),
            direction = route < half ? 1 : -1
          const distance = route % half
          const turn = Math.max(0, (distance - length) / radius)
          const z = direction * (length * 0.5 - Math.min(length, distance) - radius * Math.sin(turn))
          const presence = this.attendance(rank)
          p.position.set(
            -direction * radius * Math.cos(turn),
            (length * 0.5 - z) * slope - 0.039 * swing(t) ** 2 - 0.45 * (1 - presence),
            z,
          )
          p.rotation.y = (direction > 0 ? 0 : Math.PI) - turn
          p.scale.setScalar(Math.max(0.001, presence))
        },
        () => visitor(this, 0, y, center, i, 'walk', 0, phase),
      )
    }
  }
  shutter(x: number, top: number, z: number, w: number, h: number, col: string) {
    this.motion(
      [x, top, z],
      (_t, p) => {
        p.scale.y = 1 - 0.97 * this.open
      },
      () => {
        this.box(x, top - h / 2, z, w, h, 0.09, col)
        for (let j = 1; j <= 9; j++) this.box(x, top - (j * h) / 10, z - 0.05, w, 0.05, 0.05, shade)
        this.box(x, top - h, z - 0.03, w, 0.1, 0.16, cream)
      },
    )
  }
  deck(x: number, z: number, w: number, d: number) {
    this.footprints.push({ x, z, w, d, round: 0 })
    this.box(x, -3.27, z, w, 0.49, d, '#87514b')
    const count = Math.floor(d / 0.48)
    for (let i = 0; i < count; i++) {
      this.box(
        x,
        -3.04,
        z + ((i + 0.5) / count - 0.5) * d,
        w,
        0.08,
        d / count - 0.016,
        ['#ce9269', '#dd9e75', '#e5a978', '#d69d7a'][i % 4],
      )
    }
    for (const s of sides) {
      this.box(x, -3.19, z + s * (d / 2 - 0.065), w, 0.26, 0.15, sand)
      this.box(x + s * (w / 2 - 0.065), -3.19, z, 0.15, 0.26, d, sand)
    }
    const cols = Math.ceil(w / 4.6),
      rows = Math.ceil(d / 4.6)
    for (let i = 0; i <= cols; i++)
      for (let j = 0; j <= rows; j++) {
        if (i && j && i < cols && j < rows) continue
        const px = x + (i / cols - 0.5) * (w - 0.54),
          pz = z + (j / rows - 0.5) * (d - 0.54)
        this.cyl(px, -4.29, pz, 0.18, 0.2, 2.5, shade, 8)
        this.cyl(px, -3.76, pz, 0.205, 0.205, 0.17, navy, 8)
        this.cyl(px, -4.45, pz, 0.205, 0.205, 0.17, sand, 8)
      }
  }
  rail(x: number, z: number, x2: number, z2: number, base = -3) {
    const n = Math.ceil(Math.hypot(x2 - x, z2 - z) / 2.4)
    for (let i = 0; i <= n; i++)
      this.box(x + ((x2 - x) * i) / n, base + 0.51, z + ((z2 - z) * i) / n, 0.11, 1.04, 0.11, navy)
    for (const h of [0.4, 0.97])
      this.rod(x, base + h, z, x2, base + h, z2, h === 0.97 ? 0.059 : 0.03, h === 0.97 ? cream : navy)
  }
  bulbs(x: number, z: number, x2: number, z2: number, base = -3, h = 4.5) {
    for (const [a, b] of [
      [x, z],
      [x2, z2],
    ])
      this.rod(a, base, b, a, base + h, b, 0.07, navy)
    const count = Math.ceil(Math.hypot(x2 - x, z2 - z) / 0.92)
    let last = [x, base + h, z]
    for (let i = 1; i <= count; i++) {
      const t = i / count,
        px = x + t * (x2 - x),
        py = base + h - 3.5 * t * (1 - t),
        pz = z + t * (z2 - z)
      this.rod(last[0], last[1], last[2], px, py, pz, 0.025, navy)
      this.glow(px, py - 0.1, pz, 0.16, 0.21, 0.16, [cream, yellow, peach, cream, teal][i % 5])
      last = [px, py, pz]
    }
  }
  planter(x: number, z: number, y = -3, h = 5.5) {
    this.cyl(x, y + 0.29, z, 0.84, 0.64, 0.58, peach, 8)
    this.cyl(x, y + 0.6, z, 0.88, 0.88, 0.13, cream, 8)
    for (let i = 0; i < 7; i++)
      this.ball(
        x + 0.48 * Math.cos(i * 0.9),
        y + 0.76,
        z + 0.48 * Math.sin(i * 0.9),
        0.38,
        0.36,
        0.32,
        i % 2 ? jade : '#84aa47',
      )
    this.palm(x, y + 0.62, z, h)
  }
}
