import { names } from './frames'
import githubMark from './github.svg?raw'
import './style.css'
import './guide.css'

const icons = {
  anchor: '<circle cx="12" cy="5" r="3"/><path d="M12 8v13M8 11h8M2 14q1 6 10 7 9-1 10-7m-20 0 4 1m16-1-4 1"/>',
  tower: '<path d="M2 21h20M4 20V10h5m0 11V5l6-2v18m0-13h5v13M12 8v2m0 3v2"/>',
  neon: '<path d="M14 2 4 14h7l-1 8L20 9h-7z"/>',
  wheel: '<circle cx="12" cy="10" r="8"/><path d="M6 22l6-12 6 12M4 10h16M12 2v8m-5-6 5 6 5-6M4 22h16"/>',
  sound: '<path d="M4 10v4m4-8v12m4-15v18m4-14v10m4-7v4"/>',
  stamp: '<path d="M3 20h18v-3c0-3-5-1-5-5s3-8-4-9c-7 1-4 5-4 9s-5 2-5 5v3ZM7 16h10"/>',
  cloud: '<path d="M7 18a5 5 0 1 1 0-10 7 7 0 0 1 13 4 3 3 0 0 1-1 6z"/>',
  cycle: '<path d="M4 3v6h6M4.8 8.7A8.6 8.6 0 1 1 4 15"/><path class="hand" d="M12 6.8V12l3.7 2.2"/>',
  compass: '<circle cx="12" cy="12" r="9.5"/><path d="m16.5 7.5-2.9 6.1-6.1 2.9 2.9-6.1z" fill="currentColor"/>',
  map: '<path d="M3 18V5l6-2 6 3 6-2v14l-6 3-6-3-6 2v-2zm6-15v15m6-12v15"/>',
  sun: '<circle cx="12" cy="12" r="4.4"/><path d="M12 1.5v2M12 20.5v2M1.5 12h2m17 0h2M4.6 4.6 6 6m12 12 1.4 1.4m-14.8 0L6 18M18 6l1.4-1.4"/>',
  dusk: '<path d="M3 16h18M6 20h12M6.5 15a5.5 5.5 0 0 1 11 0M12 3v3M2 8l2 2m18-2-2 2"/>',
  moon: '<path d="M20.9 14.6A9.3 9.3 0 0 1 9.4 3.1 9.3 9.3 0 1 0 20.9 14.6Z"/><path d="M17 3v6m-3-3h6"/>',
  play: '<path fill="currentColor" stroke-width="1.25" d="M6 4.5Q6 3 7.5 3.7L21 11.3q1 .7 0 1.4L7.5 20.3Q6 21 6 19.5Z"/>',
  pause: '<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  reset: '<path d="M4 4v6h6M4.2 10A8.1 8.1 0 1 1 5 16"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  photo:
    '<path d="M3 6.5h4L9 4h6l2 2.5h4a1 1 0 0 1 1 1v11a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5v-11a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="M6 6l12 12M6 18 18 6"/>',
  settings:
    '<path d="M4 6h8m5 0h3M4 12h2m5 0h9M4 18h7m5 0h4"/><circle cx="14.5" cy="6" r="2.3"/><circle cx="8.5" cy="12" r="2.3"/><circle cx="13.5" cy="18" r="2.3"/>',
  frame:
    '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m3 16 5-5 5 5 3-3 5 5"/><circle cx="15.5" cy="8.5" r="1.4"/>',
  hotel: '<path d="M2 21h20M5 21V4h14v17M9 21v-5h6v5M9 8h1m4 0h1m-6 4h1m4 0h1"/>',
  road: '<path d="M3 21 7 3m14 18L17 3M12 3v3m0 4v3m0 4v4"/>',
  bridge: '<path d="M2 19v-7h20v7M6 5v7m12-7v7M2 9l4-3q6 8 12 0l4 3M7 19a5 5 0 0 1 10 0"/>',
  beach: '<path d="M3 21h18M9 21l3-11M3 8a9 9 0 0 1 17.4 4.65L3 8ZM8 9.3c3-9 9-7.5 7.25 2"/>',
  city: '<path d="M2 21h20M4 21V9h5m0 12V4h7v17m0-10h4v10M12 8h1m-1 4h1m-1 4h1M12.5 2v2"/>',
  palm: '<path d="M3 21h18M10 21c3-4 3.5-8 2-13M2 10q4-6 10-2Q6 2 5 4m7 4q0-6 7-5M12 8q9-4 10 3m-10-3q-6 0-6 6m6-6q6 0 6 7"/>',
  beacon: '<path d="M4 21h16M8 21l1.5-11h5L16 21M8 10h8M9 10V5h6v5M8 5l4-3 4 3M9 16l6-2M3 6l2 1m16-1-2 1"/>',
  tick: '<path d="m5 12 4 4L19 6" stroke-width="2.6"/>',
  back: '<path d="m14 5-7 7 7 7"/>',
  hide: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  save: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  logo: '<path d="M3 13a9 9 0 0 1 18 0Z" fill="#ff9263" stroke="none"/><path d="M1.5 16q2.6-1.8 5.25 0t5.25 0t5.25 0t5.25 0M1.5 20q2.6-1.8 5.25 0t5.25 0t5.25 0t5.25 0" stroke="#126c78" stroke-width="2.15"/>',
}
export function icon(name: keyof typeof icons) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    icons[name] +
    '</svg>'
  )
}
const button = (id: string, i: keyof typeof icons, label: string, content = '') =>
  '<button type="button" id="' +
  id +
  '" aria-label="' +
  label +
  '" title="' +
  label +
  '">' +
  icon(i) +
  content +
  '</button>'
export const byId = (id: string) => document.getElementById(id)!
export const input = (id: string) => byId(id) as HTMLInputElement
const symbols = [
  'frame',
  'hotel',
  'road',
  'bridge',
  'beach',
  'city',
  'palm',
  'beacon',
  'anchor',
  'palm',
  'tower',
  'neon',
  'wheel',
] as const
const lighting = [
  ['lightAuto', 'cycle', 'Auto'],
  ['light0', 'sun', 'Daylight'],
  ['light1', 'dusk', 'Sunset'],
  ['light2', 'moon', 'Night'],
] as const

export function toolbar(daylight: (preset: number) => void, initial = -1) {
  byId('controls').innerHTML = `
    <div class="location cluster">
      ${button('places', 'logo', 'Choose a view', '<span id="place">Porto Rosa</span>' + icon('down'))}
    </div>
    <section id="locations" class="panel" aria-label="Explore Porto Rosa" hidden>
      <div id="explore">
        <div class="tools" role="group" aria-label="City tools">
          ${button('tour', 'compass', 'Start city tour', '<span>City tour</span>')}
          ${button('motion', 'pause', 'Pause city (Space)')}
          ${button('photo', 'photo', 'Photo mode (P)')}
          ${button('options', 'settings', 'Settings and controls')}
        </div>
        <div id="districtTabs" role="group" aria-label="Explore">
          <button id="coastTab" aria-pressed="true">Landmarks</button>
          <button id="districtTab" aria-pressed="false">Districts</button>
        </div>
        <div id="views">
          ${names.map((n, i) => button('view' + i, symbols[i], n, '<span>' + n + '</span>' + icon('tick'))).join('')}
        </div>
        <div class="guide">
          ${button('passport', 'stamp', 'Postmarks', '<span>Postmarks</span><b id="count">0 / 5</b>')}
          ${button('sound', 'sound', 'City sound and music', '<span>Sound</span>')}
        </div>
      </div>
      <section id="journal" aria-label="Hidden discoveries" hidden>
        <div class="panel-head">${button('journalBack', 'back', 'Back to views')}<h2>Postmarks</h2></div>
        <p id="instructions">Find a souvenir in each district. Pick a clue, then tap the hidden object in the city.</p>
        <button id="reward" hidden>${icon('stamp')} Open golden ticket</button>
        <div id="stamps"></div>
      </section>
      <section id="radio" aria-label="Sound and music" hidden>
        <div class="panel-head">${button('radioBack', 'back', 'Back to views')}<h2>City sound</h2></div>
        <button type="button" id="station" aria-describedby="trackTitle" aria-pressed="false">
          <span class="grille" aria-hidden="true"></span>
          <span class="receiver">
            <span class="brand">Porto Rosa <small>FM</small></span>
            <span class="dial" aria-hidden="true">88　92　96　100　104　108</span>
            <span class="switch"><i aria-hidden="true"></i><span id="tunerState">Tune in</span></span>
          </span>
        </button>
        <p id="trackTitle" class="record">Porto Rosa Keeps the Night</p>
        <label>Music<input id="music" type="range" min="0" max="100" value="0"></label>
        <button id="listen">Mute sound</button>
        <p id="soundStatus" role="status" hidden></p>
      </section>
      <section id="settings" aria-label="Settings and controls" hidden>
        <div class="panel-head">${button('back', 'back', 'Back to views')}<h2>City settings</h2></div>
        <label>Street activity<input id="activity" type="range" min="0" max="100" value="60"></label>
        <label>Detail<select id="quality"><option value="0">Light</option><option value="1" selected>Balanced</option><option value="2">Fine</option></select></label>
        <h2>Controls</h2>
        <p>Drag to orbit. Pan with two fingers or a right-drag. Pinch or scroll to zoom.</p>
        <p>Tap a landmark to visit, or select a taxi, boat or gull to ride along.</p>
        <p>Use arrows to orbit, WASD to move, 1–8 for views and R to reset. Tap the city to restore hidden controls.</p>
        ${button('hide', 'hide', 'Hide controls (H)', 'Hide controls')}
      </section>
    </section>
    <div class="day cluster">
      <button type="button" id="autoLight" aria-controls="timeOptions" aria-expanded="false"></button>
    </div>
    <div id="timeOptions" class="panel" role="group" aria-label="Time of day" hidden>
      ${lighting.map(([id, glyph, label]) => button(id, glyph, label, '<span>' + label + '</span>' + icon('tick'))).join('')}
      <div class="climate">
        <label for="localHour">City time <span id="hourLabel">00:00</span></label>
        <input id="localHour" type="range" aria-label="Set city time" min="0" max="1439" value="0" aria-valuetext="00:00">
        <label for="weather">Weather ${icon('cloud')}</label>
        <select id="weather"><option value="0">Changing skies</option><option value="1">Sunshine</option><option value="2">Overcast</option><option value="3">Tropical rain</option></select>
        <span id="forecast"></span>
      </div>
    </div>
    <div class="repository cluster">
      <a id="github" href="https://github.com/FocalAgency/porto-rosa-city" target="_blank" rel="noopener noreferrer"
         aria-label="Star Porto Rosa on GitHub" title="Star Porto Rosa on GitHub (opens in a new tab)">${githubMark}</a>
    </div>
    <div id="progress" class="cluster" role="group" aria-label="City tour" hidden>
      ${button('playback', 'pause', 'Pause tour')}
      <input id="seek" aria-label="Tour position" type="range" min="0" max="1000" value="0">
      <button id="speed" aria-label="Tour speed, 1×">1×</button>
      ${button('end', 'close', 'End tour')}
    </div>
    <div class="cluster zoom" role="group" aria-label="Camera">
      ${button('home', 'reset', 'Reset view (R)')}<i></i>${button('in', 'plus', 'Zoom in (+)')}${button('out', 'minus', 'Zoom out (−)')}
    </div>
    <div id="capture" class="cluster" hidden>${button('save', 'save', 'Save photo as PNG', 'Save photo')}${button('print', 'stamp', 'Preview postcard', '<span>Postcard</span>')}${button('exit', 'close', 'Exit photo mode')}</div>
    <button id="findToken" hidden></button>
    <span id="announce" class="sr" role="status"></span>
    <div id="hint" hidden></div>
  `
  const trigger = byId('places'),
    menu = byId('locations'),
    time = byId('autoLight'),
    options = byId('timeOptions')
  trigger.setAttribute('aria-controls', 'locations')
  trigger.setAttribute('aria-expanded', 'false')
  let showingDistricts = false
  function tabs(district: boolean) {
    showingDistricts = district
    byId('coastTab').setAttribute('aria-pressed', String(!district))
    byId('districtTab').setAttribute('aria-pressed', String(district))
    names.forEach((_, i) => (byId('view' + i).hidden = i >= 8 !== district))
    menu.scrollTop = 0
  }
  tabs(false)
  byId('coastTab').onclick = () => tabs(false)
  byId('districtTab').onclick = () => tabs(true)
  function page(settings: boolean, focus?: string) {
    byId('journal').hidden = byId('radio').hidden = true
    byId('explore').hidden = settings
    byId('settings').hidden = !settings
    menu.scrollTop = 0
    if (focus) {
      byId(focus).focus({ preventScroll: true })
      byId(focus).scrollIntoView({ block: 'nearest' })
    }
  }
  for (const [id, section] of [
    ['passport', 'journal'],
    ['sound', 'radio'],
  ]) {
    byId(id).onclick = () => {
      byId('explore').hidden = true
      byId(section).hidden = false
      menu.scrollTop = 0
      byId(section + 'Back').focus({ preventScroll: true })
    }
    byId(section + 'Back').onclick = () => page(false, id)
  }
  function selectTime(index: number) {
    if (index === -1) {
      changeButton('autoLight', 'cycle', 'Custom city time', '<span>Custom</span>' + icon('down'))
      for (const [id] of lighting) byId(id).setAttribute('aria-pressed', 'false')
      daylight(-2)
      return
    }
    const [, glyph, label] = lighting[index]
    changeButton('autoLight', glyph, 'Time of day, ' + label, '<span>' + label + '</span>' + icon('down'))
    lighting.forEach(([id], i) => byId(id).setAttribute('aria-pressed', String(i === index)))
    daylight(index - 1)
  }
  selectTime(initial + 1)
  input('localHour').oninput = () => selectTime(-1)
  lighting.forEach(([id], i) => {
    byId(id).onclick = () => {
      selectTime(i)
      dismiss(true)
    }
  })
  time.onclick = () => {
    if (!options.hidden) return dismiss(true)
    dismiss()
    options.hidden = false
    time.setAttribute('aria-expanded', 'true')
  }
  function openViews(focusTools = false) {
    dismiss()
    menu.hidden = false
    trigger.setAttribute('aria-expanded', 'true')
    tabs(showingDistricts)
    page(false, focusTools ? 'tour' : undefined)
  }
  trigger.onclick = () => (menu.hidden ? openViews(true) : dismiss(true))
  byId('options').onclick = () => page(true, 'back')
  byId('back').onclick = () => page(false, 'options')
  const closeOutside = (ev: Event) => {
    const target = ev.target as Element
    if (!menu.hidden && !target.closest('#locations,#places')) dismiss()
    if (!options.hidden && !target.closest('#timeOptions,#autoLight')) dismiss()
  }
  // Consume a tap that closes the menu before OrbitControls starts a new movement.
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (menu.hidden && options.hidden) return
      if (event.target === byId('world')) {
        event.stopPropagation()
        event.preventDefault()
      } else closeOutside(event)
    },
    true,
  )
  // On a touchscreen the browser can re-target the synthetic click if the
  // zoom controls reappear under the pointer. Keep them hidden until click.
  byId('world').addEventListener('click', () => dismiss(true))
  document.addEventListener('focusin', closeOutside)
  return openViews
}
export function dismiss(focus = false) {
  const choosingTime = !byId('timeOptions').hidden
  const menu = byId(choosingTime ? 'timeOptions' : 'locations')
  if (menu.hidden) return
  const trigger = byId(choosingTime ? 'autoLight' : 'places')
  if (focus) trigger.focus({ preventScroll: true })
  trigger.setAttribute('aria-expanded', 'false')
  menu.hidden = true
  if (choosingTime) return
  byId('journal').hidden = byId('radio').hidden = true
  byId('settings').hidden = true
  byId('explore').hidden = false
}
export function changeButton(id: string, i: keyof typeof icons, label: string, content = '') {
  const el = byId(id)
  el.title = label
  el.setAttribute('aria-label', label)
  el.innerHTML = icon(i) + content
}
