import { Vector3, type Camera } from 'three'
import { byId, icon } from './interface'
import { names } from './frames'

const finds = [
  {
    title: 'Golden anchor',
    at: [194, 0, -99],
    clue: 'Look for gold where the two boardwalks meet.',
    icon: 'anchor',
  },
  { title: 'Pink float', at: [284, -1.5, -139], clue: 'Find a flamingo in the villa’s pool.', icon: 'palm' },
  {
    title: 'Sun clock',
    at: [96, 13.5, 156],
    clue: 'Look above the station entrance for a golden sun.',
    icon: 'tower',
  },
  {
    title: 'Pink flamingo',
    at: [-206, 15, -10],
    clue: 'Spot the pink bird above the striped café awning.',
    icon: 'neon',
  },
  {
    title: 'Cherry cone',
    at: [-309, 2.5, -115],
    clue: 'Look for a three-scoop treat on the pier.',
    icon: 'wheel',
  },
] as const
const storeKey = 'porto-rosa.postmarks.1'
export function postmarks(
  visit: (i: number, focus?: readonly number[]) => void,
  flash: (s: string) => void,
  celebrate: (district: number) => void,
) {
  const token = byId('findToken'),
    book = byId('stamps')
  let found = 0,
    hunt = -1
  try {
    found = Number(localStorage.getItem(storeKey)) & 31
  } catch {
    /* Session-only collection. */
  }
  const has = (i: number) => Boolean(found & (1 << i))
  function show() {
    let count = 0
    book.replaceChildren()
    finds.forEach(({ title, clue, icon: glyph }, i) => {
      const button = document.createElement('button')
      const collected = has(i)
      if (collected) count++
      button.classList.toggle('collected', collected)
      button.innerHTML =
        icon(collected ? 'tick' : glyph) +
        '<span>' +
        names[i + 8] +
        '<small>' +
        (collected ? 'Found · ' + title : clue) +
        '</small></span>'
      button.onclick = () => {
        visit(i + 8, collected ? undefined : finds[i].at)
        if (!collected) {
          hunt = i
          token.setAttribute('aria-label', 'Collect souvenir in ' + names[i + 8])
          flash(clue)
        }
      }
      book.append(button)
    })
    byId('count').textContent = count + ' / ' + finds.length
    byId('passport').removeAttribute('aria-label')
    byId('reward').hidden = count !== finds.length
    byId('print').classList.toggle('gold', count === finds.length)
    if (count === finds.length)
      byId('instructions').textContent =
        'You found all five! Take a selfie anywhere in the city with your gold postcard camera.'
  }
  function collect(i: number) {
    found |= 1 << i
    try {
      localStorage.setItem(storeKey, String(found))
    } catch {
      /* Keep the in-memory collection. */
    }
    hunt = -1
    token.hidden = true
    show()
    if (found === 31) celebrate(i + 8)
    else flash(finds[i].title + ' · Postmark collected')
  }
  token.onclick = () => {
    if (hunt >= 0) collect(hunt)
  }
  show()
  const position = new Vector3()
  const coords = finds.map(() => ({ x: 0, y: 0, visible: false }))
  return {
    complete: () => found === 31,
    stop() {
      hunt = -1
      token.hidden = true
    },
    hit(x: number, y: number) {
      const i = coords.findIndex((p, j) => !has(j) && p.visible && Math.hypot(p.x - x, p.y - y) < 26)
      if (i < 0) return false
      collect(i)
      return true
    },
    project(camera: Camera, span: number, transit: boolean) {
      let visible = false
      for (let i = 0; i < finds.length; i++) {
        const p = coords[i]
        p.visible = false
        if (transit || span > 85 || has(i)) continue
        position.fromArray(finds[i].at).project(camera)
        if (Math.abs(position.x) > 0.997 || Math.abs(position.y) > 0.997 || Math.abs(position.z) > 1) continue
        p.visible = true
        p.x = (position.x + 1) * innerWidth * 0.5
        p.y = (1 - position.y) * innerHeight * 0.5
        if (hunt === i) {
          visible = true
          const box = byId('controls').getBoundingClientRect()
          token.style.transform = 'translate(' + (p.x - box.left - 22) + 'px,' + (p.y - box.top - 22) + 'px)'
        }
      }
      if (token.hidden === visible) token.hidden = !visible
    },
  }
}
