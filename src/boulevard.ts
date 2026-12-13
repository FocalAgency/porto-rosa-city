// Unique destinations sit on the same road grid as the repeating city.
export function districtAt(col: number, row: number) {
  if (col === -1 && row === 0) return 'neon'
  if (col === 2 && row === 1) return 'downtown'
}
export type Destination = NonNullable<ReturnType<typeof districtAt>>

function ease(t: number) {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

export function timetable(hour: number, density: number, rain: number, seed: number) {
  const beat = ((Math.imul(seed, 0x9e3779b9) >>> 0) / 4294967296) * 6.28
  const cafe = ease((hour - 6.5) / 0.75) * ease((19.5 - hour) / 0.75)
  const club = ease(hour - 18.75) + ease(3 - hour)
  const customers = cafe * density * (1 - 0.75 * rain)
  const party = club * density * (1 - ease(rain / 0.8))
  const daytime = ease((hour - 5) / 2) * ease((22 - hour) / 2)
  const rush = ease(1 - Math.min(Math.abs(hour - 8.5), Math.abs(hour - 17.75)) / 2)
  const riders = density * (0.18 + 0.45 * daytime + 0.37 * rush)
  return { beat, cafe, customers, party, riders }
}

export const station = 148 / 3
const leg = 7

// An out-and-back shuttle, pausing at both termini and again at Rosa Central.
export function transit(time: number) {
  const stops = [station - 35, station, station + 35, station, station - 35]
  const phase = time % (4 * leg)
  const index = Math.floor(phase / leg)
  return stops[index] + (stops[index + 1] - stops[index]) * ease(((phase % leg) - 1.5) / 5.5)
}

export function doors(time: number) {
  const stop = time % leg
  return ease((stop - 0.11) / 0.37) * ease((1.39 - stop) / 0.37)
}

// A loop from the platform down the station steps to the plaza and back.
export function commute(time: number) {
  const length = 18.85
  const half = length + Math.PI
  const distance = (time * 1.2) % (2 * half)
  const out = distance < half
  const t = distance % half
  const turn = Math.max(0, t - length)
  const offset = Math.min(t, length) + Math.sin(turn)
  const z = 40.92 + (out ? offset : length - offset)
  const y = 6.87 - 6.65 * Math.min(1, Math.max(0, (z - 41.45) / 10.05))
  return { x: (out ? 1 : -1) * Math.cos(turn), y, z, yaw: (out ? 0 : Math.PI) - turn }
}
