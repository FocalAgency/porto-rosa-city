import { type Tile, width } from './district-grid.ts'
import { shore } from './ocean.ts'

export const gardenPath = (x: number) => -53 + 1.24 * Math.cos(x * 0.32) + 0.46 * Math.sin(x * 0.58)

type Ground = (along: number, across: number) => [number, number, number]
type Emit = (x: number, y: number, z: number, yaw: number, phase: number, outfit: number, cycle: number) => void

// Two lanes joined by semicircles. Map the loop onto each path so visitors
// face the bend and return on the other side without teleporting.
function walk(start: number, end: number, radius: number, count: number, speed: number, ground: Ground) {
  const span = end - start,
    half = span + radius * Math.PI
  function point(distance: number) {
    const s = distance % half
    const direction = distance % (2 * half) < half ? 1 : -1
    const angle = Math.max(0, s - span) / radius
    const u = Math.min(s, span) + radius * Math.sin(angle)
    return ground(direction > 0 ? start + u : end - u, direction * radius * Math.cos(angle))
  }
  return (time: number, density: number, emit: Emit, seed: number, offset = 0) => {
    for (let i = 0; i < count; i++) {
      const id = i + seed
      if ((id * 0.618) % 1 >= density) continue
      const distance = speed * time + ((i + 0.5 + 0.19 * Math.sin(id * 7.7)) * 2 * half) / count
      const [x, y, z] = point(distance)
      const [nextX, , nextZ] = point(distance + 0.025)
      const stride = Math.sin(speed * time * 5.35 + id * 3.81)
      emit(
        x + offset,
        y + 0.03 * stride * stride,
        z,
        Math.atan2(z - nextZ, nextX - x),
        stride * 0.45,
        id,
        (speed * time) / 1.18 + id * 0.61,
      )
    }
  }
}

const sand: Ground = (x, lane) => {
  const gap = 2.45 + lane
  // Interpolate the same wet-sand slope as beachProfile in coast.ts.
  return [x, -3.15 - ((4 - gap) * 1.47) / 3.18, shore(x) + gap]
}
const beach = walk(-9.5, 30, 0.56, 18, 1.05, sand)
const eastBeach = walk(38, 68, 0.56, 10, 0.96, sand)
const gardens = walk(-18.5, 0, 0.39, 10, 1.1, (x, lane) => {
  const fountain = Math.max(0, 1 - ((x + 9) / 2.8) ** 2)
  return [x, 0.025, gardenPath(x) + lane - 0.26 * fountain ** 2]
})
const pier = walk(-97, -62.6, 0.74, 15, 1.17, (z, lane) => [34 - lane, -3.0365, z])
const landing = walk(29, 77, 0.42, 8, 1.09, (x, lane) => [x, 0.11, 108.92 + lane])
// PALMA's upper terrace, between the flower boxes and the parasol.
const palma = walk(-48.05, -40.85, 0.45, 1, 0.84, (x, lane) => [x, 21.95, -13.38 + lane])
const promenade = walk(1, width - 1, 0.42, 12, 1.13, (x, lane) => [x, 0.026, -53 + lane])

export function coastalWalkers(time: number, density: number, tiles: Tile[], emit: Emit, beachDensity = density) {
  beach(time, beachDensity, emit, 0)
  eastBeach(time, beachDensity, emit, 18)
  gardens(time, density, emit, 28)
  pier(time, density, emit, 38)
  landing(time, density, emit, 53)
  palma(time, density, emit, 62)
  for (const tile of tiles) {
    if (tile.row !== 0) continue
    const seed = Math.abs(2 * tile.col + 1)
    promenade(time + ((seed * 7.3) % width), density, emit, 63 + seed * 12, tile.x)
  }
}
