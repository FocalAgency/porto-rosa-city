import type { Kit } from './kit.ts'
import { commute, type timetable } from './boulevard.ts'

export type SceneTime = ReturnType<typeof timetable> & { time: number; hour: number }
type Activity = 'dance' | 'cafe' | 'platform' | 'commute' | 'dj'
const cotton = '#fff3d9',
  ink = '#262643',
  mango = '#ffb938',
  rose = '#fd4368'
const shirts = ['#ef5366', '#28b99d', '#ffcc61', '#6673c0', '#fff3d4', '#1677aa', '#ff9590', '#8c5686', '#8dd9c7']
const skin = ['#c77c57', '#efb285', '#875144', '#f9c9a1', '#9f5945', '#e59470']
const hair = ['#452835', '#302032', '#c97345', '#6b3742', '#322638', '#ecaf60']
const trousers = ['#2f455a', '#814462', '#424875', '#f5e3b7', '#247580']

// The ankle moves back at walking speed during stance. During swing it arcs
// over the next stair. Two equal 40 cm segments solve the hip and knee angles.
function legAngles(hip: number, foot: number, reach: number) {
  const drop = hip - foot
  const bend = Math.acos(Math.min(1, Math.hypot(drop, reach) / 0.8))
  return { upper: -Math.atan2(reach, drop) - bend, knee: 2 * bend, hip, foot, reach }
}
export function gait(t: number, grade: number) {
  const swing = Math.max(0, t - 0.5) * Math.PI * 2
  const reach = t < 0.5 ? 0.22 - t * 0.88 : -0.22 * Math.cos(swing)
  const foot = 0.09 + grade * reach + (0.127 + 0.09 * Math.abs(grade)) * Math.sin(swing)
  return legAngles(0.82 - 0.178 * Math.abs(grade) - 0.023 * Math.cos(t * 4 * Math.PI), foot, reach)
}

export function guest(k: Kit, now: SceneTime, x: number, y: number, z: number, n: number, scene: Activity) {
  const dancer = scene === 'dance',
    seated = scene === 'cafe',
    walking = scene === 'commute',
    dj = scene === 'dj'
  const style = n + (dancer ? 5 : seated ? 11 : walking ? 17 : 0)
  const top = shirts[(style * 5) % shirts.length],
    face = skin[style % skin.length],
    locks = hair[(style + Math.floor(n / 4)) % hair.length]
  const dark = trousers[style % trousers.length]
  const threshold = (n * 0.618 + 0.052) % 1
  const shirtStripe = style % 3 === 0
  const short = !dj && style % 4 === 1
  const height = walking || seated ? 1 : 0.935 + 0.024 * (style % 6)
  const legs = [legAngles(0.82, 0.09, 0), legAngles(0.82, 0.09, 0)]
  let rhythm = 0,
    phase = 0

  k.motion(
    [x, y, z],
    (_, p) => {
      const crowd = dancer || dj ? now.party : seated ? now.customers : now.riders
      const visible = dj ? crowd > 0.02 : (threshold + now.beat / 6.28) % 1 < crowd
      p.scale.setScalar(height)
      phase = (now.time * 1.2) / 0.88 + style * 0.331
      rhythm = now.beat + now.time * (dancer || dj ? 5.24 : 1.83) + style * 1.87
      if (walking) {
        const point = commute(now.time + n * 6.08 + now.beat)
        const ramp = Math.min(1, Math.max(0, (point.z - 41.2) * 3), Math.max(0, (51.8 - point.z) * 3))
        const grade = -0.662 * Math.cos(point.yaw) * ramp
        legs[0] = gait(phase % 1, grade)
        legs[1] = gait((phase + 0.5) % 1, grade)
        p.position.set(point.x, point.y - y, point.z - z)
        p.rotation.y = point.yaw
      } else {
        const side = n % 2 ? 1 : -1
        const yaw = seated
          ? (-side * Math.PI) / 2
          : dancer
            ? -side * (0.67 + 0.27 * (style % 5))
            : dj
              ? 0
              : n % 3 === 0
                ? 2.71
                : side * 1.15
        p.rotation.y = yaw + (dancer ? 0.38 : 0.095) * Math.sin(rhythm * 0.54)
        const hip = seated ? 0.51 : dancer ? 0.756 + 0.054 * Math.sin(rhythm * 2) : 0.842
        for (let i = 0; i < 2; i++)
          legs[i] = legAngles(hip, 0.09, seated ? 0.43 : (i ? 1 : -1) * (dancer ? 0.15 : 0.074))
      }
      if (!visible) p.position.y = -90
    },
    () => {
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1,
          u = x + s * 0.093
        k.motion(
          [u, y + 0.8, z],
          (_, p) => {
            p.position.y = legs[i].hip - 0.8
            p.rotation.x = legs[i].upper
            p.rotation.z = s * (dancer ? 0.155 : 0.016)
          },
          () => {
            k.rod(u, y + 0.81, z, u, y + 0.4, z, 0.083, dark)
            k.ball(u, y + 0.42, z, 0.083, 0.08, 0.081, short ? face : dark)
            k.motion(
              [u, y + 0.4, z],
              (_, p) => {
                p.rotation.x = legs[i].knee
              },
              () => {
                k.rod(u, y + 0.4, z, u, y, z, 0.064, short ? face : dark)
                k.motion(
                  [u, y, z],
                  (_, p) => {
                    p.rotation.x = -legs[i].upper - legs[i].knee
                  },
                  () => {
                    k.box(u, y - 0.024, z + 0.048, 0.143, 0.102, 0.26, style % 3 ? cotton : ink)
                    k.box(u, y - 0.076, z + 0.054, 0.155, 0.028, 0.273, style % 3 ? ink : cotton)
                  },
                )
              },
            )
          },
        )
      }
      k.motion(
        [x, y + 0.8, z],
        (_, p) => {
          p.position.y = legs[0].hip - 0.8
          p.rotation.y = walking ? 0.138 * Math.cos(phase * 2 * Math.PI) : 0.135 * Math.sin(rhythm)
          p.rotation.z = (dancer ? 0.22 : 0.035) * Math.sin(rhythm)
          p.rotation.x = seated ? 0.097 : walking ? 0.067 : dj ? 0.21 : 0.012
        },
        () => {
          k.ball(x, y + 0.828, z, 0.209, 0.139, 0.158, dark)
          k.cyl(x, y + 1.088, z, 0.205, 0.164, 0.439, top, 8)
          k.ball(x, y + 1.264, z, 0.246, 0.107, 0.2, top)
          k.cyl(x, y + 1.362, z, 0.081, 0.078, 0.18, face, 8)
          if (shirtStripe || dancer) {
            k.cyl(x, y + 1.174, z, 0.203, 0.2, 0.058, style % 2 ? cotton : mango, 8)
            k.cyl(x, y + 0.925, z, 0.18, 0.175, 0.044, dark, 8)
          }
          if ((walking || scene === 'platform') && style % 3 !== 1) {
            k.box(x, y + 1.099, z - 0.207, 0.343, 0.413, 0.173, style % 2 ? rose : '#ba6140')
            k.box(x, y + 1.025, z - 0.307, 0.298, 0.181, 0.088, ink)
            for (const s of [-1, 1]) k.box(x + s * 0.127, y + 1.3, z, 0.048, 0.08, 0.32, ink)
          }
          k.motion(
            [x, y + 1.363, z],
            (_, p) => {
              p.rotation.y = 0.29 * Math.sin(rhythm * 0.41)
              p.rotation.x = dj ? 0.32 : seated ? 0.118 * Math.sin(rhythm) : 0.072 * Math.sin(rhythm)
            },
            () => {
              k.ball(x, y + 1.53, z, 0.167, 0.206, 0.178, face)
              k.ball(x, y + 1.629, z - 0.024, 0.192, 0.141, 0.195, locks)
              k.ball(x, y + 1.536, z - 0.093, 0.165, 0.157, 0.114, locks)
              k.ball(x, y + 1.512, z + 0.157, 0.035, 0.035, 0.038, face)
              for (const s of [-1, 1]) {
                k.ball(x + s * 0.158, y + 1.513, z, 0.032, 0.048, 0.035, face)
                k.box(x + s * 0.064, y + 1.549, z + 0.153, 0.03, 0.038, 0.027, ink)
                if (dj) k.cyl(x + s * 0.167, y + 1.533, z, 0.083, 0.083, 0.075, ink, 8, 0, 0, Math.PI / 2)
              }
              if (style % 4 === 1 || (dancer && style % 3 === 2))
                k.box(x, y + 1.557, z + 0.158, 0.287, 0.066, 0.044, ink)
              if (dj) k.rod(x - 0.185, y + 1.692, z, x + 0.185, y + 1.692, z, 0.025, cotton)
              else if (style % 5 === 0) {
                k.cyl(x, y + 1.69, z, 0.112, 0.192, 0.135, mango, 8)
                k.cyl(x, y + 1.637, z, 0.26, 0.26, 0.03, mango, 8)
              } else if (style % 5 === 1) {
                k.ball(x, y + 1.702, z - 0.13, 0.118, 0.124, 0.1, locks)
                k.ball(x, y + 1.596, z - 0.199, 0.112, 0.173, 0.097, locks)
              } else if (style % 5 === 2) {
                for (const s of [-1, 1]) k.ball(x + s * 0.12, y + 1.49, z - 0.092, 0.111, 0.219, 0.126, locks)
              } else if (style % 5 === 3) {
                k.ball(x, y + 1.695, z, 0.196, 0.116, 0.193, top)
                k.box(x, y + 1.65, z + 0.157, 0.251, 0.042, 0.212, top)
              }
            },
          )
          for (const s of [-1, 1]) {
            const u = x + s * 0.217
            const hand = style % 2 ? 1 : -1
            const raises = dancer && (s === hand || style % 3 === 2)
            k.motion(
              [u, y + 1.257, z],
              (_, p) => {
                p.rotation.z = s * (raises ? 1.56 + 0.66 * Math.sin(rhythm + s) : dancer ? 0.37 : 0.138)
                p.rotation.x = walking
                  ? -s * 0.39 * Math.cos(phase * 2 * Math.PI)
                  : seated || dj
                    ? -0.74
                    : -0.17 - 0.13 * Math.sin(rhythm)
              },
              () => {
                k.rod(u, y + 1.26, z, u, y + 1.079, z, 0.081, top)
                k.rod(u, y + 1.079, z, u, y + 0.98, z, 0.058, face)
                k.motion(
                  [u, y + 0.98, z],
                  (_, p) => {
                    p.rotation.x = dj
                      ? -0.63 - 0.39 * Math.sin(rhythm + s)
                      : walking
                        ? -0.39
                        : raises
                          ? -0.43
                          : seated
                            ? -1.08 - 0.41 * Math.sin(rhythm)
                            : -0.62 - 0.39 * Math.sin(rhythm + s)
                  },
                  () => {
                    k.rod(u, y + 0.98, z, u, y + 0.745, z, 0.05, face)
                    k.ball(u, y + 0.701, z, 0.068, 0.076, 0.071, face)
                    if (!walking && !dancer && !dj && s === hand && !seated) {
                      k.box(u, y + 0.67, z + 0.019, 0.116, 0.186, 0.029, ink)
                      k.box(u, y + 0.676, z + 0.037, 0.092, 0.13, 0.011, '#c5edeb')
                    }
                  },
                )
              },
            )
          }
        },
      )
    },
  )
}
