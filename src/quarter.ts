import type { Kit } from './kit'
const shell = '#ffeed4',
  navy = '#27344f'
export function quarter(k: Kit) {
  // Stalls, exposed terraces and vertical signs alongside the older market street.
  for (const [x, z, w, n] of [
    [-50, -29.5, 4.2, 5],
    [-38, -29.4, 4.2, 3],
  ]) {
    const h = n * 2.8
    k.box(x, h / 2, z, w, h, 3.1, '#ef727b')
    for (let i = 0; i < n; i++) {
      k.box(x, i * 2.8 + 1.4, z + 1.59, w * 0.85, 1.64, 0.24, navy)
      k.box(x, i * 2.8 + 0.35, z + 1.88, w, 0.34, 0.92, i % 2 ? '#f0a443' : '#fe778c')
      for (let j = 0; j < 5; j++) k.box(x + (j - 2) * 0.7, i * 2.8 + 1.41, z + 1.78, 0.06, 1.8, 0.08, shell)
    }
  }
  // Old theatre and hanging signs facing the intersecting streets.
  const fascia = (x: number, z: number, y: number, letters: string, bg: string, turn = 1.57) => {
    const s = Math.sin(turn),
      c = Math.cos(turn)
    const h = letters.length * 1.05 + 0.45
    k.box(x, y, z, 1.66, h, 0.44, bg, turn)
    for (const m of [-1, 1]) {
      k.box(x + m * 0.81 * c, y, z - m * 0.81 * s, 0.066, h + 0.1, 0.55, shell, turn)
      k.rod(x, y + m * 0.34 * h, z, x - 1.08 * s, y + m * 0.34 * h, z - 1.08 * c, 0.06, navy)
    }
    for (let i = 0; i < letters.length; i++)
      k.sign(
        x + s * 0.23,
        y + ((letters.length - 1) / 2 - i) * 1.05,
        z + c * 0.23,
        1.23,
        0.95,
        letters[i],
        shell,
        bg,
        turn,
      )
  }
  fascia(-36.46, -14, 12, 'LUNA', '#932154')
  fascia(-36.46, -25, 15, 'BAR', '#206572')
  fascia(-10.61, 16, 8.5, 'VIDEO', '#492076')
  fascia(4.22, 13, 6.5, 'JAZZ', '#c13730')
  fascia(11.68, -13, 9.4, 'SODA', '#582064')
  fascia(41.56, -16, 6, 'DISCO', '#243471')
  // Ornamental turquoise corner bays sweep around the hotel at the bend.
  for (let j = 0; j < 7; j++) {
    const y = j * 3.1 + 0.12
    k.cyl(-36.85, y + 1.55, 23.8, 2.03, 2.03, 3.1, '#308995', 20)
    k.cyl(-36.85, y + 0.43, 23.8, 2.26, 2.26, 0.85, '#fc8c85', 20)
    k.cyl(-36.85, y + 0.92, 23.8, 2.25, 2.25, 0.12, shell, 20)
    for (let b = 0; b < 10; b++) {
      const a = b * 0.35
      k.rod(
        -36.85 + 2.04 * Math.sin(a),
        y + 0.9,
        23.8 + 2.04 * Math.cos(a),
        -36.85 + 2.04 * Math.sin(a),
        y + 3.15,
        23.8 + 2.04 * Math.cos(a),
        0.039,
        shell,
      )
    }
  }
  k.cyl(-36.85, 22.01, 23.8, 2.24, 2.24, 0.46, '#ff9c91', 20)
  // The hotel district is set above the old beach on short flights of tiled stairs.
  for (let i = 0; i < 12; i++) {
    const h = (3.29 * (12 - i)) / 12
    k.box(-24.48 + i * 0.31, -3.18 + h / 2, -68, 0.34, h, 5.7, i % 2 ? '#efa771' : '#ffc08c')
  }
  for (let i = 0; i < 92; i++) {
    const v = k.rnd()
    const x = -53 + v * 27,
      z = -80.1 + k.rnd() * 1.3
    k.ball(x, -2.6 + k.rnd(), z, 0.79, 0.85 + k.rnd(), 0.88, ['#355038', '#497647', '#45794e', '#697846'][i % 4])
  }
  for (const x of [-57, -50, -33, -29]) {
    k.palm(x, -3.2, -80.38, 5.6 + k.rnd() * 3.2)
  }
}
