import * as THREE from 'three'
import type { Kit } from './kit'
import { beachLine, ocean, shore, strand } from './ocean'
import { width } from './district-grid'
import { gardenPath as path } from './walks'
import { demandAt } from './street'

const cream = '#fff3cf',
  gold = '#ffb529',
  rose = '#fc4054',
  aqua = '#13baa9',
  navy = '#123655'
const swimsuits = [rose, '#37bff0', gold, '#2764cf', aqua, '#f9599a']
const onPier = (x: number) => x >= -86.5 && x <= -23.6
const skins = ['#da8651', '#ffb880', '#965241', '#f8a663']
const sand = -3.15
const access = [-133, -91, -52, -14, 34, 72, 113]
const stepClear = (x: number) => access.every((c) => Math.abs(c - x) > 3.4)
type Vertex = [number, number, number]

const beachPalette = ['#f2d7b5', '#ffeac4', '#f7d4ab']
function beachProfile(x: number, line: number): Vertex[] {
  return [
    [x, sand, -56],
    [x, sand, line + 4],
    [x, -4.62, line + 0.82],
    [x, -5.45, line - 1],
  ]
}

function ribbon(k: Kit, start: number, end: number, profile: (x: number) => Vertex[], colors: string[]) {
  const steps = Math.ceil(end - start)
  let a = profile(start)
  for (let j = 1; j <= steps; j++) {
    const b = profile(start + ((end - start) * j) / steps)
    colors.forEach((color, i) => {
      k.tri(a[i], b[i], a[i + 1], color)
      k.tri(a[i + 1], b[i], b[i + 1], color)
    })
    a = b
  }
}

export function beachWalk(k: Kit, variant: number) {
  const mid = width / 2
  ribbon(k, 0, width, (x) => beachProfile(x, beachLine(x)), beachPalette)
  k.box(mid, -1.65, -52.87, width, 3.3, 5.74, '#89ba4b')
  k.box(mid, 0.013, -53, width, 0.026, 2, '#ffe2bb')
  k.box(mid, -1.64, -55.87, width, 3.28, 0.26, '#f8a580')
  const stairs = width * (variant % 2 ? 0.335 : 0.665)
  for (const [a, b] of [
    [0, stairs - 1.8],
    [stairs + 1.8, width],
  ]) {
    k.box((a + b) / 2, 0.23, -55.83, b - a, 0.48, 0.34, '#fdab83')
    k.box((a + b) / 2, 0.53, -55.83, b - a, 0.14, 0.41, cream)
  }
  for (let i = 0; i < 14; i++)
    k.box(stairs, -1.57 - i * 0.113, -56.17 - i * 0.34, 3.62, 3.15 - i * 0.225, 0.35, i % 2 ? cream : '#f6bc94')
  for (let j = 0; j < 16; j++) {
    const x = ((j + 0.5) * width) / 16
    if (Math.abs(x - stairs) < 4) continue
    k.palm(x, 0, -51.1, 5 + k.rnd() * 4)
    k.ball(x + 0.76, 0.48, -51, 1.32, 0.86, 0.82, '#519751')
    if (j % 4 === 0) {
      k.cyl(x, 1.55, -55.8, 0.064, 0.11, 3, navy, 8)
      k.glow(x, 3.14, -55.8, 0.52, 0.63, 0.52, cream)
      k.cyl(x, 3.56, -55.8, 0.045, 0.45, 0.24, rose, 6)
    }
    if (k.rnd() < 0.22) continue
    const c = swimsuits[(j + variant) % 6],
      z = Math.max(-63.1, beachLine(x) + 6.7) + k.rnd() * 0.58
    k.umbrella(x, sand, z, 1.65, c)
    recliner(k, x - 0.85, z - 0.85, c)
    if (j % 2) visitor(k, x + 1.44, sand, z - 0.36, j + variant)
    else recliner(k, x + 0.85, z - 0.85, c)
  }
}

function garden(k: Kit) {
  const random = () => k.rnd()
  const row = (x: number): Vertex[] => [
    [x, 0, -50],
    [x, 0.025, path(x) + 0.95],
    [x, 0.025, path(x) - 0.95],
    [x, 0, -56],
  ]
  ribbon(k, -150, 145, row, ['#8cc44f', '#ffe2bb', '#89ba4b'])
  ribbon(k, -150, 145, (x) => beachProfile(x, shore(x)), beachPalette)
  k.box(-2.5, -1.64, -55.87, 295, 3.28, 0.26, '#f8a580')
  k.box(-2.5, -3.22, -55.95, 295, 0.23, 0.48, '#ab6466')
  for (const x of [-149.9, 144.9]) k.box(x, -2.55, -53, 0.2, 5.1, 6, '#de9363')
  k.box(6.7, -1.28, -56.07, 6.6, 1.58, 0.16, aqua)
  k.sign(6.7, -1.28, -56.16, 6.36, 1.34, 'PARASOL BEACH', navy, cream, Math.PI)
  let from = -150
  for (const x of [...access, 147]) {
    const end = x - 2
    k.box((from + end) / 2, 0.23, -55.83, end - from, 0.48, 0.34, '#fdab83')
    k.box((from + end) / 2, 0.53, -55.83, end - from, 0.14, 0.41, cream)
    if (x === 147) break
    from = x + 2
    // A staircase connects each break in the seawall to its own cove.
    k.box(x, 0.05, -53, 3.95, 0.06, 6, '#ffd4a7')
    for (let n = 0; n < 18; n++) {
      const h = 3.23 * (1 - n / 18)
      k.box(x, sand + h / 2, -56.15 - n * 0.295, 3.95, h, 0.31, n % 2 === 0 ? '#ffc8a1' : '#ffddb1')
    }
    for (const u of [-1, 1]) {
      const a = x + u * 1.93
      k.rod(a, 0.95, -56, a, -2.24, -61.32, 0.067, cream)
      for (let i = 0; i <= 3; i++) k.cyl(a, 0.47 - 1.06 * i, -56 - i * 1.77, 0.055, 0.055, 1.03, navy, 6)
    }
  }

  for (let x = -147; x < 143; x += 2.8 + random() * 1.7) {
    if (!stepClear(x)) continue
    if (Math.abs(x + 9) < 2.32) continue
    const z = path(x) < -53 ? -50.99 : -54.93
    if (random() > 0.18 && Math.abs(x - 11) > 3) k.palm(x, 0, z, 5 + random() * 5.5)
    for (let i = 0; i < 5; i++) {
      const sx = x + random() * 2.6 - 1.3,
        sz = z + random() - 0.5
      const r = 0.36 + random() * 0.52
      k.ball(sx, r * 0.35, sz, r, r * 0.89, r * 0.84, ['#247753', '#68a43f', '#397e32', '#87b637', '#176445'][i])
      if (i === 2 || random() > 0.78)
        k.ball(sx, r * 1.04, sz, r * 0.56, r * 0.38, r * 0.49, random() < 0.48 ? '#fb6794' : '#ff9b36')
    }
  }
  for (let x = -144; x < 145; x += 11) {
    if (!stepClear(x)) continue
    k.cyl(x, 1.53, -55.82, 0.061, 0.105, 2.97, navy, 8)
    k.cyl(x, 2.96, -55.82, 0.28, 0.11, 0.24, navy, 8)
    k.glow(x, 3.36, -55.82, 0.38, 0.56, 0.38, cream)
    k.cyl(x, 3.72, -55.82, 0.04, 0.45, 0.24, navy, 6)
    if (!onPier(x + 1) && (x < 28 || x > 39) && Math.abs(x - 9) > 3)
      k.palm(x + 1, sand, -57.92 - random() * 1.25, 7 + random() * 4)
  }
}

function fountain(k: Kit) {
  const x = -9,
    z = -51.59
  k.cyl(x, 0.061, z, 1.56, 1.56, 0.082, '#e8a18e', 16)
  k.cyl(x, 0.27, z, 1.32, 1.24, 0.345, cream, 16)
  k.cyl(x, 0.46, z, 1.162, 1.162, 0.067, aqua, 16)
  k.cyl(x, 0.91, z, 0.167, 0.36, 0.9, '#e7776c', 12)
  k.cyl(x, 1.383, z, 0.649, 0.151, 0.32, cream, 12)
  k.cyl(x, 1.56, z, 0.599, 0.599, 0.05, aqua, 12)
  k.ball(x, 1.69, z, 0.169, 0.169, 0.169, gold)
  for (let j = 0; j < 8; j++) {
    const dx = Math.sin((j * Math.PI) / 4),
      dz = Math.cos((j * Math.PI) / 4)
    const point = (f: number): Vertex => [x + dx * f, 0.5 + (1 - f) * (1.22 + f * 3.82), z + dz * f]
    for (let n = 0; n < 8; n++)
      k.rod(...point(n / 8), ...point((n + 1) / 8), 0.034, n % 2 ? '#90edff' : '#d1fcff', 5)
    // Each jet carries highlights along the same parabolic arc as the water.
    for (let n = 0; n < 3; n++) {
      k.motion(
        [x, 0, z],
        (t, p) => {
          const f = (t * 1.22 + n / 3 + j * 0.13) % 1
          p.position.set(dx * f, 0.5 + (1 - f) * (1.22 + f * 3.82), dz * f)
        },
        () => k.ball(x, 0, z, 0.074, 0.099, 0.074, '#ffffff'),
      )
    }
    k.motion(
      point(1),
      (t, p) => p.scale.setScalar(1 + 0.32 * Math.sin(t * 9 + j)),
      () => k.ball(...point(1), 0.14, 0.093, 0.14, '#d1fcff'),
    )
  }
}

export type ResortPose =
  'idle' | 'lookout' | 'seated' | 'lounge' | 'float' | 'swim' | 'walk' | 'skipper' | 'gondola'
const directions = [-1, 1]
const hairShades = ['#30232f', '#a55035', '#312334', '#e39b4b', '#492934', '#2a2532', '#643632', '#774337']

// Characters face local −Z. Build the hair, facial features and sunwear in
// the same joint so no accessory slides when the visitor looks around.
function portrait(
  k: Kit,
  x: number,
  y: number,
  z: number,
  i: number,
  skin: string,
  cloth: string,
  pose: ResortPose,
) {
  const wet = pose === 'float' || pose === 'swim',
    captain = pose === 'skipper'
  const hair = hairShades[i % hairShades.length]
  const glasses = wet || i % 3 === 1 || captain || pose === 'lookout'
  const hat = captain || pose === 'lookout' ? 1 : wet ? 0 : i % 6
  k.ball(x, y, z, 0.154, 0.193, 0.155, skin)
  k.ball(x, y + 0.098, z + 0.019, 0.165, 0.128, 0.172, hair)
  k.ball(x, y + 0.039, z + 0.081, 0.157, 0.157, 0.094, hair)
  k.ball(x, y - 0.037, z - 0.141, 0.024, 0.031, 0.031, skin)
  k.box(x, y - 0.083, z - 0.122, 0.058, 0.014, 0.022, '#903e40')
  for (const s of directions) {
    k.ball(x + s * 0.142, y - 0.012, z + 0.007, 0.033, 0.052, 0.032, skin)
    const ex = x + s * 0.065
    if (glasses) {
      k.box(ex, y + 0.006, z - 0.136, 0.114, 0.078, 0.056, navy, 0.29 * -s)
      k.box(ex - 0.016, y + 0.021, z - 0.164, 0.066, 0.012, 0.01, wet ? '#96f5ea' : '#9bb8ce', -0.29 * s)
      k.box(x + s * 0.142, y + 0.011, z - 0.038, 0.018, 0.024, 0.141, navy)
    } else {
      k.ball(ex, y + 0.003, z - 0.129, 0.019, 0.024, 0.021, navy)
      k.box(ex, y + 0.047, z - 0.118, 0.066, 0.015, 0.026, hair, -s * 0.29, 0, 0.086 * s)
    }
    if (!wet && hat === 2) k.ball(x + s * 0.149, y - 0.043, z - 0.011, 0.022, 0.031, 0.021, gold)
  }
  if (glasses) k.box(x, y + 0.021, z - 0.15, 0.044, 0.022, 0.022, navy)
  if (hat === 1) {
    k.cyl(x, y + 0.13, z, 0.251, 0.253, 0.035, cream, 12)
    k.cyl(x, y + 0.19, z, 0.141, 0.171, 0.14, cream, 10)
    k.cyl(x, y + 0.164, z, 0.172, 0.179, 0.047, captain ? navy : cloth, 10)
  } else if (hat === 3) {
    k.ball(x, y + 0.129, z, 0.179, 0.13, 0.187, cloth)
    k.ball(x, y + 0.112, z - 0.151, 0.144, 0.026, 0.149, cream)
    k.ball(x, y + 0.257, z, 0.031, 0.022, 0.031, cream)
  } else if (hat === 2) {
    k.ball(x, y + 0.155, z + 0.144, 0.112, 0.122, 0.118, hair)
    k.ball(x, y + 0.175, z + 0.185, 0.113, 0.033, 0.122, cloth)
  } else if (hat === 4) {
    for (let j = -2; j <= 2; j++)
      k.ball(x + 0.066 * j, y + 0.117 - 0.013 * j * j, z - 0.072, 0.074, 0.101, 0.078, hair)
    k.ball(x, y - 0.022, z + 0.122, 0.18, 0.207, 0.088, hair)
  } else if (wet) {
    k.ball(x, y + 0.101, z + 0.026, 0.175, 0.148, 0.175, cloth)
    k.box(x, y + 0.055, z + 0.121, 0.285, 0.036, 0.091, navy)
  } else k.ball(x + 0.037, y + 0.108, z - 0.08, 0.116, 0.1, 0.091, hair)
}

export function visitor(
  k: Kit,
  x: number,
  y: number,
  z: number,
  i: number,
  pose: ResortPose = 'idle',
  facing = Math.sin(i * 4.19 + x) * 1.05,
  phase = x * 2.1 + z + i,
) {
  const wet = pose === 'swim' || pose === 'float',
    walk = pose === 'walk',
    sitting = pose === 'seated' || pose === 'gondola',
    resting = pose === 'lounge'
  const striped = i % 4 === 0,
    uniform = pose === 'lookout' || pose === 'skipper'
  const skin = skins[i % skins.length],
    shirt = pose === 'lookout' ? rose : pose === 'skipper' ? cream : swimsuits[i % 6]
  const shorts = uniform ? navy : i % 4 === 1 ? '#ed7558' : i % 4 === 2 ? '#426aa4' : navy
  const dominant = i % 2 ? 1 : -1
  const hip = y + (sitting ? 0.56 : resting ? 0.385 : 0.858)
  const step = (t: number) => Math.sin(5.73 * t + phase)
  k.motion(
    [x, y, z],
    (_, p) => {
      p.rotation.y = facing
      if (!wet && !sitting && !resting) p.scale.y = 0.941 + 0.026 * (i % 5)
    },
    () => {
      if (!wet && pose !== 'gondola') {
        k.box(x, hip, z, 0.341, 0.179, 0.238, shorts)
        for (const u of directions) {
          const a = x + u * 0.098,
            bend = resting || sitting
          const knee = hip - (bend ? (resting ? -0.038 : 0.075) : 0.397)
          const kz = z + (bend ? -0.37 : walk ? -0.036 : -0.033 - u * 0.064 * dominant)
          const ankle = y + (resting ? 0.377 : 0.103)
          const toe = z + (bend ? (resting ? -0.748 : -0.452) : walk ? 0 : -0.112 * u * dominant)
          const leg = () => {
            k.rod(a, hip, z, a, knee, kz, 0.081, skin)
            k.rod(a, hip, z, a, hip + (knee - hip) * 0.57, z + (kz - z) * 0.57, 0.101, shorts)
            k.ball(a, knee, kz, 0.079, 0.086, 0.081, skin)
            const shin = () => {
              k.rod(a, knee, kz, a, ankle, toe, 0.063, skin)
              k.ball(a, knee + (ankle - knee) * 0.4, kz + (toe - kz) * 0.4, 0.076, 0.123, 0.079, skin)
              k.box(a, ankle - 0.076, toe - 0.049, 0.147, 0.05, 0.269, navy)
              k.ball(a, ankle - 0.021, toe - 0.052, 0.086, 0.073, 0.144, walk ? cream : skin)
              k.box(a, ankle + 0.012, toe - 0.108, 0.15, 0.052, 0.084, walk ? shirt : cream)
            }
            if (walk)
              k.motion(
                [a, knee, kz],
                (t, p) => {
                  p.rotation.x = -0.53 * Math.max(0, u * Math.cos(t * 5.73 + phase))
                },
                shin,
              )
            else shin()
          }
          if (walk)
            k.motion(
              [a, hip, z],
              (t, p) => {
                p.rotation.x = 0.441 * u * step(t)
              },
              leg,
            )
          else leg()
        }
      }
      k.motion(
        [x, hip, z],
        (t, p) => {
          p.rotation.y = walk ? 0.112 * step(t) : 0.224 * Math.sin(phase + 0.92 * t)
          p.rotation.z = wet ? 0.067 * Math.sin(phase + t * 2.17) : 0.038 * Math.sin(t + phase)
          p.rotation.x = resting ? 0.49 : sitting ? -0.089 : 0
        },
        () => {
          const chest = hip + 0.351,
            shoulder = hip + 0.471
          k.ball(x, chest, z, 0.231, 0.229, 0.156, shirt)
          k.box(x, hip + 0.236, z, 0.349, 0.351, 0.229, shirt)
          k.box(x, hip + 0.09, z, 0.368, 0.061, 0.249, striped || wet ? cream : shirt)
          k.cyl(x, hip + 0.566, z, 0.074, 0.083, 0.17, skin, 8)
          k.cyl(x, hip + 0.537, z, 0.122, 0.142, 0.047, cream, 8)
          if (striped || uniform) {
            for (const h of [0.22, 0.312]) k.box(x, hip + h, z, 0.366, 0.043, 0.264, cream)
          }
          if (!wet && i % 4 === 1) {
            k.box(x - 0.111, chest, z - 0.133, 0.076, 0.085, 0.025, cream)
            k.box(x - 0.111, chest + 0.035, z - 0.149, 0.083, 0.022, 0.013, gold)
          }
          if (!wet && walk && i % 3 === 0) {
            k.box(x, chest - 0.046, z + 0.18, 0.306, 0.348, 0.154, shorts)
            k.box(x, chest - 0.111, z + 0.263, 0.247, 0.107, 0.048, gold)
            for (const s of directions)
              k.rod(
                x + s * 0.122,
                chest + 0.157,
                z + 0.121,
                x + s * 0.122,
                chest + 0.116,
                z - 0.135,
                0.028,
                shorts,
              )
          }
          k.motion(
            [x, hip + 0.581, z],
            (t, p) => {
              p.rotation.y = uniform ? 0 : 0.34 * Math.sin(t * 0.79 + phase * 0.74)
              p.rotation.x = resting || sitting ? -0.246 : 0.061 * Math.sin(t * 1.36 + phase)
            },
            () => portrait(k, x, hip + 0.728, z, i, skin, shirt, pose),
          )
          for (const u of directions) {
            const a = x + u * 0.196
            const waving = pose === 'idle' && u === dominant
            const folded = sitting || resting
            const wave = (t: number) => Math.max(0, Math.sin(t * 0.95 + phase)) ** 3
            k.motion(
              [a, shoulder, z],
              (t, p) => {
                if (wet) {
                  p.rotation.z = u * (pose === 'float' ? 1.55 : 1.31 + 0.24 * Math.sin(t * 3.7 + phase))
                  p.rotation.y =
                    u * (pose === 'float' ? 0.21 * Math.cos(1.89 * t + phase) : 0.85 * Math.sin(t * 3.75 + phase))
                } else if (folded) {
                  p.rotation.x = sitting ? 0.39 : 0.22
                  p.rotation.z = u * 0.144
                } else if (pose === 'lookout' || pose === 'skipper') {
                  p.rotation.x = 1.24
                  p.rotation.z = -0.069 * u
                } else {
                  p.rotation.z = u * (0.146 + (waving ? 1.49 * wave(t) : 0))
                  p.rotation.x = walk ? -0.48 * u * step(t) : 0.11 + 0.21 * Math.sin(t * 1.71 + phase + u)
                }
              },
              () => {
                const e = shoulder - 0.278
                k.rod(a, shoulder, z, a, e, z, 0.067, skin)
                k.ball(a, shoulder - 0.043, z, 0.089, 0.118, 0.098, shirt)
                k.ball(a, e, z, 0.064, 0.069, 0.068, skin)
                k.motion(
                  [a, e, z],
                  (t, p) => {
                    if (wet) p.rotation.x = 0.22 + 0.16 * Math.cos(t * 2.12 + phase)
                    else if (folded) p.rotation.x = sitting ? 1.18 : 1.63
                    else if (pose === 'lookout' || pose === 'skipper') p.rotation.x = 1.53
                    else {
                      p.rotation.x = 0.23
                      if (waving) p.rotation.z = u * wave(t) * (1.08 + 0.34 * Math.cos(9 * t))
                    }
                  },
                  () => {
                    k.rod(a, e, z, a, e - 0.237, z, 0.051, skin)
                    k.ball(a, e - 0.277, z, 0.064, 0.092, 0.061, skin)
                    if (i % 2 === 0 && u === -1) k.cyl(a, e - 0.201, z, 0.059, 0.059, 0.05, gold, 8)
                  },
                )
              },
            )
          }
          if (resting) {
            for (const u of directions) {
              k.box(
                x + u * 0.115,
                hip + 0.206,
                z - 0.303,
                0.237,
                0.229,
                0.035,
                u < 0 ? navy : rose,
                u * 0.186,
                0.43,
              )
              k.box(x + u * 0.115, hip + 0.206, z - 0.283, 0.224, 0.209, 0.031, cream, u * 0.186, 0.43)
            }
          }
          if (pose === 'lookout' || pose === 'skipper') {
            for (const u of directions) {
              k.cyl(x + u * 0.096, hip + 0.687, z - 0.351, 0.086, 0.1, 0.272, navy, 8, 0, Math.PI / 2)
              k.cyl(x + u * 0.096, hip + 0.687, z - 0.492, 0.074, 0.074, 0.023, aqua, 8, 0, Math.PI / 2)
            }
            k.box(x, hip + 0.686, z - 0.288, 0.31, 0.059, 0.082, navy)
          }
        },
      )
    },
  )
}

function recliner(k: Kit, x: number, z: number, c: string) {
  const y = sand
  k.box(x, y + 0.232, z, 0.74, 0.082, 1.52, cream)
  k.box(x, y + 0.51, z + 0.971, 0.74, 0.088, 0.72, cream, 0, -0.91)
  for (const dx of [-0.24, 0, 0.24]) {
    k.box(x + dx, y + 0.278, z, 0.12, 0.017, 1.52, c)
    k.box(x + dx, y + 0.545, z + 0.925, 0.12, 0.02, 0.72, c, 0, -0.91)
  }
  for (const dx of [-0.32, 0.32])
    for (const dir of [-1, 1])
      k.rod(x + dx, y + 0.018, z + 0.48 * dir, x + dx, y + 0.25, z + 0.21 * dir, 0.032, navy)
}

function holiday(k: Kit, crowd: { turnout: number }) {
  let index = 0
  for (let x = -144; x < 140; x += 4.1 + k.rnd() * 2) {
    if (onPier(x) || !stepClear(x) || Math.abs(x - 5) < 4 || k.rnd() < 0.17) continue
    const c = swimsuits[index % 6],
      z = Math.max(-63.3 - strand(x), shore(x) + 6.56) + k.rnd() * 0.58
    k.umbrella(x, sand, z, 1.55 + k.rnd() * 0.33, c)
    recliner(k, x - 0.85, z - 0.85, c)
    const reading = (index * 0.724 + 0.14) % 1
    k.motion(
      [x, sand, z],
      (_, p) => {
        if (crowd.turnout < reading) p.position.y = -14
      },
      () => visitor(k, x - 0.85, sand, z - 0.57, index + 5, 'lounge', 0),
    )
    if (index % 3 === 0) recliner(k, x + 0.85, z - 0.85, c)
    else {
      k.box(x + 0.86, sand + 0.024, z - 0.98, 0.91, 0.042, 1.87, c)
      for (const u of [-1, 1]) k.box(x + 0.86, sand + 0.049, z - 0.98 + u * 0.76, 0.92, 0.013, 0.106, cream)
      const arrival = (index * 0.618 + 0.31) % 1
      k.motion(
        [x, sand, z],
        (_, p) => {
          if (arrival >= crowd.turnout) p.position.y = -14
        },
        () => visitor(k, x + 1.44, sand, z - 0.56, index),
      )
    }
    if (index % 2 === 0) {
      k.cyl(x, sand + 0.4, z + 0.84, 0.36, 0.35, 0.069, cream)
      k.cyl(x, sand + 0.203, z + 0.84, 0.042, 0.07, 0.39, navy)
      k.cyl(x + 0.165, sand + 0.519, z + 0.89, 0.065, 0.054, 0.17, rose)
    }
    index++
  }

  for (let i = 0; i < 41; i++) {
    const x = -116 + i * 5.5 + k.rnd() * 3
    if (onPier(x) || Math.abs(x - 34) < 5) continue
    if (i % 3 === 0) continue // Shoreline walkers follow the sloping sand in walks.ts.
    const z = shore(x) - 1.3 - k.rnd() * 4.1
    const ring = i % 4 === 1
    // Keep the wake on the water while the swimmer and float rise and fall.
    k.motion(
      [x, -5, z],
      (t, p) => {
        if ((i * 0.618 + 0.19) % 1 >= crowd.turnout) p.position.y = -14
        p.position.x = (ring ? 0.37 : 0.91) * Math.sin(0.66 * t + i)
        p.position.z = 0.37 * Math.cos(0.81 * t + x)
      },
      () => {
        k.motion(
          [x, -5, z],
          (t, p) => {
            p.position.y = (ring ? 0.045 : 0.086) * Math.sin(2.84 * t + i)
            p.rotation.x = 0.096 * Math.cos(2.1 * t + i)
          },
          () => {
            visitor(k, x, -6.24, z, i, ring ? 'float' : 'swim')
            // Alternating coloured sections on the floats imply a curve even at postcard scale.
            if (ring) {
              for (let j = 0; j < 16; j++) {
                const a = (j * Math.PI) / 8,
                  b = ((j + 1) * Math.PI) / 8
                k.rod(
                  x + 0.49 * Math.cos(a),
                  -4.94,
                  z + 0.49 * Math.sin(a),
                  x + 0.49 * Math.cos(b),
                  -4.94,
                  z + 0.49 * Math.sin(b),
                  0.098,
                  j % 4 === 0 ? cream : i % 8 === 1 ? rose : gold,
                )
              }
            }
          },
        )
        k.motion(
          [x, -4.972, z],
          (t, p) => {
            const r = 1 + 0.17 * Math.sin(3.6 * t + i)
            p.scale.set(r, 1, r)
            p.rotation.y = 0.28 * Math.sin(1.9 * t + x)
          },
          () => {
            for (let j = 0; j < 7; j++) {
              const a = j * 0.89
              k.box(
                x + 0.68 * Math.cos(a),
                -4.972,
                z + 0.68 * Math.sin(a),
                0.06,
                0.018,
                0.19 + k.rnd() * 0.31,
                cream,
                -a,
              )
            }
          },
        )
      },
    )
  }
}

// Railings built from separate rods keep the views open at eye level.
function railing(k: Kit, x: number, y: number, z: number, r: number, n: number) {
  for (let j = 0; j < n; j++) {
    const a = (j * 2 * Math.PI) / n,
      b = ((j + 1) * 2 * Math.PI) / n
    const px = x + r * Math.sin(a),
      pz = z + r * Math.cos(a)
    k.cyl(px, y + 0.44, pz, 0.037, 0.048, 0.88, navy, 6)
    for (const h of [0.41, 0.88])
      k.rod(px, y + h, pz, x + r * Math.sin(b), y + h, z + r * Math.cos(b), 0.037, navy, 6)
  }
}

function beacon(k: Kit) {
  const x = 34,
    z = -101
  const ring = (bottom: number, height: number, r: number, color: string, top = r) =>
    k.cyl(x, bottom + height / 2, z, top, r, height, color, 18)
  ring(-5.14, 1.89, 4.36, '#956056', 4.04)
  ring(-3.25, 0.22, 4.12, cream)
  ring(-3.03, 0.39, 1.82, navy, 1.72)
  const base = -2.64
  for (let j = 0; j < 5; j++)
    ring(base + j * 1.37, 1.37, 1.57 - j * 0.093, j % 2 === 0 ? cream : rose, 1.57 - (j + 1) * 0.093)
  k.box(x, -1.665, z + 1.52, 0.97, 1.95, 0.16, navy)
  k.box(x, -1.69, z + 1.62, 0.78, 1.88, 0.066, aqua)
  k.ball(x + 0.23, -1.71, z + 1.69, 0.07, 0.07, 0.07, gold)
  for (let j = 0; j < 3; j++) {
    const angle = j * 1.57,
      radius = 1.42 - 0.09 * j
    const u = x + Math.cos(angle) * radius,
      v = z + Math.sin(angle) * radius,
      y = 0.33 + j * 1.32
    k.cyl(u, y, v, 0.29, 0.29, 0.19, navy, 12, Math.PI / 2 - angle, Math.PI / 2)
    k.glow(
      u + 0.09 * Math.cos(angle),
      y,
      v + 0.09 * Math.sin(angle),
      0.27,
      0.29,
      0.064,
      '#9fe9e5',
      Math.PI / 2 - angle,
    )
  }
  ring(4.21, 0.32, 1.11, navy, 1.73)
  ring(4.53, 0.13, 1.76, cream)
  railing(k, x, 4.66, z, 1.66, 18)
  ring(4.66, 0.3, 0.99, navy)
  ring(4.96, 1.27, 0.9, '#65d7e5')
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4
    k.glow(x + 0.884 * Math.sin(a), 5.58, z + 0.884 * Math.cos(a), 0.524, 1.12, 0.072, '#ffe493', a)
    k.cyl(x + 0.93 * Math.sin(a + 0.3927), 5.59, z + 0.93 * Math.cos(a + 0.3927), 0.055, 0.055, 1.27, navy, 6)
  }
  ring(6.23, 0.13, 1.1, navy)
  ring(6.36, 0.78, 1.14, rose, 0.14)
  ring(7.14, 0.79, 0.045, navy)
  k.ball(x, 7.16, z, 0.164, 0.165, 0.164, gold)
  for (let j = 0; j < 34; j++) {
    const a = (j / 34) * Math.PI * 2
    if (Math.cos(a) > 0.83) continue
    const u = Math.sin(a),
      v = Math.cos(a)
    k.cyl(x + u * 3.88, -2.55, z + v * 3.88, 0.07, 0.11, 1.01, navy, 7)
    if (j !== 30)
      k.rod(
        x + u * 3.88,
        -2.07,
        z + v * 3.88,
        x + Math.sin(a + 0.1848) * 3.88,
        -2.07,
        z + Math.cos(a + 0.1848) * 3.88,
        0.059,
        cream,
      )
    for (let i = 0; i < 3; i++) {
      const scale = 0.58 + k.rnd() * 0.27
      const b = a + k.rnd() * 0.23
      k.ball(
        x + Math.sin(b) * 4.32,
        -4.61 + k.rnd() * 0.56,
        z + Math.cos(b) * 4.32,
        scale,
        0.81,
        scale,
        ['#6c5967', '#b57565', '#efac71', '#594758'][Math.floor(k.rnd() * 4)],
      )
    }
  }
}

function pier(k: Kit) {
  const start = -61.55
  k.box(34, -3.319, -80.05, 4.06, 0.39, 37, '#874f46')
  for (let i = 0; i < 123; i++)
    k.box(34, -3.095, start - 0.15 - i * 0.3, 4.2, 0.117, 0.295, ['#ecb773', '#ffd498', '#f9c58c'][i % 3])
  for (const u of [-1, 1]) {
    const x = 34 + u * 1.95
    for (let j = 0; j <= 13; j++) {
      const z = start - j * 2.79
      k.cyl(x, -3.79, z, 0.129, 0.158, 3.45, '#704856', 8)
      k.cyl(x, -2.012, z, 0.14, 0.147, 0.124, cream, 8)
      if (j !== 13) {
        k.rod(x, -2.17, z, x, -2.17, z - 2.79, 0.083, cream)
        k.rod(x, -2.65, z, x, -2.65, z - 2.79, 0.042, navy)
        if (j >= 4) k.rod(x, -4.72, z, x, -3.41, z - 2.79, 0.107, '#603d4b')
      }
      if (j % 4 === 0) {
        k.cyl(x, -1.31, z, 0.042, 0.062, 1.64, navy)
        k.glow(x, -0.36, z, 0.34, 0.415, 0.34, cream)
        k.cyl(x, -0.06, z, 0.062, 0.331, 0.185, rose, 6)
      }
      if (j % 4 === 2) {
        for (let a = 0; a < 16; a++) {
          const angle = a * 0.3927
          k.rod(
            x + 0.096 * u,
            -2.61 + 0.394 * Math.sin(angle),
            z + 0.394 * Math.cos(angle),
            x + 0.096 * u,
            -2.61 + 0.394 * Math.sin(angle + 0.3927),
            z + 0.394 * Math.cos(angle + 0.3927),
            0.087,
            a % 4 === 0 ? cream : rose,
          )
        }
      }
    }
  }
  // The moving pier visitors replace 15 seeded placements. Preserve the rest of the coastline.
  for (let i = 0; i < 15; i++) k.rnd()
  for (const side of directions)
    visitor(
      k,
      34 + side * 2.81,
      -3.03,
      -100.7 + side * 0.83,
      3 + side,
      side < 0 ? 'skipper' : 'idle',
      -0.41 * side,
    )
  k.cyl(31.36, -0.54, -99.9, 0.057, 0.076, 5.04, cream)
  k.tri([31.36, 1.95, -99.9], [31.36, 1.1, -99.9], [29.4, 1.61, -99.7], rose)
  beacon(k)
}

function rescue(k: Kit, crowd: { turnout: number }) {
  const x = 5,
    z = -65.04
  for (const u of [-1, 1]) {
    for (const v of [-1, 1]) k.rod(x + 1.35 * u, sand, z + 1.36 * v, x + u, -1.34, z + v, 0.108, rose)
    k.rod(x - 1.25, sand, z + u * 1.28, x + 1.11, -1.39, z + u, 0.071, gold)
    k.rod(x + 1.25, sand, z + u * 1.28, x - 1.11, -1.39, z + u, 0.071, gold)
    k.rod(x + 0.48 * u, sand, z + 3.31, x + 0.48 * u, -0.77, z + 1.36, 0.08, aqua)
  }
  for (let j = 0; j < 8; j++) k.box(x, sand + 0.21 + j * 0.223, z + 3.14 - j * 0.189, 1.07, 0.076, 0.221, cream)
  k.box(x, -1.314, z, 3.94, 0.19, 3.64, gold)
  k.box(x, -0.722, z, 2.62, 1, 2.5, '#ffc138')
  k.box(x, 0.257, z, 2.6, 0.97, 2.44, '#13687b')
  for (const u of [-1, 0, 1])
    for (const v of [-1, 0, 1]) {
      if (u || v) k.box(x + 1.29 * u, 0.275, z + 1.21 * v, 0.117, 1.04, 0.115, cream)
    }
  k.box(x, 0.805, z, 3.6, 0.185, 3.26, aqua)
  k.box(x, 0.93, z, 3.47, 0.094, 3.12, gold)
  // A lifeguard scans the bay from beside the rescue tower.
  k.motion(
    [x + 1.64, -1.219, z - 0.88],
    (_, p) => {
      if (crowd.turnout < 0.069) p.position.y = -10
    },
    () => visitor(k, x + 1.64, -1.219, z - 0.88, 4, 'lookout', -0.2),
  )
  for (const u of directions) {
    k.rod(x + u * 1.82, -1.22, z + 1.61, x + u * 1.82, -0.56, z + 1.61, 0.041, navy)
    k.rod(x + u * 1.82, -1.22, z - 1.61, x + u * 1.82, -0.56, z - 1.61, 0.041, navy)
    k.rod(x + u * 1.82, -0.56, z - 1.61, x + u * 1.82, -0.56, z + 1.61, 0.044, cream)
    for (let i = 0; i < 3; i++) k.box(x + u * 1.25, 0.279, z - 0.69 + 0.69 * i, 0.185, 0.77, 0.045, navy)
  }
  for (const side of directions)
    k.rod(x + side * 1.82, -0.56, z - 1.61, x + side * 1.26, -0.56, z - 1.28, 0.046, cream)
  // Life ring, roof hazard lamp, towel rail and striped rescue boards.
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8,
      b = a + Math.PI / 8
    k.rod(
      x - 1.51 + 0.32 * Math.cos(a),
      -0.83 + 0.32 * Math.sin(a),
      z - 1.69,
      x - 1.51 + 0.32 * Math.cos(b),
      -0.83 + 0.32 * Math.sin(b),
      z - 1.69,
      0.085,
      i % 4 ? rose : cream,
    )
  }
  k.cyl(x + 0.95, 1.041, z + 0.52, 0.205, 0.216, 0.166, navy, 8)
  k.glow(x + 0.95, 1.209, z + 0.52, 0.267, 0.194, 0.267, rose)
  k.cyl(x + 0.95, 1.337, z + 0.52, 0.135, 0.141, 0.057, cream, 8)
  k.sign(x, -0.728, z + 1.26, 2.47, 0.75, 'RESCUE', cream, rose)
  k.sign(x, -0.728, z - 1.26, 2.47, 0.75, 'LIFEGUARD', cream, rose, Math.PI)
  k.sign(x + 1.32, -0.713, z, 2.25, 0.78, '07', cream, rose, Math.PI / 2)
  k.cyl(x - 1.61, 0.62, z - 1.31, 0.038, 0.048, 3.94, cream, 7)
  k.tri([x - 1.61, 2.6, z - 1.31], [x - 1.61, 1.78, z - 1.31], [x - 3.31, 2.01, z - 1.4], gold)
  for (let i = 0; i < 3; i++) {
    const sx = x + 2.43 + i * 0.68
    const finish = [rose, gold, aqua][i]
    for (let j = 0; j < 16; j++) {
      const t = (j + 0.5) / 16
      const size = 0.56 * (1 - Math.pow(Math.abs(2 * t - 1), 2.83)) ** 0.52
      k.box(sx, sand + 0.086 + j * 0.167, z + 0.63, size, 0.176, 0.18, finish)
    }
    k.box(sx, -0.84, z + 0.63, 0.282, 0.253, 0.191, finish)
    for (const side of directions) {
      k.box(sx, -1.84, z + 0.63 + side * 0.106, 0.063, 1.51, 0.023, cream)
      for (let stripe = 0; stripe < 2; stripe++)
        k.box(sx, -1.37 + 0.169 * stripe, z + 0.63 + side * 0.105, 0.396, 0.074, 0.03, cream, 0, 0, 0.22)
    }
    k.ball(sx, -2.49, z + 0.63, 0.173, 0.31, 0.14, navy)
  }
}

// Tiny details across the sand and cascades of bougainvillea over the parapet.
function seaside(k: Kit) {
  for (let x = -139; x < 141; x += 8 + k.rnd() * 7) {
    if (!stepClear(x)) continue
    for (let i = -2; i <= 2; i++) {
      const u = x + i * 0.53,
        y = 0.44 - k.rnd() * 0.38,
        r = 0.44 + k.rnd() * 0.21
      k.ball(u, y, -56.09, r, r * 1.62, r * 0.74, i % 2 ? '#508944' : '#238367')
      for (let j = 0; j < 3; j++) {
        k.ball(
          u + 0.36 * k.rnd() - 0.18,
          y + k.rnd() - 0.51,
          -56.45,
          0.155,
          0.136,
          0.114,
          j === 0 ? '#ff6873' : '#ff3f94',
        )
      }
    }
  }
  for (const x of [-23, 18, 61, 88]) {
    const z = shore(x) + 4.69
    k.cyl(x, sand + 0.31, z, 0.261, 0.34, 0.62, '#dc9662')
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        k.cyl(x + a * 0.345, sand + 0.206, z + b * 0.343, 0.151, 0.19, 0.412, '#edab6f')
        k.cyl(x + a * 0.345, sand + 0.432, z + b * 0.343, 0.185, 0.184, 0.066, '#ffc783')
      }
    k.cyl(x, sand + 0.874, z, 0.019, 0.019, 0.514, navy, 5)
    k.tri([x, sand + 1.128, z], [x, sand + 0.937, z], [x + 0.271, sand + 1.038, z + 0.018], rose)
    k.cyl(x + 0.84, sand + 0.13, z, 0.125, 0.091, 0.26, aqua, 8)
    k.cyl(x + 0.84, sand + 0.26, z, 0.135, 0.135, 0.032, gold, 8)
  }
  for (let i = 0; i < 182; i++) {
    const x = k.rnd() * 190 - 95,
      z = shore(x) + 4.23 + k.rnd() * 3.61
    k.ball(x, sand + 0.02, z, 0.064 + k.rnd() * 0.084, 0.061, 0.071, i % 5 === 0 ? cream : '#ecb580')
  }
}

// Shorter palms and thick undergrowth between the high crowns. Leave the stairs
// and the fountain plaza clear, with space to walk down both sides of the path.
function groves(k: Kit) {
  const greens = ['#25634a', '#326746', '#55834a', '#54793b', '#789643', '#99ad4c']
  for (const [x, z, h] of [
    [-38, -57.1, 7.8],
    [-36, -58.2, 6.8],
    [-30, -55.1, 6.9],
    [-26.5, -57.4, 9.3],
    [-21, -50.7, 4.8],
    [-19, -57.6, 6.7],
    [-10, -57.6, 9.1],
    [-7, -58.4, 10.9],
    [-5.3, -54.9, 6.1],
    [-2.8, -57.9, 7.4],
    [1.3, -50.8, 5.2],
    [5, -55.1, 5.3],
    [11.2, -57.1, 7.2],
    [13.7, -50.9, 5.8],
    [16.4, -57.7, 8.9],
    [18.3, -54.8, 5.9],
    [21, -50.8, 8.7],
    [24, -55, 4.8],
    [25.8, -57.45, 7.9],
    [27.2, -50.94, 6.3],
    [29.2, -54.9, 8.2],
    [38, -54.9, 7.6],
    [39.6, -58.1, 8.5],
    [43.1, -51.2, 4.5],
    [48.6, -57.37, 8.1],
    [52.4, -55.1, 4.9],
    [56, -50.7, 7.8],
    [58.6, -57.5, 8.2],
  ])
    if (!onPier(x)) k.palm(x, z < -56 ? sand : 0, z, h)
  for (let x = -40; x < 61; x += 0.93) {
    if (!stepClear(x)) continue
    for (const side of [-1, 1]) {
      const z = path(x) + side * (1.58 + k.rnd() * 0.32)
      if (z < -55.47 || z > -50.32 || (z > -53.1 && Math.abs(x + 9) < 1.9)) continue
      const r = 0.52 + k.rnd() * 0.47
      k.ball(x, 0.52 * r, z, 1.21 * r, r, 0.83 * r, greens[Math.floor(k.rnd() * 5)])
      k.ball(x + 0.33, 0.95 * r, z - 0.14, 0.7 * r, 0.6 * r, 0.67 * r, greens[1 + Math.floor(k.rnd() * 5)])
      if (k.rnd() < 0.24) k.ball(x + 0.31, 1.42 * r, z - 0.13, 0.33, 0.21, 0.31, '#ec5984')
    }
  }
}

// Staggered rows are confined to the deeper crescents of sand.
function parasols(k: Kit, crowd: { turnout: number }) {
  const groups: [number, number, string][] = [
    [-19.35, -63.2, '#6895b8'],
    [-8.2, -67.5, '#d55953'],
    [-5.8, -63.97, '#6c94c6'],
    [-3.8, -67.47, '#d16b78'],
    [10.56, -63.8, '#db5a40'],
    [16.23, -66.49, '#5387c0'],
    [20.79, -66.92, '#eb7255'],
    [25.47, -66.77, '#6b9ab8'],
    [40.5, -62.54, '#ea765a'],
    [57.31, -66.39, '#f2b153'],
  ]
  for (const [index, [x, center, c]] of groups.entries()) {
    const z = center - strand(x)
    k.umbrella(x, sand, z, 1.51 + k.rnd() * 0.31, c)
    k.box(x - 0.71, sand + 0.022, z + 0.23, 0.82, 0.038, 1.68, c, 0.22)
    k.box(x - 0.58, sand + 0.045, z + 0.83, 0.82, 0.011, 0.13, cream, 0.22)
    k.cyl(x + 0.65, sand + 0.17, z + 0.35, 0.16, 0.12, 0.34, gold, 7)
    k.motion(
      [x, sand, z],
      (_, p) => {
        if (crowd.turnout < (index * 0.381 + 0.061) % 1) p.position.y = -14
      },
      () => visitor(k, x - 0.71, sand - 0.25, z + 0.23, index + 7, 'lounge', 0.22),
    )
    if (index % 2 === 0) {
      k.motion(
        [x, sand, z],
        (_, p) => {
          if (crowd.turnout < (index * 0.618 + 0.135) % 1) p.position.y = -14
        },
        () => visitor(k, x + 1.22, sand, z - 1.33, index + 3, 'idle', 0.51),
      )
    }
    for (const u of directions) {
      k.rod(x + 0.65 + u * 0.134, sand + 0.24, z + 0.35, x + 0.65 + u * 0.063, sand + 0.47, z + 0.35, 0.017, navy)
      k.box(x + 0.78 + u * 0.102, sand + 0.037, z + 0.917, 0.146, 0.066, 0.301, c, -0.2)
      k.box(x + 0.76 + u * 0.102, sand + 0.092, z + 0.857, 0.147, 0.041, 0.078, cream, -0.2)
    }
    k.rod(x + 0.587, sand + 0.47, z + 0.35, x + 0.713, sand + 0.47, z + 0.35, 0.02, navy)
  }
}

export function coast(k: Kit, scene: THREE.Scene) {
  garden(k)
  const crowd = { turnout: 1 }
  holiday(k, crowd)
  pier(k)
  rescue(k, crowd)
  seaside(k)
  fountain(k)
  groves(k)
  parasols(k, crowd)
  tideline(k)
  beachCabins(k)
  return Object.assign(ocean(scene), {
    attendance(hour: number, rain: number, density: number) {
      crowd.turnout = Math.min(1, density * demandAt(hour, rain).beach)
      return crowd.turnout
    },
  })
}

// The small scale of the visitors reads best with footprints and a few loose belongings.
function tideline(k: Kit) {
  for (const [start, end, seed] of [
    [-19, -12, 0.35],
    [-7.4, 0.1, 0.8],
    [6, 15, 0.1],
    [22, 30, 0.4],
    [38, 49, 0.6],
  ]) {
    for (let j = 0; start + 0.53 * j < end; j++) {
      const x = start + j * 0.53,
        z = shore(x) + 4.7 + 0.29 * Math.sin(seed + 0.8 * x) + (j % 2 ? 0.1 : -0.1)
      const tint = j % 3 ? '#dbad87' : '#e4bd94'
      k.ball(x, sand + 0.016, z, 0.123, 0.016, 0.06, tint)
      k.ball(x + 0.127, sand + 0.019, z, 0.05, 0.017, 0.052, tint)
    }
  }
  for (const [x, z, i] of [
    [-5.5, -71.9, 2],
    [1.9, -68, 5],
    [11.2, -67.1, 1],
    [18, -66.5, 4],
    [24.8, -62.3, 3],
    [39.5, -60.7, 2],
  ]) {
    const c = swimsuits[i]
    k.box(x, sand + 0.21, z, 0.67, 0.42, 0.44, c)
    k.box(x, sand + 0.44, z, 0.688, 0.07, 0.456, cream)
    k.box(x, sand + 0.49, z, 0.29, 0.05, 0.11, navy)
    k.ball(x + 0.61, sand + 0.21, z - 0.09, 0.22, 0.22, 0.22, cream)
    k.cyl(x + 0.61, sand + 0.21, z - 0.09, 0.223, 0.223, 0.095, c, 10, 0.41, 0.89)
  }
  // Scalloped retaining-wall planting by the stairway to the west cove.
  for (let i = 0; i < 40; i++) {
    const z = -77.7 + 0.54 * i
    if (Math.abs(z + 68) < 3.12) continue
    const length = 1.65 + 0.67 * Math.cos(i * 1.17) + k.rnd() * 0.43
    for (let j = 0; j < length; j += 0.33) {
      const size = 0.22 + (length - j) * 0.1
      k.ball(
        -24.53,
        0.32 - j,
        z,
        size,
        size * 1.1,
        size + 0.085,
        ['#33774f', '#66863e', '#44723b', '#267052'][i % 4],
      )
      if (k.rnd() < 0.43)
        k.ball(
          -24.47 + size,
          0.32 - j + k.rnd() * 0.23,
          z + 0.11,
          0.125,
          0.14,
          0.16,
          i % 3 ? '#fa6280' : '#f93d87',
        )
    }
    k.ball(-24.39, sand + 0.24, z, 0.58, 0.48 + k.rnd() * 0.75, 0.46, i % 2 ? '#759d49' : '#527944')
  }
  for (const z of [-74.9, -64.3, -60.5]) k.palm(-23.96, sand, z, 5.2 + k.rnd() * 1.5)
}

// A pair of striped bathing boxes at the foot of the promenade.
function beachCabins(k: Kit) {
  for (const [x, paint] of [
    [-3.14, '#21b3b8'],
    [-0.99, '#ed6965'],
  ] as const) {
    const z = -59.8,
      y = sand
    k.box(x, y + 0.115, z, 2.04, 0.23, 2.16, '#98625b')
    k.box(x, y + 1.28, z, 1.83, 2.14, 1.86, cream)
    for (let i = -4; i <= 4; i += 2) {
      k.box(x + i * 0.2, y + 1.28, z - 0.94, 0.2, 2.12, 0.04, paint)
      for (const u of [-1, 1]) k.box(x + u * 0.92, y + 1.28, z + i * 0.2, 0.034, 2.12, 0.2, paint)
    }
    for (const u of [-1, 1]) {
      k.box(x + 0.5 * u, y + 1.25, z - 0.988, 0.061, 2.08, 0.079, cream)
      k.box(x + 0.514 * u, y + 2.61, z, 1.21, 0.109, 2.26, paint, 0, 0, -u * 0.486)
      k.box(x + 0.514 * u, y + 2.597, z - 1.12, 1.21, 0.137, 0.08, cream, 0, 0, -u * 0.486)
      k.tri(
        [x - 0.9, y + 2.33, z + 0.931 * u],
        [x + 0.9, y + 2.33, z + 0.931 * u],
        [x, y + 2.84, z + 0.931 * u],
        cream,
      )
    }
    k.box(x, y + 0.22, z - 1.13, 1.2, 0.15, 0.51, cream)
    k.box(x, y + 2.24, z - 0.988, 1.09, 0.08, 0.077, cream)
    for (let j = 0; j < 3; j++) k.box(x, y + 1.9 + j * 0.078, z - 0.976, 0.67, 0.045, 0.068, navy)
    k.ball(x + 0.35, y + 1.21, z - 1.012, 0.067, 0.067, 0.063, navy)
    k.ball(x, y + 2.58, z - 0.955, 0.108, 0.108, 0.04, navy)
  }
}
