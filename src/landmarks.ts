import { InstancedMesh } from 'three'
import { Kit } from './kit.ts'
import { type Destination, timetable, station, transit, doors } from './boulevard.ts'
import { neonStrip } from './neon-strip.ts'
import { skyline } from './skyline.ts'

import { guest, type SceneTime } from './district-residents.ts'
const cream = '#fff6cf',
  ink = '#282843',
  rose = '#ff526f'

function cafe(k: Kit, now: SceneTime) {
  // Shutters roll up as striped canvas awnings extend from the wall.
  for (const x of [43.5, 55]) {
    k.motion(
      [x, 3.06, -11.85],
      (_, p) => {
        p.scale.y = 1 - 0.96 * now.cafe
      },
      () => {
        for (let i = 0; i < 14; i++)
          k.box(x, 2.95 - i * 0.2, -11.58, 9.7, 0.196, 0.095, i % 2 ? '#697691' : '#536084')
      },
    )
    k.motion(
      [x, 3.16, -11.87],
      (_, p) => {
        p.scale.z = 0.1 + 0.9 * now.cafe
      },
      () => {
        for (let i = -9; i <= 9; i++) {
          const tint = i % 2 ? cream : x < 50 ? rose : '#139d99'
          k.box(x + i * 0.55, 2.88, -10.28, 0.55, 0.09, 3.25, tint, 0, 0.18)
          k.box(x + i * 0.55, 2.46, -8.68, 0.55, 0.29, 0.1, tint)
        }
      },
    )
  }
  for (let i = 0; i < 6; i++) {
    const x = 39.95 + 3.55 * i + (i > 2 ? 0.95 : 0)
    for (let s = 0; s < 2; s++) guest(k, now, x + 0.79 * (s ? 1 : -1), 0.12, -9.39, i * 2 + s, 'cafe')
  }
  guest(k, now, 50.2, 12.66, -21.58, 1, 'dj')
  // Stagger the couples and leave a lane from the roof stairs to the bar.
  for (const [i, [u, v]] of [
    [45.93, -14.62],
    [47.26, -14.2],
    [51.32, -15.43],
    [52.68, -15.18],
    [54.71, -17.5],
    [53.43, -17.18],
    [46.62, -17.21],
    [47.98, -17.35],
    [49.17, -14.35],
    [50.31, -13.7],
    [49.12, -18.91],
    [50.61, -18.69],
    [54.26, -13.95],
    [52.78, -18.81],
    [49.87, -16.6],
  ].entries())
    guest(k, now, u, 12.35, v, i, 'dance')
  // Light ripples across the inset glass in the floorboards when the set begins.
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 6; j++) {
      const x = 45.5 + i * 1.24,
        z = -13.61 - j * 1.13
      k.motion(
        [x, 12.34, z],
        (_, p) => {
          const pulse = 0.73 + 0.21 * Math.sin(2.8 * now.time + 0.8 * i + 1.8 * j + now.beat)
          const side = Math.min(1, now.party * 3) * pulse
          p.scale.set(0.001 + side, 1, 0.001 + side)
        },
        () => k.glow(x, 12.34, z, 1.19, 0.02, 1.1, ['#ff337b', '#66fbd8', '#ff8d41'][(i + 2 * j) % 3]),
      )
    }
  for (let i = 0; i < 8; i++) {
    k.motion(
      [46 + i * 1.1, 12.35, -20.15],
      (_, p) => {
        p.scale.y = 0.05 + now.party * (0.55 + 0.42 * Math.sin(now.time * 5 + i * 1.2))
      },
      () => k.glow(46 + i * 1.1, 12.99, -20.15, 0.75, 1.28, 0.24, i % 2 ? '#ff3186' : '#5affde'),
    )
  }
}

function train(k: Kit, now: SceneTime) {
  const track = 36
  k.motion(
    [station, 7, track],
    (_, p) => {
      p.position.x = transit(now.time + 4.1) - station
    },
    () => {
      for (const side of [-1, 1]) {
        const x = station + side * 4.67
        k.box(x, 7.95, track, 9, 2.45, 2.65, cream)
        k.box(x, 8.36, track, 9.07, 1.14, 2.71, ink)
        k.box(x, 7.46, track, 9.08, 0.31, 2.72, rose)
        k.box(x, 7.13, track, 9.07, 0.19, 2.73, '#10bfb8')
        k.box(x, 9.19, track, 8.9, 0.27, 2.61, '#ff7240')
        k.box(x, 9.41, track, 6.6, 0.2, 1.71, '#a6a0ae')
        for (const s of [-1, 1]) {
          k.box(x + s * 2.89, 6.64, track, 1.61, 0.58, 1.33, ink)
          k.glow(x + side * 4.56, 7.47, track + s * 0.84, 0.13, 0.26, 0.53, '#ffeb89')
          for (let j = -3; j <= 3; j++) {
            const u = x + j * 1.18,
              v = track + s * 1.36
            if (Math.abs(j) === 2) {
              k.box(u, 7.98, v + s * 0.02, 1.14, 2.1, 0.067, ink)
              k.glow(u, 8.77, v + s * 0.07, 1.09, 0.13, 0.04, '#ffcf77')
              k.box(u, 7.96, v + s * 0.08, 0.06, 1.81, 0.047, '#ffb830')
              for (const wing of [-1, 1]) {
                const a = u + wing * 0.281
                k.motion(
                  [a, 7.98, v],
                  (_, p) => {
                    p.position.x = wing * 0.515 * doors(now.time + 4.1)
                  },
                  () => {
                    k.box(a, 7.98, v + s * 0.151, 0.554, 2.12, 0.074, '#ef7037')
                    k.box(a, 8.33, v + s * 0.189, 0.426, 0.78, 0.038, ink)
                    k.box(a - wing * 0.251, 7.98, v + s * 0.196, 0.042, 2.04, 0.039, cream)
                  },
                )
              }
            } else {
              k.box(u + 0.56, 8.36, v, 0.088, 1.14, 0.1, cream)
              k.glow(u, 8.4, v, 1.01, 0.72, 0.053, '#96d4da')
              const passenger = u + 0.18 * Math.cos(j * 2.3 + side * 1.6)
              if (j !== side) {
                k.box(passenger, 8.11, v + s * 0.04, 0.38, 0.21, 0.06, ink)
                k.ball(passenger, 8.29, v + s * 0.04, 0.16, 0.185, 0.08, ink)
              }
              k.box(u, 8.68, v + s * 0.064, 0.92, 0.065, 0.03, cream)
            }
          }
        }
      }
    },
  )
  for (let i = 0; i < 10; i++)
    guest(
      k,
      now,
      station - 9.47 + 2.08 * i + 0.3 * Math.cos(i * 2.24),
      6.87,
      38.94 + 0.4 * Math.sin(i * 6.7),
      i,
      'platform',
    )
  for (let n = 0; n < 18; n++) {
    guest(k, now, station + 35 * (Math.floor(n / 6) - 1), 0.22, 50, n, 'commute')
  }

  // The two clock hands follow the selected civil time, including manual lighting.
  for (const minutes of [true, false]) {
    const radius = minutes ? 1.21 : 0.79
    k.motion(
      [station, 13.5, 41.33],
      (_, p) => {
        p.rotation.z = -(minutes ? now.hour : now.hour / 12) * 2 * Math.PI
      },
      () => k.box(station, 13.5 + radius / 2, minutes ? 41.35 : 41.31, 0.15, radius, 0.055, ink),
    )
  }
}

export function buildDestination(buildings: Kit, district: Destination) {
  const k = new Kit(1974)
  const now = { ...timetable(9, 0.6, 0, 0), time: 0, hour: 9 }
  if (district === 'neon') {
    neonStrip(buildings)
    cafe(k, now)
  } else {
    skyline(buildings)
    train(k, now)
  }
  const moving = k.build()
  // The shuttle travels further than the small-motion allowance of a standard kit.
  if (district === 'downtown')
    for (const child of moving.children) {
      if (child instanceof InstancedMesh && child.boundingSphere) child.boundingSphere.radius += 35
    }
  let revision = 0
  function animate(time: number, hour: number, density: number, rain: number, seed: number) {
    Object.assign(now, timetable(hour, density, rain, seed), { time, hour })
    // Changing a preset while paused must also refresh the shutters and clock.
    moving.animate(++revision)
  }
  return { moving, animate }
}
