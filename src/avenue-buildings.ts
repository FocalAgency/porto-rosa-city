import type { Kit } from './kit'

const cream = '#fff0d0',
  ink = '#283550',
  coral = '#ff5562',
  gold = '#ffbc38',
  pinkSorbet = '#e989a8',
  aqua = '#27c5bc'
const facades = [
  ['#65d1c0', '#ffddaa', '#176787', 'RIVA'],
  ['#ef982c', '#ffe16c', '#394169', 'ORO'],
  ['#ff7cb1', '#8be1d9', '#295374', 'IRIS'],
  ['#f8645a', '#ffce59', '#54274c', 'CINE LUNA'],
  ['#80c6db', '#fff2df', '#27658a', 'MAREA'],
  ['#ffad86', '#ef445d', '#325978', 'GELATI'],
  ['#8b99de', '#fed1cf', '#3b4670', 'PERLA'],
  ['#d26d50', '#ffce97', '#3e3b54', 'FORNO'],
  ['#ffcd72', '#fa6749', '#275568', 'MERCATO'],
  ['#e1d1fa', '#6a5eab', '#4b4177', 'STELLA'],
]
const tiles = ['#efad8b', '#facb94', '#a4babd', '#f8d6c5', '#e79585', '#adaace']
const sides = [-1, 1]

// Full-depth floor slabs and through-building mullions give all four sides
// their own details while sharing instances across opposite façades.
export function buildLot(
  k: Kit,
  x: number,
  z: number,
  w: number,
  d: number,
  style: number,
  coastal: boolean,
): void {
  const type = style % facades.length
  // Mix shop colours independently of the footprint and balcony design.
  const alternate = Math.floor(style / 10)
  const palette = alternate % 3 === 1 ? (type + 3 + (alternate % 7)) % facades.length : type
  const [base, rail, glass] = facades[palette]
  const name = facades[type][3]
  const plaster = k.rnd() < 0.22 ? facades[Math.floor(k.rnd() * facades.length)][0] : base
  const roof = tiles[Math.floor(k.rnd() * tiles.length)]
  const low = type === 3 || type === 5 || type === 8
  const floors = low
    ? 3 + Math.floor(k.rnd() * 2)
    : (type === 4 || type === 1 ? 6 : 4) + Math.floor(k.rnd() * (coastal ? 3 : 6))
  const slab = 2.96 + (alternate % 5) * 0.075,
    top = floors * slab
  const W = w - 1.94,
    D = d - 1.94
  const box = (dx: number, y: number, dz: number, a: number, h: number, b: number, c: string) =>
    k.box(x + dx, 0.12 + y, z + dz, a, h, b, c)
  const glow = (dx: number, y: number, dz: number, a: number, h: number, b: number, c: string) =>
    k.glow(x + dx, 0.12 + y, z + dz, a, h, b, c)
  const disk = (dx: number, y: number, dz: number, r: number, h: number, c: string) =>
    k.cyl(x + dx, 0.12 + y, z + dz, r, r, h, c, 12)
  const face = coastal ? (z > 0 ? -1 : 1) : style % 4 < 2 ? 1 : -1
  const lit = k.rnd() < 0.5 ? '#fbcfa0' : '#9bcfe5'
  const signed = type === 3 || k.rnd() < 0.23
  const corner = type === 0
  const office = type === 4
  const hotel = type === 2
  const deco = type === 1

  // Glass shopfronts and arcades, capped by a contrasting projecting canopy.
  box(0, 1.5, 0, W - 0.44, 3, D - 0.44, ink)
  box(0, 0.22, 0, W, 0.44, D, plaster)
  for (const sign of sides) {
    box(sign * (W * 0.5 - 0.22), 1.55, 0, 0.47, slab, D, plaster)
    box(0, 1.55, sign * (D * 0.5 - 0.22), W - 0.07, slab, 0.47, plaster)
    // Shop windows between the corner piers.
    glow(0, 1.56, sign * D * 0.5, W - 1.15, 2.05, 0.06, glass)
    glow(sign * W * 0.5, 1.56, 0, 0.06, 2.05, D - 1.15, glass)
    for (const a of sides) {
      box(a * 1.04, 1.43, sign * (D * 0.5 + 0.05), 0.15, 2.86, 0.22, cream)
      box(sign * (W * 0.5 + 0.05), 1.47, a * D * 0.23, 0.23, 2.94, 0.23, cream)
    }
    box(0, 1.34, sign * (D * 0.5 + 0.063), 1.92, 2.68, 0.13, ink)
    box(0, 1.34, sign * (D * 0.5 + 0.136), 0.074, 2.68, 0.044, rail)
  }
  box(0, 2.95, 0, W + 1.29, 0.23, D + 1.29, cream)
  box(0, 3.13, 0, W + 1.16, 0.18, D + 1.16, rail)
  // Keep the pavement clear. Inside each bay, a painted display sits
  // between the mullions and under the lip of the shop canopy.
  const street = face * (D * 0.5 + 0.071)
  const food = type === 5 || type === 7 || type === 8
  for (const s of sides) {
    const display = s * (W * 0.25 + 0.24)
    box(display, 2.37, street, W * 0.5 - 1.42, 0.14, 0.135, cream)
    box(display, 1.51, street, 0.067, 1.87, 0.127, rail)
    box(s * 0.166, 1.26, street + face * 0.11, 0.055, 0.51, 0.088, gold)
    if (food) {
      box(display, 0.73, street + face * 0.068, W * 0.5 - 1.43, 0.46, 0.222, '#a7594e')
      for (let j = -1; j <= 1; j++)
        k.ball(
          x + display + 0.63 * j,
          1.15,
          z + street + 0.123 * face,
          0.279,
          0.229,
          0.167,
          type === 7
            ? '#e5934e'
            : type === 5
              ? [pinkSorbet, cream, '#68cca8'][j + 1]
              : j === 0
                ? '#80a24c'
                : coral,
        )
    }
  }
  if ((food || hotel) && !signed) {
    const span = Math.min(W * 0.61, 5.33)
    box(0, 3.37, street + 0.445 * face, span + 0.18, 0.918, 0.224, ink)
    k.sign(x, 3.49, z + street + 0.571 * face, span, 0.79, name, cream, ink, face > 0 ? 0 : Math.PI)
  }
  if (type === 5 || type === 8) {
    for (const sign of sides) {
      const n = 13,
        strip = (W + 0.68) / n
      for (let j = 0; j < n; j++)
        k.box(
          x + (j - 6) * strip,
          2.67,
          z + sign * (D / 2 + 0.49),
          strip,
          0.17,
          0.96,
          j % 2 ? cream : rail,
          0,
          0.31 * sign,
        )
    }
  }

  // A smaller, receding upper tier gives the hotel and the Deco tower their silhouette.
  const split = hotel ? floors - 2 : deco ? floors - 1 : floors
  const setback = hotel ? 1.75 : deco ? 1.27 : 0
  const towerW = W - 2 * setback,
    towerD = D - 2 * setback
  for (const [start, end, a, b] of [
    [1, split, W, D],
    [split, floors, towerW, towerD],
  ]) {
    if (start === end) continue
    const mid = (end + start) * slab * 0.5,
      height = (end - start) * slab
    box(0, mid, 0, a, height, b, glass)
    // Stone vertical ribs give narrow windows to the brickwork and wider panes to the offices.
    const nx = office ? 6 : type === 7 ? 5 : 4,
      nz = office ? 5 : type === 7 ? 5 : 3
    const rib = office ? 0.11 : deco ? 0.47 : type === 7 ? 1.08 : type === 9 ? 0.74 : 0.24
    for (let j = 0; j <= nx; j++) {
      const dx = (j / nx - 0.5) * (a - rib)
      if (j === 0 || j === nx) {
        // Corner piers stop at the first pane on the return wall.
        for (const sign of sides) {
          box(dx, mid, sign * (b - rib) * 0.5, rib + 0.06, height, rib + 0.14, plaster)
          if (deco) box(dx, mid + 0.31, sign * (b - rib) * 0.5, 0.15, height + 0.75, rib + 0.43, rail)
        }
        continue
      }
      box(dx, mid, 0, rib, height, b + 0.14, plaster)
      if (deco) box(dx, mid + 0.31, 0, 0.15, height + 0.75, b + 0.43, rail)
    }
    for (let j = 1; j < nz; j++) {
      const dz = (j / nz - 0.5) * (b - rib)
      box(0, mid, dz, a + 0.15, height, rib, plaster)
      if (deco) box(0, mid + 0.31, dz, a + 0.44, height + 0.75, 0.14, rail)
    }

    // Split wide panes on the long elevation, including illuminated windows.
    if ((b - rib) / nz > 3.66) {
      for (let j = 0; j < nz; j++) {
        const dz = ((j + 0.5) / nz - 0.5) * (b - rib)
        box(0, mid, dz, a + 0.13, height, 0.11, ink)
      }
    }

    for (let floor = start; floor < end; floor++) {
      const bottom = floor * slab
      const shade = office ? 0.3 : deco ? 0.76 : type === 7 ? 1.19 : 0.9
      box(0, bottom + shade * 0.47, 0, a + 0.18, shade, b + 0.18, plaster)
      if (!deco && !office) box(0, bottom + shade, 0, a + 0.33, 0.117, b + 0.33, cream)
      // Small room-by-room light patches keep the evening windows staggered.
      for (const sign of sides) {
        const u = Math.floor(k.rnd() * nx),
          v = Math.floor(k.rnd() * nz)
        const dw = (a - rib) / nx,
          dd = (b - rib) / nz
        const cy = bottom + shade + (slab - shade) * 0.5
        if (k.rnd() < 0.83)
          glow((u + 0.5 - nx * 0.5) * dw, cy, sign * b * 0.5, dw - rib - 0.08, slab - shade - 0.34, 0.075, lit)
        if (k.rnd() < 0.82)
          glow(sign * a * 0.5, cy, (v + 0.5 - nz * 0.5) * dd, 0.075, slab - shade - 0.34, dd - rib - 0.08, lit)
      }
      if (hotel || type === 6) {
        const span = hotel ? a * 0.88 : a * 0.55
        for (const sign of sides) {
          const u = hotel ? 0 : (floor % 2 ? 1 : -1) * a * 0.19
          box(u, bottom + 0.04, sign * (b / 2 + 0.38), span, 0.16, 0.97, cream)
          box(u, bottom + 0.57, sign * (b / 2 + 0.81), span, 0.76, 0.125, rail)
          box(u, bottom + 0.99, sign * (b / 2 + 0.81), span, 0.09, 0.175, cream)
          for (const side of sides)
            box(u + side * (span * 0.5 - 0.09), bottom + 0.55, sign * (b / 2 + 0.41), 0.16, 0.83, 0.79, rail)
          if ((style + floor + sign) % 3 === 0) {
            const cx = u + sign * span * 0.29,
              cz = sign * (b / 2 + 0.628)
            box(cx, bottom + 1.02, cz, 1.15, 0.29, 0.39, '#bc5f4f')
            k.ball(x + cx, bottom + 1.31, z + cz, 0.65, 0.37, 0.32, '#659a5c')
          }
        }
      }
      if (office) box(0, bottom + 2.64, 0, a + 0.04, 0.47, b + 0.04, '#58abc1')
      // A few half-drawn fabric blinds and sun hoods break up the window grid.
      if (!hotel && type !== 6 && (floor + alternate) % 2 === 0) {
        const side = (floor + style) % 3 === 1 ? -1 : 1
        const pane = (a - rib) / nx
        const u = (0.5 + ((floor + alternate) % nx) - nx * 0.5) * pane
        const drop = 0.31 + 0.13 * ((floor + style) % 6)
        box(
          u,
          bottom + slab - 0.18 - drop * 0.5,
          side * (b / 2 + 0.078),
          pane - rib - 0.053,
          drop,
          0.071,
          office ? '#92bece' : (floor + type) % 3 ? cream : rail,
        )
        if (!office) box(u, bottom + slab - 0.165, side * (b / 2 + 0.23), pane - rib + 0.28, 0.103, 0.648, rail)
        const v = ((((style + floor) % nz) + 0.5) / nz - 0.5) * (b - rib)
        box(side * (a / 2 + 0.093), bottom + slab - 0.36, v, 0.112, 0.58, (b - rib) / nz - rib - 0.064, cream)
      }
      if (corner) {
        for (const sign of sides) {
          const u = sign * (a / 2 - 1.19),
            v = sign * (b / 2 - 1.19)
          disk(u, bottom + 1.57, v, 1.92, slab, glass)
          disk(u, bottom + 0.41, v, 2.03, 0.83, plaster)
          disk(u, bottom + 0.9, v, 2.09, 0.14, rail)
        }
      }
    }
    box(0, end * slab, 0, a + 0.73, 0.27, b + 0.73, cream)
    box(0, end * slab - 0.26, 0, a + 0.43, 0.32, b + 0.43, rail)
  }
  box(0, top + 0.14, 0, towerW, 0.18, towerD, roof)
  // Full-height features give each block a recognizable profile at street
  // level. These add no extra materials or draw calls to the sliding grid.
  if (type === 7) {
    // A wrought-iron escape on the narrow brick tenements.
    const u = W * 0.19,
      v = face * (D / 2 + 0.45)
    for (let i = 1; i < floors; i++) {
      const h = i * slab
      box(u, h, v, 3.74, 0.14, 0.87, ink)
      box(u, h + 0.92, v + face * 0.398, 3.76, 0.083, 0.11, ink)
      for (const sign of sides) box(u + sign * 1.72, h + 0.49, v + face * 0.397, 0.083, 0.87, 0.092, ink)
      if (i === floors - 1) continue
      const slope = i % 2 ? 1 : -1
      k.box(
        x + u,
        0.12 + h + slab * 0.5,
        z + v,
        Math.hypot(3.23, slab),
        0.136,
        0.53,
        ink,
        0,
        0,
        slope * Math.atan2(slab, 3.23),
      )
    }
  } else if (office) {
    // Vertical ceramic sun fins catching the light on alternating returns.
    for (let j = -2; j <= 2; j++) {
      const u = face * (W * 0.5 + 0.23)
      k.box(x + u, (top + 3) / 2 + 0.12, z + j * D * 0.145, 0.84, top - 3, 0.115, j % 2 ? rail : cream, 0.37)
    }
    for (const s of sides) glow(s * W * 0.452, (top + 3) / 2, face * (D * 0.5 + 0.122), 0.098, top - 3, 0.11, rail)
  } else if (hotel || type === 6) {
    const u = face * (W / 2 + 0.36),
      v = D * 0.26
    const rise = slab * split - 3.36
    box(u, 3.29 + rise / 2, v, 0.65, rise, 0.64, ink)
    for (const s of sides) glow(u + s * 0.243, 3.32 + rise / 2, v + 0.334, 0.068, rise, 0.09, rail)
    const count = Math.min(10, Math.floor(rise * 0.9))
    for (let i = 0; i < count; i++)
      glow(u, 3.78 + (i * (rise - 0.51)) / count, v + 0.34, 0.285, 0.16, 0.092, cream)
  } else if (type === 8 || type === 5) {
    for (const s of sides) {
      const v = s * (D / 2 + 0.948)
      for (let j = -6; j <= 6; j++) {
        const span = (W + 0.68) / 13
        box(span * j, 2.332, v, span, 0.222, 0.103, j % 2 ? cream : rail)
      }
    }
  }
  for (const sign of sides) {
    box(0, top + 0.412, sign * (towerD * 0.5 - 0.04), towerW, 0.44, 0.18, plaster)
    box(sign * (towerW * 0.5 - 0.04), top + 0.416, 0, 0.18, 0.44, towerD - 0.31, plaster)
    if (corner) disk(sign * (W / 2 - 1.19), top, sign * (D / 2 - 1.19), 2.04, 0.45, cream)
  }

  // Raised cinema blade, neon bands and a three-sided marquee.
  if (type === 3) {
    const dz = face * (D * 0.5 + 0.16)
    box(0, top * 0.5 + 1.94, dz, W * 0.3, top - 1, 0.63, plaster)
    for (let i = -2; i <= 2; i++)
      glow(i * 0.46, top * 0.5 + 2.81, dz + face * 0.37, 0.22, top - 1.8 - Math.abs(i) * 1.15, 0.17, rail)
    box(0, 3.97, dz, W * 0.88, 1.96, 1.43, ink)
    for (const h of [3.08, 4.89]) glow(0, h, dz, W * 0.9, 0.14, 1.49, rail)
  }
  if (signed) {
    const marquee = type === 3
    const height = marquee ? 3.97 : 3.38
    const width = marquee ? W * 0.8 : W * 0.59
    const depth = face * (D * 0.5 + (marquee ? 0.89 : 0.77))
    if (!marquee) box(0, height, depth - face * 0.09, width + 0.16, 1.19, 0.18, ink)
    k.sign(
      x,
      height + 0.12,
      z + depth + face * 0.014,
      width,
      marquee ? 1.45 : 1.08,
      name,
      cream,
      ink,
      face === 1 ? 0 : Math.PI,
    )
  }

  // Independent roof uses break up the skyline when viewed from above.
  const u = towerW * 0.26,
    v = towerD * 0.24
  if (signed && !corner && !hotel && !deco && type !== 3 && alternate % 3 !== 0) {
    const length = towerW * 0.78
    const front = face * (towerD / 2 - 0.31)
    box(0, top + 1.96, front, length, 1.74, 0.18, ink)
    for (const side of sides) {
      box(side * length * 0.39, top + 0.81, front, 0.13, 1.37, 0.15, ink)
      glow(0, top + 1.96 + side * 0.865, front, length + 0.13, 0.095, 0.21, rail)
    }
    k.sign(
      x,
      top + 2.08,
      z + front + 0.11 * face,
      length - 0.16,
      1.57,
      name,
      cream,
      alternate % 2 ? '#c33350' : '#185e79',
      face > 0 ? 0 : Math.PI,
    )
  }
  if ((hotel || corner) && style % 7 < 4) {
    box(0, top + 0.35, 0, towerW * 0.74, 0.32, towerD * 0.55, cream)
    box(0, top + 0.517, 0, towerW * 0.74 - 0.43, 0.06, towerD * 0.55 - 0.43, aqua)
    for (let j = -2; j <= 2; j++)
      box(towerW * j * 0.128, top + 0.556, 0.36 * Math.sin(7 * j + style), towerW * 0.077, 0.016, 0.095, '#9de8ca')
    for (const sign of sides) {
      const dz = sign * towerD * 0.366
      const railX = towerW * 0.37 - 0.15,
        railZ = sign * 0.28
      disk(railX, top + 0.79, railZ, 0.044, 0.58, cream)
      disk(railX - 0.36, top + 0.79, railZ, 0.044, 0.58, cream)
      box(railX - 0.18, top + 1.09, railZ, 0.45, 0.07, 0.074, cream)
      disk(-u * sign, top + 1.17, dz, 0.055, 1.9, ink)
      k.cyl(x - u * sign, top + 2.34, z + dz, 0.15, 1, 0.43, sign > 0 ? coral : gold, 12)
      for (const offset of [-0.36, 0.36]) {
        box(u * sign + offset, top + 0.4, dz, 0.57, 0.32, 1.09, cream)
        box(u * sign + offset, top + 0.595, dz + 0.14 * sign, 0.41, 0.079, 0.7, sign > 0 ? coral : gold)
      }
    }
  } else if (corner || hotel) {
    // A small covered garden lounge above the balconies.
    box(0, top + 0.34, 0, towerW * 0.86, 0.23, towerD * 0.75, '#dc946f')
    for (const sign of sides) {
      for (const side of sides) disk(sign * u, top + 1.73, side * v, 0.1, 2.68, ink)
      box(0, top + 0.67, sign * v, towerW * 0.44, 0.43, 0.81, cream)
      box(0, top + 1, sign * (v + 0.29), towerW * 0.44, 0.56, 0.18, rail)
      for (let i = -2; i <= 2; i++)
        k.ball(
          x + sign * towerW * 0.38,
          top + 0.89,
          z + i * towerD * 0.14,
          0.45,
          0.73 + 0.11 * i,
          0.55,
          i % 2 ? '#509269' : '#81a851',
        )
    }
    for (let i = -4; i <= 4; i++)
      box(towerW * i * 0.077, top + 3.14, 0, towerW * 0.072, 0.16, towerD * 0.64, i % 2 ? cream : rail)
  } else if (deco && alternate % 2 === 0) {
    // Stepped drum and copper lantern above the cornice.
    const radius = Math.min(towerW, towerD) * 0.33
    disk(0, top + 1.34, 0, radius, 2.21, glass)
    for (const y of [0.42, 2.44]) disk(0, top + y, 0, radius + 0.15, 0.27, cream)
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6
      box(radius * Math.sin(angle), top + 1.45, radius * Math.cos(angle), 0.2, 2, 0.2, rail)
    }
    disk(0, top + 2.8, 0, radius * 0.68, 0.62, plaster)
    glow(0, top + 3.59, 0, radius * 0.85, 1.1, radius * 0.85, '#ffce8e')
    k.cyl(x, top + 4.96, z, 0.095, radius * 0.88, 1.68, '#308c8a', 12)
    disk(0, top + 6.26, 0, 0.072, 1.05, ink)
    k.ball(x, top + 6.92, z, 0.21, 0.28, 0.21, gold)
  } else if (deco || office) {
    const rise = deco ? 3.68 : 2.18
    box(0, top + rise * 0.5, 0, towerW * 0.61, rise, towerD * 0.54, plaster)
    box(0, top + rise - 0.8, 0, towerW * 0.62, 0.87, towerD * 0.55, glass)
    box(0, top + rise + 0.12, 0, towerW * 0.66, 0.24, towerD * 0.59, cream)
    if (deco) box(0, top + rise + 0.73, 0, towerW * 0.41, 1.1, towerD * 0.36, rail)
    if (office && alternate % 2) {
      for (const dx of sides)
        for (let j = -1; j <= 1; j++) {
          k.box(
            x + dx * towerW * 0.152,
            top + rise + 0.638,
            z + j * towerD * 0.153,
            towerW * 0.265,
            0.12,
            towerD * 0.144,
            j % 2 ? '#29486e' : '#31547c',
            0,
            0.25,
          )
        }
      for (const dz of sides) box(0, top + rise + 0.34, dz * towerD * 0.177, towerW * 0.56, 0.27, 0.116, ink)
    }
    for (const sign of sides) {
      const dz = sign * towerD * 0.385
      for (const side of sides) {
        const dx = side * towerW * 0.265
        box(dx, top + 0.63, dz, 1.79, 0.86, 1.39, '#acb7c6')
        disk(dx, top + 1.09, dz, 0.57, 0.14, ink)
        disk(dx, top + 1.19, dz, 0.24, 0.095, '#88929b')
      }
      if (office) glow(sign * towerW * 0.32, top + rise + 0.12, 0, 0.14, 0.26, towerD * 0.6, aqua)
    }
    disk(0, top + rise + 2.45, 0, 0.077, 4.6, ink)
    glow(0, top + rise + 4.76, 0, 0.22, 0.23, 0.22, coral)
  } else {
    box(-u, top + 1.49, -v, towerW * 0.36, 2.56, towerD * 0.36, plaster)
    box(-u, top + 2.84, -v, towerW * 0.4, 0.21, towerD * 0.4, cream)
    box(-u, top + 1.25, -v + towerD * 0.18, 1.36, 2.16, 0.08, ink)
    if ((type === 7 || type === 6) && alternate % 3 !== 0) {
      for (const dx of [-1, 1])
        for (const dz of [-1, 1]) box(u + dx * 0.81, top + 1.37, v + dz * 0.81, 0.17, 2.5, 0.17, ink)
      disk(u, top + 3.97, v, 1.41, 3.09, '#cc815e')
      for (const height of [2.75, 4.32, 5.25]) disk(u, top + height, v, 1.45, 0.103, ink)
      k.cyl(x + u, top + 5.99, z + v, 0.24, 1.65, 0.73, '#754555', 12)
      for (const dx of sides) box(u + dx * 0.29, top + 3.03, v + 1.48, 0.081, 5.62, 0.084, cream)
      for (let j = 0; j < 8; j++) box(u, top + 1.16 + j * 0.58, v + 1.48, 0.63, 0.064, 0.075, cream)
    } else {
      box(0, top + 0.5, v, towerW * 0.81, 0.64, 1.65, '#cd6853')
      for (let i = -3; i <= 3; i++)
        k.ball(
          x + i * towerW * 0.1,
          top + 1.19,
          z + v,
          0.76,
          0.56 + k.rnd() * 0.66,
          0.72,
          i % 2 ? '#347956' : '#669749',
        )
      if (alternate % 2) {
        // A striped awning across the roof garden.
        for (let i = -4; i <= 4; i++)
          box(i * towerW * 0.08, top + 3.08, v, towerW * 0.079, 0.15, 2.66, i % 2 ? coral : cream)
      } else {
        for (let i = -3; i <= 3; i++) box(i * towerW * 0.1, top + 3.08, v, 0.2, 0.19, 2.61, cream)
      }
      for (const sign of sides) {
        box(sign * towerW * 0.29, top + 1.63, v, 0.14, 2.9, 0.15, ink)
        box(0, top + 3.06, v + sign * 0.85, towerW * 0.7, 0.13, 0.13, ink)
      }
    }
    if (alternate % 4 === 1 || type === 6) {
      // Laundry clipped between steel posts on the service terrace.
      const length = Math.min(4, towerW * 0.42)
      for (const s of sides) box(u + (s * length) / 2, top + 1.21, -v, 0.08, 2.06, 0.08, ink)
      box(u, top + 2.184, -v, length, 0.038, 0.042, ink)
      for (let i = 0; i < 4; i++) {
        const h = 0.73 + 0.16 * ((style + i) % 4)
        k.box(
          x + u + (length * (i - 1.5)) / 4,
          top + 2.276 - h * 0.5,
          z - v + 0.08,
          length * 0.201,
          h,
          0.048,
          [cream, coral, aqua, gold][(style + i) % 4],
          0,
          -0.165,
        )
      }
    } else
      for (const sign of sides) {
        box(u + sign * 0.74, top + 0.64, -v, 1.37, 0.86, 1.75, '#b3afb2')
        disk(u + sign * 0.74, top + 1.11, -v, 0.48, 0.14, ink)
        disk(u + sign * 0.74, top + 1.178, -v, 0.144, 0.105, cream)
      }
  }
}
