import { byId, icon } from './interface'
import { postcardPress } from './postcard'
import './souvenir.css'

type Shot = {
  scene: HTMLCanvasElement
  place: string
  stamp: string
  gold: boolean
  ticket: boolean
  celebrate: boolean
}

export function savePng(image: HTMLCanvasElement, name: string, report: (message: string) => void) {
  image.toBlob((blob) => {
    if (!blob) return report('Could not save this picture. Try again.')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'Porto Rosa - ' + name + '.png'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  }, 'image/png')
}

function confetti(layer: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const colors = ['#ffe187', '#ff816b', '#46e3cc', '#ffb62b', '#fff6dc', '#ff6995']
  for (let i = 0; i < 76; i++) {
    const piece = document.createElement('i')
    const side = i % 2 ? 1 : -1
    const drift = -side * (18 + Math.random() * 74)
    const height = 52 + Math.random() * 50
    const twist = side * (240 + Math.random() * 680)
    piece.style.background = colors[i % colors.length]
    piece.style.left = side > 0 ? '99%' : '1%'
    layer.append(piece)
    // The velocity at the apex is zero. Gravity accelerates the return arc.
    const keyframes = Array.from({ length: 17 }, (_, n) => {
      const t = n / 16
      return {
        transform: `translate(${drift * t}vw,${height * (5 * t * t - 4 * t)}vh) rotate(${twist * t}deg) rotateX(${twist * t * 2}deg)`,
        opacity: Math.min(1, (1 - t) * 5),
      }
    })
    const flight = piece.animate(keyframes, {
      delay: Math.random() * 280,
      duration: 1750 + Math.random() * 1100,
      easing: 'linear',
    })
    flight.onfinish = () => piece.remove()
  }
}

export function photoBooth() {
  const print = postcardPress()
  const dialog = document.createElement('dialog')
  dialog.id = 'souvenir'
  dialog.setAttribute('aria-labelledby', 'souvenirTitle')
  dialog.innerHTML = `
    <div id="confetti" aria-hidden="true"></div>
    <button id="closeSouvenir" aria-label="Close souvenir">${icon('close')}</button>
    <div class="souvenir-body">
      <h2 id="souvenirTitle"></h2>
      <div id="ticketStage">
        <button id="goldTicket">
          <span class="ticket-copy">
            <span>Golden ticket</span>
            <strong>Open me</strong>
            <span class="ticket-stars" aria-hidden="true">★★★★★</span>
          </span>
          <span class="ticket-stub" aria-hidden="true">Porto Rosa<i></i>PR • 005</span>
        </button>
        <p>A selfie in every corner of Porto Rosa.</p>
      </div>
      <div id="booth">
        <div id="postcardSheet"></div>
        <div class="booth-tools">
          <div id="poses" role="group" aria-label="Postcard style">
            <button id="selfie">${icon('photo')} Selfie</button>
            <button id="scenery">${icon('frame')} Scenery</button>
          </div>
          <button id="savePostcard">${icon('save')} Save PNG</button>
        </div>
        <div role="status" id="boothStatus"></div>
      </div>
    </div>`
  document.body.append(dialog)
  const title = byId('souvenirTitle'),
    ticket = byId('ticketStage'),
    booth = byId('booth'),
    sheet = byId('postcardSheet'),
    status = byId('boothStatus'),
    selfie = byId('selfie'),
    scenery = byId('scenery'),
    save = byId('savePostcard'),
    burst = byId('confetti')
  const frame = document.createElement('canvas')
  let shot: Shot | undefined
  let portrait: HTMLImageElement | undefined
  let returnTo: HTMLElement
  let revision = 0

  async function render(self: boolean) {
    if (!shot) return
    const key = ++revision
    const { place, stamp, gold } = shot
    save.setAttribute('aria-disabled', 'true')
    status.textContent = ''
    if (self && !portrait) {
      status.textContent = 'Developing your selfie…'
      const template = byId('portrait') as HTMLTemplateElement
      // A template keeps the portrait out of the browser's preload scanner.
      const image = document.importNode(template.content.querySelector('img')!, true)
      try {
        await image.decode()
        if (key !== revision) return
        portrait = image
        status.textContent = ''
      } catch {
        if (key !== revision) return
        status.textContent = 'Portrait unavailable. Select Selfie to try again.'
        self = false
      }
    }
    const card = print(frame, place, stamp, gold, self ? portrait : undefined)
    card.setAttribute('role', 'img')
    card.setAttribute(
      'aria-label',
      (self ? 'Selfie with a Porto Rosa local' : 'Scenery') +
        ' · ' +
        place +
        ' · ' +
        stamp +
        (gold ? ' · Gold stamp' : ''),
    )
    sheet.replaceChildren(card)
    selfie.setAttribute('aria-pressed', String(self))
    scenery.setAttribute('aria-pressed', String(!self))
    save.removeAttribute('aria-disabled')
  }
  function develop() {
    if (!shot) return
    burst.replaceChildren()
    ticket.hidden = true
    booth.hidden = false
    title.textContent = shot.gold ? 'Your gold postcard' : 'Your postcard'
    byId('poses').hidden = !shot.gold
    void render(shot.gold)
    const focus = shot.gold ? selfie : save
    focus.focus({ preventScroll: true })
  }
  byId('goldTicket').onclick = develop
  byId('closeSouvenir').onclick = close
  dialog.oncancel = (event) => {
    event.preventDefault()
    close()
  }
  selfie.onclick = () => void render(true)
  scenery.onclick = () => void render(false)
  save.onclick = () => {
    const card = sheet.querySelector('canvas')
    if (!shot || !card || save.hasAttribute('aria-disabled')) return
    savePng(card, shot.place + ' - Postcard', (message) => (status.textContent = message))
  }
  function close() {
    dialog.close()
    ++revision
    shot = undefined
    frame.width = frame.height = 0
    sheet.replaceChildren()
    burst.replaceChildren()
    returnTo.focus({ preventScroll: true })
  }
  return {
    isOpen: () => dialog.open,
    show(next: Shot) {
      if (dialog.open) return
      returnTo = byId(document.body.classList.contains('photo') ? 'print' : 'places')
      shot = next
      // Freeze this frame and its metadata together, even through a device rotation.
      frame.width = next.scene.width
      frame.height = next.scene.height
      frame.getContext('2d')!.drawImage(next.scene, 0, 0)
      title.textContent = 'All five postmarks!'
      ticket.hidden = !next.ticket
      booth.hidden = next.ticket
      dialog.showModal()
      if (!next.ticket) develop()
      else {
        byId('goldTicket').focus({ preventScroll: true })
        if (next.celebrate) confetti(burst)
      }
    },
  }
}
