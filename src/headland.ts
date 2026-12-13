import type { Kit } from './kit'

const ivory = '#ffdfa8',
  apricot = '#ee9056',
  tile = '#ad503f',
  iron = '#593841',
  glass = '#333041'

// A streamline picture palace. Its tall ribs wrap around the corner above a fan-shaped marquee.
function cinema(k: Kit) {
  const b = k.box.bind(k)
  b(25.7, 7.55, 32.95, 17, 14.9, 17.9, '#ffce91')
  b(34.2, 7.5, 32.95, 0.4, 14.8, 17.9, apricot)
  b(25.7, 15, 32.95, 17.5, 0.35, 18.4, '#fbe3cf')
  for (const x of [17.15, 34.25]) b(x, 15.42, 32.95, 0.24, 0.64, 18.1, ivory)
  for (const z of [23.95, 41.95]) b(25.7, 15.42, z, 17.3, 0.64, 0.24, ivory)
  for (const x of [17.1, 34.5]) {
    b(x, 13.95, 32.95, 0.44, 1.8, 18.1, tile)
    b(x, 14.12, 32.95, 0.51, 1.78, 18.2, '#ff9a6c')
    for (const z of [24.4, 26.1, 36.8, 38.3, 40.8]) {
      b(x, 6.7, z, 0.84, 13.2, 0.53, '#fcac56')
      b(x, 12.8, z, 1, 0.3, 0.71, ivory)
    }
    const face = x === 17.1 ? -1 : 1
    for (let i = 0; i < 4; i++) {
      const z = 27.9 + 2.34 * i
      b(x, 6.55, z, 0.93, 11.1, 2.24, '#c16133')
      for (const y of [1.8, 5.45, 9.1]) {
        const u = x + face * 0.5
        b(u, y, z, 0.14, 2.76, 1.86, glass)
        k.cyl(u, y + 1.36, z, 0.93, 0.93, 0.14, glass, 12, 0, 0, Math.PI / 2)
        b(u + face * 0.1, y, z, 0.12, 2.84, 0.09, '#c78966')
        b(u + face * 0.1, y + 1.24, z, 0.12, 0.085, 1.86, apricot)
        b(u, y - 1.36, z, 0.65, 0.29, 2.07, '#f5ad62')
        if (y === 1.8) continue
        for (let j = 0; j < 7; j++) b(u + face * 0.31, y - 0.88, z - 0.87 + j * 0.29, 0.055, 0.86, 0.05, iron)
        b(u + face * 0.31, y - 0.46, z, 0.07, 0.09, 1.86, iron)
      }
    }
  }
  for (const z of [37.5, 39.5]) {
    b(34.45, 8, z, 0.37, 15.7, 1.82, '#b74842')
    for (let j = 0; j < 6; j++) {
      const u = z - 0.67 + j * 0.26
      b(34.69, 8.2, u, 0.22, 13.5, 0.14, ['#6970aa', '#518696', ivory, '#fca22c', '#fb5151', '#b83d64'][j])
    }
    b(34.75, 8.15, z + 0.94, 0.58, 16.08, 0.34, '#ffc56d')
  }
  b(35, 4.5, 31.55, 2.2, 0.42, 9.6, iron)
  b(35, 4.85, 31.55, 2.29, 0.3, 9.74, '#ffce63')
  k.sign(36.16, 4.73, 31.55, 8.65, 1.02, 'C I N E   L U N A', ivory, '#aa373b', Math.PI / 2)
  for (const z of [27, 36]) k.cyl(35.76, 2.3, z, 0.11, 0.16, 4.43, '#f2c18a')
  for (let j = 0; j < 19; j++) k.glow(36.11, 4.34, 27.05 + j * 0.5, 0.15, 0.15, 0.15, '#ffd17e')
  for (const x of [18.2, 20.8, 23.4, 26, 28.6]) {
    for (let j = 0; j < 4; j++) {
      const y = 2.1 + 3.35 * j
      b(x, y, 41.96, 1.83, 2.02, 0.14, '#81534b')
      b(x, y, 42.05, 1.56, 1.82, 0.08, '#6b7581')
      b(x, y, 42.11, 0.1, 1.86, 0.07, ivory)
      b(x, y - 1, 42.14, 2.02, 0.21, 0.46, ivory)
    }
  }
  for (let i = 0; i < 7; i++) {
    const x = 30.34 + 0.53 * i
    b(x, 7.81, 42.14, 0.54, 15.52, 0.47, i % 2 ? tile : ivory)
    k.glow(x, 8, 42.41, 0.11, 13.43, 0.08, i % 2 ? '#ed6064' : '#ffcf71')
  }
  // Roof parking and the stairwell, with terracotta planting troughs.
  b(20.65, 16.78, 26.1, 6.85, 3.22, 4.25, '#ff9c86')
  b(20.65, 18.47, 26.1, 7.13, 0.25, 4.55, ivory)
  b(22.32, 16.48, 28.26, 1.54, 2.7, 0.12, iron)
  for (let i = 0; i < 6; i++) {
    const z = 25.08 + i * 2.75
    b(30.65, 15.18, z - 1.2, 4.8, 0.025, 0.08, '#c59683')
    if (i === 4) continue
    const c = ['#fff5df', '#d06158', '#24435a', '#49baa1', '', '#bcb6a3'][i]
    b(30.72, 15.67, z, 3.84, 0.59, 1.69, c)
    b(30.53, 16.08, z, 2.42, 0.5, 1.56, '#414658')
    b(30.53, 16.38, z, 1.74, 0.15, 1.62, c)
    for (const x of [29.5, 31.93]) {
      k.cyl(x, 15.51, z, 0.34, 0.34, 1.78, glass, 10, 0, Math.PI / 2)
      for (const d of [-0.56, 0.56]) b(x + 0.74, 15.69, z + d, 0.07, 0.22, 0.35, ivory)
    }
  }
  for (let j = 0; j < 4; j++) {
    const z = 30.65 + j * 3.1
    b(18.5, 15.56, z, 1.82, 0.8, 2.77, tile)
    b(18.5, 15.97, z, 1.94, 0.14, 2.91, apricot)
    for (let i = 0; i < 6; i++) k.palm(18.15 + (i % 2) * 0.7, 16, z - 1 + 0.39 * i, 0.86 + k.rnd())
  }
  for (const z of [25, 39.6]) {
    k.cyl(33.26, 15.78, z, 0.77, 0.57, 1.2, tile)
    k.palm(33.26, 16.34, z, 3.41)
  }
}

// Weathered pump house and maintenance lift on the opposite bank.
function tower(k: Kit) {
  const b = k.box.bind(k)
  b(74.5, -2.95, 45, 13.1, 6.1, 20, '#ce8167')
  b(74.5, 0.14, 45, 13.2, 0.2, 20.18, '#ecc393')
  b(74, 11.87, 40.5, 8, 23.26, 9, '#e6c489')
  b(74, 23.53, 40.5, 8.25, 0.22, 9.3, ivory)
  for (const x of [70, 78]) {
    b(x, 23.97, 40.5, 0.22, 0.84, 9.12, ivory)
    for (const z of [36.25, 40.55, 44.73]) b(x, 11.96, z, 0.42, 23.32, 0.49, '#ffe3a3')
  }
  for (const z of [36, 45]) {
    b(74, 23.97, z, 8.16, 0.84, 0.22, ivory)
    b(74, 11.96, z, 0.44, 23.32, 0.45, '#ffe4ab')
    for (let j = 0; j < 7; j++) {
      const y = 2.23 + j * 3.18
      for (const x of [71.95, 75.97]) {
        b(x, y, z, 2.47, 1.69, 0.18, '#62625b')
        b(x, y - 0.91, z, 2.68, 0.14, 0.52, ivory)
        b(x, y + 0.34, z, 2.46, 0.08, 0.27, ivory)
        b(x, y, z, 0.1, 1.74, 0.25, ivory)
      }
      for (const u of [38.23, 42.6]) {
        b(78, y, u, 0.17, 2.04, 1.48, '#574847')
        b(78, y - 1.06, u, 0.58, 0.16, 1.67, '#c58b63')
        b(78, y, u, 0.24, 2.03, 0.12, '#daa167')
      }
    }
  }
  for (const x of [77.55, 77.93]) k.cyl(x, 11.89, 45.35, 0.14, 0.14, 23.8, '#913c34')
  for (let j = 0; j < 7; j++) {
    const y = 1.2 + 3.18 * j
    b(78.74, y, 42.6, 1.45, 0.14, 3.06, iron)
    b(79.45, y + 0.92, 42.6, 0.07, 0.07, 3.06, iron)
    for (let i = 0; i <= 6; i++) b(79.45, y + 0.46, 41.1 + i * 0.5, 0.05, 0.92, 0.05, iron)
    k.rod(78.8, y, 41.1, 78.8, y + 3.18, 44.1, 0.14, iron)
  }
  b(75.78, 25.21, 38.7, 4.42, 3.21, 4.97, '#efd298')
  b(75.78, 26.92, 38.7, 4.75, 0.24, 5.32, ivory)
  b(75.1, 24.97, 41.24, 1.65, 2.67, 0.12, iron)
  for (const z of [38, 40.7, 43.4]) {
    b(71.64, 24.13, z, 1.43, 1.01, 2.12, '#bd5247')
    k.cyl(71.64, 24.67, z, 0.51, 0.51, 0.1, iron)
  }
  k.cyl(75.64, 27.54, 38.7, 1.93, 1.66, 1.01, '#f4a592', 16)
  k.cyl(75.64, 28.07, 38.7, 2.09, 2.09, 0.17, ivory, 16)
  k.cyl(75.64, 28.19, 38.7, 1.72, 1.72, 0.1, '#80c7ba', 16)
  k.rod(77.86, 26.98, 36.7, 77.86, 30.67, 36.7, 0.056, iron)
  k.glow(77.86, 30.68, 36.7, 0.23, 0.26, 0.23, '#ff674e')
}

export function headland(k: Kit): void {
  cinema(k)
  tower(k)
  k.box(31.5, -2.95, 42.25, 10.6, 6.1, 39.5, '#e9967b')
  k.box(36.72, 0.22, 42.25, 0.33, 0.36, 39.5, ivory)
  k.box(31.5, 0.22, 22.57, 10.6, 0.36, 0.34, ivory)
  const greens = ['#355536', '#52713d', '#47623c', '#718545', '#305942', '#414e35']
  // A loose canopy of branches, sprays of fine fronds and low, irregular undergrowth.
  function grove(x: number, z: number, h: number) {
    k.rod(x, 0.1, z, x + 0.33, h * 0.76, z, h * 0.037, '#714138')
    for (let j = 0; j < 5; j++) {
      const r = h * (0.14 + k.rnd() * 0.18)
      const u = x + Math.sin(j * 2.4) * r
      const v = z + Math.cos(j * 2.4) * r
      const y = h - 0.72 * r + k.rnd() * 0.97
      k.rod(x, h * 0.44, z, u, y, v, 0.095, '#72573c')
      for (let i = 0; i < 6; i++) {
        const d = h * (0.1 + 0.08 * k.rnd())
        k.ball(
          u + d * Math.sin(i * 2.4),
          y + k.rnd() * d,
          v + d * Math.cos(i * 2.4),
          d,
          d * 1.27,
          d,
          greens[Math.floor(k.rnd() * greens.length)],
        )
      }
      k.palm(u, y - 1.64, v, 2.08 + k.rnd() * 1.14)
    }
  }
  function thicket(x: number, z: number, w: number, d: number, n: number) {
    k.box(x, 0.26, z, w, 0.1, d, '#586035')
    for (let i = 0; i < n; i++) {
      const u = x + (k.rnd() - 0.5) * w
      const v = z + (k.rnd() - 0.5) * d
      if (i % 6 === 0) grove(u, v, 4.6 + 4.3 * k.rnd())
      else if (i % 6 === 1) k.palm(u, 0.25, v, 5.8 + k.rnd() * 6.4)
      else {
        const r = 1.06 + k.rnd() * 1.1
        k.ball(u, 0.66, v, r, r, r, greens[i % 6])
        k.palm(u, 0.27, v, 1.8 + k.rnd() * 2.17)
      }
    }
  }
  thicket(12.2, 32.8, 6, 19.3, 32)
  thicket(32.8, 52, 3.1, 18, 24)
  thicket(17.5, 87, 15.5, 49.4, 111)
  thicket(74.45, 50.63, 9.5, 8.6, 32)
  for (const z of [25.6, 29.4, 35.4, 41.6]) k.palm(35.4, 0.19, z, 9 + k.rnd() * 5)
}

// The ferry channel occupies x=42 to 48. Keep the wall and rocks close to each bank.
export function tidalWall(k: Kit) {
  for (const [x, direction, start, end] of [
    [36.8, 1, 22.65, 62],
    [67.95, -1, 35, 55],
  ]) {
    const slate = ['#786a7a', '#786268', '#524e62', '#996956', '#635565', '#4e4b54']
    const stone = ['#ca806e', '#bd7360', '#e79987', '#d88269', '#dc8f72']
    const leaf = ['#706c3d', '#447058', '#69843d', '#355639', '#35463a']
    for (let row = 0; row < 7; row++) {
      let z = start
      while (z < end - 0.04) {
        const size = Math.min(end - z, 1.3 + k.rnd() * 1.72)
        k.box(
          x + direction * 0.08,
          -0.35 - row * 0.692,
          z + size * 0.5,
          0.19 + k.rnd() * 0.09,
          0.677,
          size - 0.035,
          row < 5 ? stone[Math.floor(k.rnd() * 5)] : slate[Math.floor(k.rnd() * 6)],
        )
        z += size
      }
    }
    for (let z = start; z < end; z += 0.36) {
      const r = 0.3 + k.rnd() * 0.7
      k.ball(
        x + direction * (0.36 + k.rnd() * 0.59),
        -4.7 + k.rnd() * 0.44,
        z,
        r * 0.97,
        r * 1.18,
        r,
        slate[Math.floor(k.rnd() * 6)],
      )
      if (k.rnd() > 0.89) k.palm(x + direction * 0.37, -4.31, z, 2 + k.rnd() * 2.89)
      if (k.rnd() < 0.53) continue
      const length = 1.2 + 1.41 * Math.sin(z * 0.29) + k.rnd() * 1.4
      for (let i = 0; i < length; i += 0.34) {
        const v = (length - i) / length
        k.ball(
          x + direction * (0.29 + 0.07 * k.rnd()),
          0.16 - i,
          z + 0.18 * Math.sin(i * 2.1),
          0.22 + v * 0.32,
          0.29 + 0.16 * v,
          0.13 + 0.46 * v,
          leaf[Math.floor(k.rnd() * 5)],
        )
      }
    }
    for (let z = start + 0.46; z < end; z += 5.15) {
      k.cyl(x + direction * 0.41, -2.46, z, 0.22, 0.287, 5.68, '#754645', 9)
      k.cyl(x + direction * 0.41, 0.41, z, 0.24, 0.245, 0.29, '#e8bf97', 9)
      for (let i = 0; i < 3; i++) k.cyl(x + direction * 0.41, -1.53 * i, z, 0.279, 0.277, 0.13, '#29384b', 9)
    }
  }
}
