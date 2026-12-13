// The signal stands on the painted zebra across Palm Boulevard. Each 295 m
// street repeat carries two platoons of nine cars in each direction.
export const crossing = -5.5
const speed = 6.8
const cycle = 295 / (2 * speed)
const amber = 2.4,
  red = 4.7,
  walk = 5,
  stop = 11.95,
  green = 12.25

export function signalAt(time: number): { cars: 'green' | 'red' | 'amber'; walk: boolean } {
  const t = time % cycle
  return {
    cars: t < amber || t >= green ? 'green' : t < red ? 'amber' : 'red',
    walk: t >= walk && t < stop,
  }
}

// Slots are measured from the zebra. Leave extra space around the longer
// coaches in the third and fourth positions. Successive drivers move off
// with a reaction delay, then smoothly rejoin their original unwrapped path.
const queue = [4.9, 11.8, 21, 30.5, 39.7, 46.6, 53.5, 60.4, 67.3]
export function stopForLight(x: number, id: number, time: number, period: number) {
  const dir = id < 18 ? 1 : -1
  const distance = dir * (x - crossing - period * Math.round((x - crossing) / period))
  // In both lanes vehicle 14 (mod 9) leads the first wave after red.
  const rank = (5 - (id % 9) + 9) % 9
  const eta = time - distance / speed
  const wave = Math.round((eta - 6 - (rank * cycle) / 9) / cycle)
  const reaction = Math.max(0, time - wave * cycle - green - 0.21 * rank)
  const forward = 11.9 * (reaction > 2.3 ? reaction - 1.15 : reaction ** 2 / 4.6)
  const delay = distance + queue[rank] - forward
  // A quadratic blend matches velocity at both ends of the braking ramp.
  const ease = 6
  return x - dir * (delay <= -ease ? 0 : delay >= ease ? delay : (delay + ease) ** 2 / (4 * ease))
}

// Use a short repeating reference lap for the signal delay. The WASM fleet
// keeps its full unwrapped positions and IDs, even after long coastal rides.
export function laneTiming(start: number, id: number, period: number) {
  const dir = id < 18 ? 1 : -1
  return (t: number) => {
    const lap = t % (period / speed)
    const x = start + dir * speed * lap
    const stopped = stopForLight(x, id, lap, period)
    const after = stopForLight(x + dir * speed * 0.1, id, lap + 0.1, period)
    return { delay: x - stopped, velocity: (after - stopped) * 10, braking: (after - stopped) * dir < 0.6 }
  }
}

export function crossingWalker(time: number, index: number) {
  const t = time % cycle
  const lap = Math.floor(time / cycle)
  const from = (lap + index) % 2 ? -1 : 1
  // The front of the queue walks to the far edge of the opposite pavement.
  // Reverse the order on the way back so nobody passes through a neighbour.
  const rear = (lap + (index >> 1)) % 2
  const start = walk + 0.74 * rear
  const u = Math.max(0, Math.min(1, (t - start) / 6.1))
  const idle = Math.max(0, 1 - 12 * Math.min(u, 1 - u))
  const x = crossing + (index % 2 ? -0.59 : 0.59) + 0.051 * Math.sin(time * 1.6 + index)
  const curb = rear ? 7.37 : 5.52
  const z = from * (curb - u * 12.89)
  const phase = Math.sin(u * Math.PI * 16) * 0.5 + idle * 0.057 * Math.sin(1.41 * time + index)
  const y = Math.min(0.15, Math.max(0, Math.abs(z) - 4.93)) + 0.012 + 0.09 * phase * phase
  const turn = Math.max(0, Math.min(1, (t - stop) / 1.1))
  const yaw = from * Math.PI * (0.5 - turn) + idle * 0.282 * Math.sin(time * 1.4 + index)
  return { x, y, z, yaw, phase, cycle: u * 10, walking: 1 - idle }
}

function peak(hour: number, center: number, range: number) {
  const d = Math.abs(hour - center)
  const u = Math.min(1, Math.min(d, 24 - d) / range)
  return 1 - u * u * (3 - 2 * u)
}

export function demandAt(hour: number, rain: number) {
  const rush = peak(hour, 8.25, 3.25) + peak(hour, 17.5, 3.5)
  const afternoon = peak(hour, 14.75, 7.25)
  const night = peak(hour, 3, 5)
  return {
    cars: (0.88 + 0.48 * rush - 0.5 * night) * (1 - rain * 0.12),
    foot: (0.78 + 0.3 * afternoon + 0.32 * peak(hour, 19, 3.75) - 0.58 * night) * (1 - rain * 0.49),
    beach: (0.22 + 1.4 * afternoon - 0.16 * night) * (1 - rain * 0.89),
  }
}
