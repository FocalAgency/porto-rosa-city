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
]
export const frames: Frame[] = [
  [-7, 10, -18.6, 42, 35, 125],
  [-14, 23, -16, 29, 29, 37],
  [-4, 4, -4, 63, 19, 26],
  [43, -0.5, 1, 13, 22, 29],
  [4, -2, -69, 153, 32, 36],
  [-43, 13, -20, 44, 32, 50],
  [-9, 2, -52, 142, 31, 20],
  [34, 1, -97, 144, 25, 31],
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
  u[1] += lift * [5, 6, 2, 21, 20, 19, 5, 13][i]
  u[4] += lift * 13
  u[5] += lift * [7, 13, 16, 44, 49, 29, 19, 43][i]
  return u
}
