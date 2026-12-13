// focus x,y,z; azimuth, elevation in degrees; projected vertical metres
export type Frame = [number, number, number, number, number, number]
export const names = [
  'Postcard',
  'Rosa Hotel',
  'Palm Boulevard',
  'Rose Viaduct',
  'Parasol Beach',
  'Deco Quarter',
  'Palm Gardens',
  'Harbour Light',
  'Marina District',
  'Palm Island',
  'Downtown Rosa',
  'Neon Boulevard',
  'Sunset Pier',
]
export const frames: Frame[] = [
  [-7, 10, -18.6, 42, 35, 125],
  [-14, 23, -16, 29, 29, 37],
  [-5.5, 3, 0, 72, 32, 25],
  [43, -0.5, 1, 13, 22, 29],
  [4, -2, -69, 153, 32, 36],
  [-43, 13, -20, 44, 32, 50],
  [-10.8, 0.45, -54, -161, 43, 19],
  [34, 1, -97, 144, 25, 31],
  [194, -1, -106, 151, 31, 51],
  [293, 0.4, -126, 149, 32, 56],
  [96, 22, 153, 23, 32, 75],
  [-199, 8, -12, 22, 29, 38],
  [-297, 6, -107, 157, 24, 41],
]
export function interpolate(a: Frame, b: Frame, t: number): Frame {
  if (t === 0) return [...a]
  if (t === 1) return [...b]
  return a.map((x, i) => x + (i === 3 ? ((((b[i] - x) % 360) + 540) % 360) - 180 : b[i] - x) * t) as Frame
}
export function tourPosition(t: number) {
  const p = (t % 1) * frames.length,
    i = Math.floor(p),
    f = p - i
  const a = frames[i],
    b = frames[(i + 1) % frames.length]
  const u = interpolate(a, b, f * f * (3 - 2 * f))
  const lift = Math.sin(Math.PI * f) ** 2
  u[1] += lift * [5, 6, 2, 21, 20, 19, 5, 10, 10, 22, 21, 17, 18][i]
  u[4] += lift * 13
  u[5] += lift * [7, 13, 16, 44, 49, 29, 19, 55, 41, 83, 84, 51, 63][i]
  return u
}
