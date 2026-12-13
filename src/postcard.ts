// Keep the heading artwork even after the loading screen is removed.
export function postcardPress() {
  const lettering = [...document.querySelectorAll<SVGPathElement>('#type path')].map(
    (p) => new Path2D(p.getAttribute('d')!),
  )
  return (
    scene: HTMLCanvasElement,
    place: string,
    stamp: string,
    complete: boolean,
    portrait?: HTMLImageElement,
  ) => {
    const card = document.createElement('canvas')
    const w = scene.width,
      h = scene.height,
      size = Math.min(w, h * 1.58)
    const margin = Math.round(size * 0.021),
      foot = Math.round(size * 0.13)
    card.width = w + margin * 2
    card.height = h + margin + foot
    const pen = card.getContext('2d')!
    const cream = '#fff2d1',
      ink = '#26233e',
      red = '#be3f45',
      teal = '#17656b'
    pen.fillStyle = cream
    pen.fillRect(0, 0, card.width, card.height)
    pen.drawImage(scene, margin, margin)
    if (portrait) {
      // Bleed the arm beyond the lower edge like an outstretched selfie.
      const side = Math.min(h * 0.82, w * 0.79)
      pen.save()
      pen.beginPath()
      pen.rect(margin, margin, w, h)
      pen.clip()
      pen.drawImage(portrait, margin, margin + h - side * 0.88, side, side)
      pen.restore()
    }
    pen.save()
    pen.translate(margin, margin + h + size * 0.01)
    pen.scale(size * 0.00044, size * 0.00044)
    pen.transform(1, -0.035, 0, 1, 0, 26)
    pen.lineJoin = pen.lineCap = 'round'
    for (const [width, colour, offset] of [
      [39, ink, 9],
      [31, '#ff745b', 8],
      [26, ink, 0],
      [17, '#ffd571', 0],
    ] as const) {
      pen.save()
      pen.translate(0, offset)
      pen.strokeStyle = colour
      pen.lineWidth = width
      for (const path of lettering) pen.stroke(path)
      pen.restore()
    }
    pen.restore()
    pen.save()
    pen.translate(w + margin, margin + h + foot * 0.43)
    pen.textAlign = 'right'
    pen.fillStyle = ink
    pen.font = 'italic 800 ' + size * 0.036 + 'px Georgia, serif'
    pen.fillText(place === 'Porto Rosa' ? 'Greetings from the coast' : place, 0, 0, w * 0.57)
    pen.fillStyle = teal
    pen.font = '600 ' + size * 0.018 + 'px Arial, sans-serif'
    pen.fillText(stamp.toUpperCase(), 0, size * 0.034, w * 0.57)
    pen.restore()
    // A two-colour cancellation crosses a perforated, hand-drawn sunset stamp.
    pen.save()
    pen.translate(w + margin - size * 0.09, margin + size * 0.098)
    pen.scale(size / 1000, size / 1000)
    pen.rotate(0.12)
    pen.fillStyle = cream
    pen.fillRect(-46, -56, 92, 112)
    for (const side of [-1, 1])
      for (let i = -50; i <= 50; i += 10) {
        pen.beginPath()
        pen.arc(side * 46, i, 3.7, 0, Math.PI * 2)
        pen.fill()
        if (i >= -40 && i <= 40) {
          pen.beginPath()
          pen.arc(i, side * 56, 3.7, 0, Math.PI * 2)
          pen.fill()
        }
      }
    const foil = pen.createLinearGradient(-40, -47, 39, 38)
    for (const [n, colour] of ['#9b5c08', '#ffc550', '#ffec92', '#df9114', '#ffd878'].entries())
      foil.addColorStop(n / 4, colour)
    pen.fillStyle = complete ? foil : '#eb7665'
    pen.fillRect(-39, -49, 78, 98)
    if (complete) {
      pen.save()
      pen.fillStyle = ink
      for (let n = -2; n <= 2; n++) {
        pen.beginPath()
        for (let j = 0; j < 10; j++) {
          const a = (Math.PI * j) / 5
          const r = j % 2 ? 2.5 : 5.7
          pen.lineTo(14 * n + Math.sin(a) * r, -37 + 1.5 * n * n - Math.cos(a) * r)
        }
        pen.fill()
      }
      pen.restore()
    }
    pen.fillStyle = complete ? ink : teal
    pen.fillRect(-39, 6, 78, 43)
    pen.fillStyle = complete ? foil : cream
    pen.beginPath()
    pen.arc(0, 5, 26, Math.PI, 2 * Math.PI)
    pen.fill()
    for (let i = 0; i < 3; i++) pen.fillRect(-24 + i * 4, 11 + i * 6, 48 - i * 8, 2)
    pen.textAlign = 'center'
    pen.font = 'bold 11px Arial, sans-serif'
    pen.fillText(complete ? 'ALL FIVE' : 'ROSA', 0, 40)
    pen.rotate(-0.33)
    pen.translate(-59, 8)
    pen.strokeStyle = pen.fillStyle = complete ? red : ink
    pen.globalAlpha = 0.8
    pen.lineWidth = 2.6
    for (const r of [40, 46]) {
      pen.beginPath()
      pen.arc(0, 0, r, 0, Math.PI * 2)
      pen.stroke()
    }
    for (let j = -1; j <= 1; j++) {
      pen.beginPath()
      pen.moveTo(-44, j * 10)
      pen.bezierCurveTo(-73, j * 10 - 13, -89, j * 10 + 15, -118, j * 10)
      pen.stroke()
    }
    pen.font = 'bold 13px Arial, sans-serif'
    pen.fillText('PORTO', 0, -12)
    pen.fillText('ROSA', 0, 20)
    pen.fillRect(-33, -5, 66, 1.5)
    pen.fillRect(-33, 5, 66, 1.5)
    pen.restore()
    return card
  }
}
