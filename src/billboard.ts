import * as THREE from 'three'
import type { Kit } from './kit'

const ink = '#162152',
  paper = '#fff4ce',
  aqua = '#08dad3',
  pink = '#ff477e',
  honey = '#ffba32',
  violet = '#663d92'
type Canvas = CanvasRenderingContext2D
function draw(c: Canvas) {
  const paint = (path: Path2D, col: string, stroke?: string, t = 5) => {
    c.fillStyle = col
    c.fill(path)
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = t
      c.stroke(path)
    }
  }
  function path(d: string, col: string, stroke?: string, t?: number) {
    paint(new Path2D(d), col, stroke, t)
  }
  function box(x: number, y: number, w: number, h: number, col: string) {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  function disc(x: number, y: number, r: number, col: string, stroke?: string, t?: number) {
    const p = new Path2D()
    p.arc(x, y, r, 0, 2 * Math.PI)
    paint(p, col, stroke, t)
  }
  function label(
    str: string,
    x: number,
    y: number,
    size: number,
    color: string,
    italic = false,
    outline?: string,
  ) {
    c.font = (italic ? 'italic ' : '') + '900 ' + size + 'px Arial, sans-serif'
    if (outline) {
      c.lineWidth = size * 0.078
      c.strokeStyle = outline
      c.strokeText(str, x, y)
    }
    c.fillStyle = color
    c.fillText(str, x, y)
  }
  function star(x: number, y: number, s: number, col = paper) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    path('M0 -1 L.14 -.15 1 0 .14 .15 0 1 -.14 .15 -1 0 -.14 -.15Z', col)
    c.restore()
  }
  return { box, disc, path, label, star }
}

// Bold spot colours keep the silhouette legible from the opposite shore.
function portrait(c: Canvas) {
  const { box, disc, path, label, star } = draw(c)
  box(0, 0, 1200, 600, '#ff9062')
  disc(792, 214, 354, '#ffe179')
  for (let j = 0; j < 8; j++) box(0, 230 + j * 48, 1200, 6 + j * 5, j < 3 ? '#ff9369' : pink)
  for (let i = 0; i < 4; i++) {
    c.save()
    c.translate(0, 42 * i)
    path('M0 433 Q180 324 379 420 T770 446 T1200 426 L1200 650H0Z', [ink, aqua, paper, '#128dc6'][i])
    c.restore()
  }
  // Wind sweeps the hair against the travel direction.
  path(
    'M-36 568 Q57 441 289 440 Q71 446 -26 368 Q160 424 325 278 Q133 386 -23 266 Q127 325 244 169 Q439 -62 665 83 C760 130 765 212 688 327 Q541 442 525 633H-20Z',
    ink,
  )
  path('M-12 324 Q77 354 270 216 Q132 363 12 393 Q143 400 314 266 Q122 484 -12 411Z', violet)
  path('M183 285 Q404 -26 626 101 Q384 67 294 229 Q399 131 455 160 Q338 198 195 345 Q255 253 327 191Z', '#ec477e')
  path('M-11 495 Q168 507 372 367 Q255 486 79 528 Q155 531 248 493 Q124 572 -20 589Z', '#ad467e')
  path(
    'M408 469 Q501 434 505 316 L573 121 Q668 94 689 211 L706 272 L753 316 Q755 328 716 332 L725 356 L709 372 Q722 380 702 391 Q696 439 670 437 L592 415 Q552 478 614 542 L501 599Z',
    '#ffbf8c',
    ink,
    9,
  )
  path('M488 455 L525 339 Q549 401 620 422 L592 416 Q571 451 584 491Z', '#ef6670')
  path(
    'M460 262 Q527 215 578 126 Q622 182 697 198 Q665 165 664 115 Q734 120 755 195 Q752 11 508 58 Q352 88 322 275Z',
    ink,
  )
  path('M682 355 L718 348 L730 357 L714 368 L719 374 Q697 381 682 355Z', '#c00f54')
  path('M690 358 L722 357 L712 361Z', paper)
  path('M492 236 L674 221 L724 229 Q715 308 665 308 Q620 302 612 250 L498 251Z', ink)
  path('M630 245 Q674 224 706 239 Q701 280 673 293 Q643 295 630 245Z', '#1591bb')
  path('M642 243 L677 234 L644 274Z M687 234 L699 236 L659 285 L652 280Z', aqua)
  star(687, 230, 28)
  disc(496, 297, 32, '#ff976e', ink, 6)
  disc(492, 333, 16, paper, ink, 4)
  disc(490, 379, 39, honey, ink, 5)
  disc(490, 379, 24, ink)
  star(463, 366, 18)
  path('M76 602 Q226 431 418 452 L587 542 L612 501 L797 609Z', aqua, ink, 10)
  path('M242 603 L317 470 L453 477 L579 574 L380 526 L306 605Z', paper, ink, 6)
  label('CIAO', 778, 195, 151, ink, true)
  label('Bella!', 787, 329, 133, pink, true, ink)
  label('Bella!', 780, 319, 133, paper, true, ink)
  label('R A D I O   9 6 . 5', 811, 391, 37, ink)
  star(1132, 57, 37)
  star(862, 494, 45)
  star(1000, 537, 27)
}

function paradise(c: Canvas) {
  const { box, disc, path, label, star } = draw(c)
  box(0, 0, 1200, 600, '#218bcd')
  disc(653, 345, 316, '#ffe774')
  for (let i = 0; i < 5; i++) box(0, 198 + 40 * i, 1200, 5 + i * 4, '#ff9366')
  box(0, 364, 1200, 236, aqua)
  for (let i = 0; i < 94; i++)
    box((i * 173) % 1200, 368 + ((i * 71) % 232), 16 + (i % 11) * 6, (i % 4) + 2, i % 3 ? paper : '#1797b1')
  path('M0 550 Q317 431 710 531 Q1044 612 1211 486 L1200 600H0Z', '#ffde77', paper, 16)
  const palm = (x: number, y: number, scale: number) => {
    c.save()
    c.translate(x, y)
    c.scale(scale, Math.abs(scale))
    path('M0 0 Q87 -199 215 -353 Q112 -188 47 0Z', ink)
    c.translate(212, -350)
    for (let j = -3; j <= 3; j++) {
      c.save()
      c.rotate(j * 0.665 - 1.52)
      c.scale(j % 2 ? 0.75 : 1, 1)
      path('M-5 6 Q96 -128 232 -16 L180 -21 L191 -10 L155 -23 L146 -7 L131 -18 L136 0 L85 -10 L96 4 L65 -3Z', ink)
      c.restore()
    }
    c.restore()
  }
  palm(-47, 647, 1.14)
  palm(1247, 632, -0.84)
  palm(1095, 622, -0.61)
  label('VISTA', 335, 270, 192, ink, true, ink)
  label('VISTA', 326, 253, 192, paper, true, ink)
  label('MARINA', 315, 378, 125, pink, true, ink)
  label('P O R T O    R O S A', 413, 456, 37, ink)
  star(869, 100, 37)
  star(367, 317, 17)
  path('M756 525 L832 395 L831 525Z M847 524 L844 420 L893 524Z', paper)
  path('M748 532 H910 L886 553 H781Z', pink, ink)
}

function nightDrive(c: Canvas) {
  const { box, disc, path, label, star } = draw(c)
  box(0, 0, 1200, 600, ink)
  disc(887, 247, 220, pink)
  for (let j = 0; j < 6; j++) box(655, 192 + j * 34, 480, j * 3 + 5, ink)
  for (let j = 0; j < 36; j++) star((j * 211) % 1200, 18 + ((j * 133) % 290), j % 5 === 0 ? 14 : 5)
  for (let i = 0; i < 22; i++) {
    const x = i * 56,
      y = 216 + ((i * 73) % 149)
    box(x, y, 51, 420 - y, violet)
    box(x + 8, y - 12, 17, 17, violet)
    for (let j = 0; j < 3; j++)
      for (let k = 1; k < 9; k++)
        if ((i * 7 + j + k * 3) % 5 < 2) box(x + 6 + j * 15, y + 16 * k, 10, 6, (i + j) % 2 ? aqua : honey)
  }
  box(0, 397, 1200, 203, ink)
  for (let i = 0; i < 11; i++) box(0, 414 + i * 17, 1200, 2, violet)
  for (let i = -7; i <= 7; i++) path('M600 401 L' + (600 + i * 216) + ' 602h7Z', violet)
  for (let i = 0; i < 8; i++) box(0, 439 + i * 14, 75 + i * 57, 5, i % 3 ? pink : aqua)
  label('MIDNIGHT', 48, 164, 124, pink, true)
  label('MIDNIGHT', 41, 154, 124, paper, true)
  label('E X P R E S S', 204, 221, 48, aqua, true)
  // Long bonnet and raked windscreen.
  path('M371 365 L342 318 Q334 301 365 306 L418 365Z M499 365 L468 309 Q455 288 494 298 L551 365Z', ink, aqua, 5)
  path('M493 365 Q509 338 539 337 L545 310 L594 316 L587 340 L645 351 L669 329 L682 337 L662 367Z', ink, aqua, 5)
  disc(569, 301, 30, ink, aqua, 4)
  path('M593 298 L605 308 L590 316Z', aqua)
  path('M489 289 Q519 303 552 278 Q533 309 486 315 Q451 316 438 293Z', ink, pink, 4)
  path(
    'M211 392 L325 366 L694 365 L808 289 L836 292 L756 364 Q967 371 1083 422 L1101 493 L1056 514 L272 517 L207 462Z',
    pink,
    ink,
    11,
  )
  path('M714 362 L802 308 L747 365Z', aqua)
  path('M216 394 L923 391 L1058 422 L524 428 L227 411Z', '#ff917f')
  path('M224 464 L1095 449 L1093 494 L1043 501 L259 505Z', '#a31d62')
  for (const x of [383, 909]) {
    disc(x, 492, 79, ink, paper, 5)
    disc(x, 492, 44, aqua)
    disc(x, 492, 29, violet)
    disc(x, 492, 13, paper)
  }
  path('M1000 419 L1097 421 L1099 450 L1029 447Z', paper, ink, 6)
  path('M218 409 L277 411 L261 435 L217 430Z', honey)
  box(503, 443, 273, 8, paper)
  box(481, 406, 55, 8, ink)
  path('M671 371 L693 345 L724 348 L708 374Z', pink, ink, 5)
  star(1083, 435, 64)
  star(815, 288, 32)
}

function discoFunk(c: Canvas) {
  const { box, disc, path, label, star } = draw(c)
  box(0, 0, 1200, 600, pink)
  path('M0 0H760L0 300Z M1200 140V600H80Z', violet)
  c.save()
  c.translate(342, 296)
  c.rotate(-0.14)
  for (let i = 0; i < 3; i++) box(-420, 145 + 31 * i, 1000, 23, [pink, honey, aqua][i])
  label('D I S C O', -210, -132, 54, aqua, true, ink)
  label('FUNK', -271, 93, 186, ink, true, ink)
  label('FUNK', -283, 73, 186, paper, true, ink)
  c.restore()
  disc(915, 325, 295, aqua)
  disc(898, 303, 290, ink, paper, 10)
  c.save()
  c.translate(898, 303)
  for (let i = 0; i < 2; i++) {
    c.rotate(Math.PI)
    path('M0 0L-259 -78A270 270 0 0 1 -143 -229Z', violet)
    path('M0 0L-206 -174A270 270 0 0 1 -182 -199Z', '#bd86ed')
  }
  for (let r = 132; r < 272; r += 14) disc(0, 0, r, 'transparent', '#7a91d1', 2)
  disc(0, 0, 103, honey, pink, 22)
  path('M-96 -9H96V5H-96Z M-89 18H89V30H-89Z M-78 43H78V53H-78Z', pink)
  disc(0, 0, 15, paper, ink, 7)
  c.restore()
  path('M1136 58V261L1025 417L1003 400L1108 250V58Z', paper, ink, 8)
  disc(1122, 65, 46, aqua, ink, 10)
  disc(1122, 65, 18, ink)
  path('M1001 363L1051 399L993 478L943 442Z', pink, ink, 7)
  star(946, 449, 49)
  star(658, 165, 58)
  star(559, 93, 24)
}

function arancia(c: Canvas) {
  const { box, disc, path, label, star } = draw(c)
  const orange = '#ff6225'
  box(0, 0, 1200, 600, aqua)
  disc(286, 302, 375, '#ffe572')
  path('M0 471Q320 626 708 464T1240 438V600H0Z', '#1094ae')
  for (let i = 0; i < 28; i++) disc((i * 331) % 1200, (i * 181) % 600, 6 + (i % 5) * 5, 'transparent', paper, 4)
  c.save()
  c.translate(293, 311)
  c.rotate(-0.26)
  path('M-129 -231H129L155 -193V191L129 230H-129L-155 191V-193Z', orange, ink, 9)
  box(-149, -192, 45, 381, honey)
  box(-132, -177, 11, 323, paper)
  box(104, -192, 45, 381, '#df374d')
  for (const y of [-231, 230]) {
    box(-140, y - 14, 280, 28, ink)
    box(-133, y - 7, 266, 14, paper)
  }
  path('M-150 -55Q-81 5 0 -57T150 -112V31Q89 10 0 82T-150 102Z', paper)
  label('POP!', -131, 41, 101, pink, true, ink)
  star(67, -161, 32)
  star(-62, 152, 27)
  c.restore()
  c.save()
  c.translate(520, 445)
  path('M0 -67Q-31 -223 107 -250Q138 -125 0 -67Z', '#077c6a', ink, 6)
  path('M8 -82L95 -233L35 -95Z', aqua)
  disc(0, 0, 140, orange, ink, 8)
  disc(0, 0, 121, paper)
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4)
    path('M16 0L101 -36Q116 0 101 36Z', i % 2 ? honey : '#ff8e20')
  }
  c.restore()
  label('ARANCIA', 618, 177, 113, ink, true)
  label('SODA', 652, 351, 173, pink, true, ink)
  label('SODA', 643, 334, 173, paper, true, ink)
  star(1044, 51, 39)
  star(711, 459, 44)
  star(420, 342, 41)
}

export function billboard(
  k: Kit,
  scene: THREE.Scene,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  ry: number,
  variant: number,
) {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 600
  const ctx = canvas.getContext('2d')!
  ctx.lineJoin = 'round'
  ;[portrait, paradise, nightDrive, discoFunk, arancia][variant](ctx)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }))
  const sin = Math.sin(ry),
    cos = Math.cos(ry),
    base = 1.45
  function point(u: number, v: number, d: number): [number, number, number] {
    return [x + u * cos + d * sin, y + v, z - u * sin + d * cos]
  }
  const steel = '#353459',
    rim = '#ffac85',
    edge = variant === 0 ? pink : variant === 1 ? aqua : honey
  art.name =
    'Porto Rosa • ' + ['Ciao Bella', 'Vista Marina', 'Midnight Express', 'Disco Funk', 'Arancia Soda'][variant]
  art.position.set(...point(0, base + h / 2, 0.153))
  art.rotation.y = ry
  scene.add(art)

  k.box(...point(0, base + h / 2, 0), w + 0.19, h + 0.19, 0.27, steel, ry)
  const bays = Math.max(3, Math.round(w / 2.65)),
    bay = (w - 0.38) / bays
  for (let i = 0; i <= bays; i++) {
    const u = (i - bays / 2) * bay
    k.box(...point(u, (base + h) / 2, -0.23), 0.132, base + h, 0.15, steel, ry)
    k.box(...point(u, 0.087, -0.97), 0.31, 0.174, 2, rim, ry)
    k.rod(...point(u, 0.1, -1.86), ...point(u, h + base - 0.25, -0.24), 0.072, steel)
    k.rod(...point(u, 0.1, -0.23), ...point(u, base + h * 0.36, -1.03), 0.054, steel)
    if (i < bays) {
      k.rod(...point(u, 0.21, -0.24), ...point(u + bay, base - 0.04, -0.24), 0.052, rim)
      k.rod(...point(u, base - 0.04, -0.24), ...point(u + bay, 0.21, -0.24), 0.052, rim)
      k.rod(...point(u, base + 0.12, -0.34), ...point(u + bay, base + h - 0.15, -0.34), 0.056, rim)
      if (i % 2 === 0) {
        k.box(...point(u + bay / 2, base - 0.21, 0.48), 0.08, 0.09, 0.91, steel, ry)
        k.box(...point(u + bay / 2, base - 0.094, 0.93), 0.62, 0.29, 0.33, steel, ry, -0.45)
        k.glow(...point(u + bay / 2, base + 0.048, 0.796), 0.54, 0.108, 0.22, paper, ry)
      }
    }
  }
  for (const side of [-1, 1]) {
    k.box(...point(0, base + h / 2 + (side * (h + 0.08)) / 2, 0.12), w + 0.22, 0.128, 0.18, edge, ry)
    k.box(...point((side * (w + 0.085)) / 2, base + h / 2, 0.12), 0.126, h, 0.18, rim, ry)
  }
}
