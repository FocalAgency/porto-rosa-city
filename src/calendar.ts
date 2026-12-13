import type { Frame } from './frames.ts'
import { dayLength } from './daylight.ts'

export const cityHour = (seconds: number) => (9 + (seconds * 24) / dayLength) % 24
export const clockAt = (hour: number) => (((hour + 15) % 24) * dayLength) / 24
const pair = (value: number) => String(value).padStart(2, '0')
export function clockText(hour: number) {
  const minutes = Math.round(hour * 60) % 1440
  return pair(Math.floor(minutes / 60)) + ':' + pair(minutes % 60)
}
function ease(x: number) {
  const t = Math.max(0, Math.min(x, 1))
  return t * t * (3 - 2 * t)
}
// A new weather front crosses the bay each day. The first seconds of any
// visit are sunny. All phases come from city time, never wall time.
export function weatherAt(elapsed: number, seed: number, mode: number) {
  if (mode === 1) return { cloud: 0, rain: 0 }
  if (mode === 2) return { cloud: 0.93, rain: 0 }
  if (mode === 3) return { cloud: 1, rain: 1 }
  const day = Math.floor(elapsed / dayLength)
  const h = Math.imul((seed + day) ^ 0x473cf0, 0x45d9f3b) >>> 0
  const t = elapsed % dayLength
  const center = 22 + (h % 12)
  const range = Math.abs(t - center)
  const front = ease((15 - range) / 10)
  const second = ease((13 - Math.abs(t - 69)) / 10) * 0.56
  const strength = 0.76 + ((h >>> 8) % 25) / 100
  return { cloud: Math.max(front, second), rain: strength * ease((7 - range) / 4.5) }
}

export type Card = {
  frame: Frame
  clock: number
  time: number
  seed: number
  weather: number
  activity: number
  preset: number
}
export const encodeCard = (c: Card) =>
  '#rosa=1,' +
  [...c.frame, c.clock, c.time, c.seed, c.weather, c.activity, c.preset].map((n) => Number(n.toFixed(5))).join(',')
export function readCard(hash: string): Card | null {
  if (hash.length > 240 || !hash.startsWith('#rosa=1,')) return null
  const raw = hash.slice(8).split(',')
  if (raw.length !== 12 || raw.some((n) => !/^-?\d{1,12}(?:\.\d{1,6})?$/.test(n))) return null
  const values = raw.map(Number)
  const limits = [
    [-1e7, 1e7],
    [-5, 36],
    [-190, 1e7],
    [-180, 180],
    [14, 78],
    [5, 145],
    [0, dayLength],
    [0, 1e8],
    [0, 4294967295],
    [0, 3],
    [0, 100],
    [-2, 2],
  ]
  if (
    values.some(
      (v, i) => !Number.isFinite(v) || v < limits[i][0] || v > limits[i][1] || (i >= 8 && !Number.isInteger(v)),
    )
  )
    return null
  const [clock, time, seed, weather, activity, preset] = values.slice(6)
  return { frame: values.slice(0, 6) as Frame, clock, time, seed, weather, activity, preset }
}
