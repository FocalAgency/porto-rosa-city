import { Kit } from './kit'
export function gardens(k: Kit) {
  gardenEntry(k)
  function tree(x: number, z: number, h: number) {
    k.rod(x, 0.15, z, x + 0.14, h * 0.76, z + 0.11, 0.138, '#5b3937')
    const r = h * 0.37
    for (let j = 0; j < 14; j++) {
      const t = j * 2.4,
        f = r * Math.sqrt(k.rnd())
      k.ball(
        x + Math.cos(t) * f,
        h - f * 0.53 + k.rnd() * 0.47,
        z + Math.sin(t) * f,
        r * 0.58,
        r * (0.46 + k.rnd() * 0.25),
        r * 0.59,
        ['#326149', '#3f8345', '#204c3e', '#4c8351', '#64883c', '#314f3c'][j % 6],
      )
    }
  }
  const shrub = (x: number, z: number, r: number) => {
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4
      k.ball(
        x + r * 0.69 * Math.sin(a),
        0.38 + r * k.rnd() * 0.51,
        z + r * 0.69 * Math.cos(a),
        r * 0.64,
        r * (0.4 + k.rnd() * 0.37),
        r * 0.65,
        ['#345940', '#51653d', '#67914d', '#42725a'][i % 4],
      )
    }
  }
  for (let i = 0; i < 90; i++) {
    const x = 5.1 + k.rnd() * 2.9,
      z = 9 + k.rnd() * 15
    if (i < 6) tree(x, z, 3 + k.rnd() * 2.1)
    else if (i < 13) k.palm(x, 0.1, z, 4 + k.rnd() * 5)
    else shrub(x, z, 0.4 + k.rnd() * 0.71)
  }
  for (let i = 0; i < 70; i++) {
    const x = 3 + k.rnd() * 38,
      z = -40 + k.rnd() * 13
    if ((x >= 24 && x <= 40 && z < -29.6) || (x <= 3 && z < -30)) continue
    if (i < 18) tree(x, z, 4 + k.rnd() * 4)
    else if (i < 35) k.palm(x, 0.15, z, 7 + k.rnd() * 7)
    else shrub(x, z, 1 + k.rnd() * 1.6)
  }
  for (let i = 0; i < 45; i++) {
    const x = -60 + k.rnd() * 101,
      z = -43 + k.rnd() * 0.4
    if (Math.abs(x + 31) < 5) continue
    if (i < 13) tree(x, z, 4.5 + k.rnd() * 3)
    else if (i < 23) k.palm(x, 0.13, z, 8 + k.rnd() * 5)
    else shrub(x, z, 0.73)
  }
  for (let i = 0; i < 34; i++) {
    const x = -25.8 + k.rnd() * 1.2,
      z = -40 + k.rnd() * 28
    if (i < 4) tree(x, z, 4 + k.rnd() * 4)
    else if (i < 11) k.palm(x, 0.13, z, 6 + k.rnd() * 6)
    else shrub(x, z, 0.94)
  }
  for (let i = 0; i < 68; i++) {
    const x = -60 + k.rnd() * 37,
      z = -54 + k.rnd() * 3.1
    if (i % 5 === 0) k.palm(x, 0.12, z, 7 + k.rnd() * 5)
    else if (i % 3 === 0) tree(x, z, 5 + k.rnd() * 3)
    else shrub(x, z, 0.9 + k.rnd())
  }
  for (let i = 0; i < 85; i++) {
    const x = -3 + k.rnd() * 24,
      z = -42 + k.rnd() * 14.8
    if (i % 6 === 0) k.palm(x, 0.12, z, 7 + k.rnd() * 6)
    else if (i % 4 === 0) tree(x, z, 5 + k.rnd() * 2)
    else shrub(x, z, 0.8 + k.rnd() * 0.85)
  }
  // An inhabited little headland in the foreground.
  k.box(17.6, -2.95, 68, 17.25, 6.1, 91, '#f4a08a')
  k.box(17.6, 0.19, 22.57, 17.4, 0.45, 0.38, '#ffe4b4')
  for (let i = 0; i < 34; i++) {
    const z = 13 + k.rnd() * 86
    if (i < 14) tree(83, z, 4 + k.rnd() * 2)
    else shrub(83, z, 1.6)
  }
}

// The hotel quarter's public beach stair. Each glazed riser follows the
// existing 18-step run down to sand, leaving the treads and handrails free.
function gardenEntry(k: Kit) {
  const cream = '#ffefc6',
    sea = '#008987',
    ink = '#234060',
    gold = '#ffbb36'
  const centre = -14
  for (let n = 0; n < 18; n++) {
    const z = -56.15 - n * 0.295 - 0.164
    const y = 0.08 - ((n + 0.5) * 3.23) / 18
    k.box(centre, y, z, 3.864, 0.148, 0.018, n % 2 ? sea : '#35b8ae')
    for (let i = -4; i <= 4; i++) {
      const x = centre + i * 0.419
      k.box(x, y, z - 0.013, 0.085, 0.085, 0.016, (n + i) % 3 ? cream : gold, 0, 0, Math.PI / 4)
    }
  }
  for (const d of [-1, 1]) {
    const x = centre + 2.24 * d
    const z = -55.84
    k.box(x, 0.72, z, 0.439, 1.44, 0.455, '#f67b60')
    for (const h of [0.31, 1.16, 1.356]) k.box(x, h, z, 0.534, 0.088, 0.546, cream)
    k.box(x, 1.472, z, 0.431, 0.112, 0.43, ink)
    k.glow(x, 1.765, z, 0.324, 0.469, 0.319, cream)
    for (const dx of [-1, 1])
      for (const dz of [-1, 1]) k.box(x + dx * 0.162, 1.765, z + dz * 0.162, 0.036, 0.482, 0.036, ink)
    k.box(x, 2.036, z, 0.54, 0.093, 0.535, ink)
    k.box(x, 2.128, z, 0.389, 0.114, 0.394, sea)
    k.ball(x, 2.222, z, 0.089, 0.096, 0.089, gold)
    // Cream bands along the wall connect the lamps to a tiled name plaque.
    for (const h of [-0.36, -1.792]) k.box(centre + 5.1 * d, h, -56.042, 6.2, 0.086, 0.116, cream)
    for (let i = 0; i < 12; i++) {
      const u = centre + (2.485 + i * 0.479) * d
      k.box(u, -2.19, -56.024, 0.257, 0.257, 0.084, sea, 0, 0, Math.PI / 4)
      k.box(u, -2.19, -56.088, 0.124, 0.124, 0.052, cream, 0, 0, Math.PI / 4)
    }
  }
  k.box(-8.96, -1.074, -56.069, 5.588, 1.021, 0.135, cream)
  k.sign(-8.96, -1.074, -56.148, 5.389, 0.839, 'PALM GARDENS', cream, sea, Math.PI)
}
