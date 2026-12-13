// Morning, afternoon, sunset, twilight, night and a cooler dawn. Match both the
// value and the velocity at the seam. The sun travels independently of the tint.
export const dayLength = 96
const keys = [
  // seconds, palette (day=0, dusk=1, night=2), dawn tint, sun offset
  [0, 0, 0, 0],
  [17, 0.015, 0, -0.38],
  [29, 0.44, 0, -0.72],
  [38, 1, 0, -0.82],
  [47, 1.55, 0, -0.6],
  [57, 2, 0, -0.25],
  [70, 2, 0, 0.35],
  [79, 1.4, 0.84, 0.85],
  [84, 1, 1, 1],
  [90, 0.29, 0.51, 0.55],
  [dayLength, 0, 0, 0],
]
export function skyTime(seconds: number) {
  const t = seconds % dayLength
  const index = keys.findIndex((key) => key[0] > t)
  const a = keys[index - 1],
    b = keys[index]
  const x = (t - a[0]) / (b[0] - a[0])
  const mix = x * x * (3 - 2 * x)
  const at = (i: number) => a[i] + mix * (b[i] - a[i])
  return { light: at(1), dawn: at(2), sun: at(3) }
}
