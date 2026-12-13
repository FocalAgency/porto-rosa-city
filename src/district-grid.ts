// The original postcard takes exactly three seafront lots. Everything beyond
// it lives on a regular grid, so crossing a boundary never changes the layout.
export const width = 295 / 3
export const depth = 96
export function variantAt(col: number, row: number) {
  const diagonal = Math.floor(col / 2)
  const hash = Math.imul(diagonal ^ Math.imul(row, 0x63d83595), 0x45d9f3b)
  return (((hash ^ (hash >>> 16)) & 3) << 1) | ((row + col) & 1)
}

export interface Tile {
  col: number
  row: number
  x: number
  z: number
}
// The horizontal and depth axes of the camera define an oriented rectangle.
// Intersect all four separating axes. Padding covers shadow casters and
// balconies on the adjoining street even as the camera turns.
export function visibleTiles(
  x: number,
  z: number,
  shift: number,
  halfW: number,
  halfD: number,
  s: number,
  c: number,
) {
  if (![x, z, shift, halfW, halfD, s, c].every(Number.isFinite)) return []
  x += shift * s
  z += shift * c
  const absS = Math.abs(s),
    absC = Math.abs(c)
  const dx = halfW * absC + halfD * absS,
    dz = halfD * absC + halfW * absS
  const firstCol = Math.floor((x - dx + 150) / width),
    lastCol = Math.floor((x + dx + 150) / width)
  const firstRow = Math.max(0, 1 + Math.floor((z - dz - 115) / depth)),
    lastRow = Math.max(0, 1 + Math.floor((z + dz - 115) / depth))
  const result: Tile[] = []
  for (let row = firstRow; row <= lastRow; row++) {
    const top = row === 0 ? -90 : 115 + (row - 1) * depth
    const half = row === 0 ? 102.5 : depth / 2
    const b = top + half - z
    if (Math.abs(b) > dz + half) continue
    for (let col = firstCol; col <= lastCol; col++) {
      if (row === 0 && col >= 0 && col < 3) continue
      const left = col * width - 150
      const a = left + width / 2 - x
      if (Math.abs(a * c - b * s) > halfW + width * 0.5 * absC + half * absS) continue
      if (Math.abs(a * s + b * c) > halfD + width * 0.5 * absS + half * absC) continue
      result.push({ col, row, x: left, z: top })
    }
  }
  return result
}

// The curb opposite the parked cars carries local traffic. Each street uses
// global offsets so its cars retain their colour as they enter the next block.
export function localTraffic(
  tiles: Tile[],
  time: number,
  density: number,
  emit: (x: number, z: number, east: boolean, pink: boolean) => void,
) {
  const spacing = width / 2
  for (const tile of tiles) {
    if (!tile.row) continue
    for (let lane = 0; lane < 3; lane++) {
      const east = lane === 1,
        road = (tile.row - 1) * 3 + lane
      const direction = east ? 1 : -1
      const z = tile.z + 4 + lane * 32 + 1.8 * direction
      const phase = ((road * 37.19) % width) + direction * time * (4.6 + (road % 5) * 0.41)
      const first = tile.col * 2 + Math.ceil((-150 - phase) / spacing)
      for (let i = first; i < first + 2; i++) {
        const hash = Math.imul(i + road * 67, 0x5bd1e995) >>> 0
        if ((hash & 1023) / 1024 >= density) continue
        emit(phase + i * spacing, z, east, (hash & 0x40000000) !== 0)
      }
    }
  }
}
