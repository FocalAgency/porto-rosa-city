import { skyTime, dayLength } from './daylight'
import { harbour } from './harbour'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { studio, cameraDistance } from './render'
import { neighbourhoods } from './districts'
import { Kit } from './kit'
import { coast } from './coast'
import { city } from './city'
import { createLife } from './life'
import { frames, interpolate, names, tourPosition, type Frame } from './frames'
import { toolbar, byId, input, dismiss, changeButton } from './interface'

const canvas = document.querySelector('canvas')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const { clamp, degToRad: rad, radToDeg: deg } = T.MathUtils
type Subject = 'taxi' | 'boat' | 'gull'
const labels = { taxi: 'Yellow taxi', boat: 'Speedboat', gull: 'Seagull' }
const duration = 86
const rideHint = 'Open the city menu and press play'
const paint = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
async function stage(percent: number, label: string) {
  byId('stage').textContent = label
  byId('percent').textContent = percent + '%'
  document.querySelector('progress')!.value = percent
  await paint()
}
async function start() {
  harbour()
  await stage(5, 'Opening Porto Rosa')
  await (byId('cover') as HTMLImageElement).decode()
  await stage(12, 'Preparing the harbour')
  const { renderer, scene, camera, resize, render, light } = studio(canvas)
  const land = new Kit(864),
    water = coast(land, scene)
  const waterfront = land.build()
  scene.add(waterfront)
  await stage(30, 'Building the streets')
  const centre = city(scene)
  await stage(42, 'Opening the coast')
  const districts = neighbourhoods(scene, renderer)
  await stage(54, 'Starting city traffic')
  const life = await createLife(scene)
  await stage(68, 'Setting up the camera')
  const controls = new OrbitControls(camera, canvas)
  controls.enabled = false
  controls.enableDamping = false
  controls.minPolarAngle = rad(12)
  controls.maxPolarAngle = rad(76)
  controls.zoomSpeed = 1
  controls.rotateSpeed = 0.65
  controls.screenSpacePanning = false
  const target = controls.target
  let elapsed = 0,
    moving = !reduced,
    lighting = 0,
    goal = -1,
    dawn = 0,
    sun = 0,
    clock = 0,
    hand = -1
  let tour = false,
    running = false,
    progress = 0,
    speed = 1,
    tracking: Subject | null = null
  let selectedId: number | undefined
  let active = 0,
    dirty = true,
    scaled = 100,
    hintTimer = 0
  let glide: { from: Frame; to: Frame; start: number; length: number } | undefined
  const snapshot = (): Frame => [
    target.x,
    target.y,
    target.z,
    deg(controls.getAzimuthalAngle()),
    90 - deg(controls.getPolarAngle()),
    100 / camera.zoom,
  ]
  function fit() {
    const ratio = Math.max(1, innerWidth) / Math.max(1, innerHeight)
    scaled = (100 * clamp(0.61 / ratio, 1, 1.55)) / clamp(1 + (ratio - 1) * 0.24, 1, 1.27)
    scaled = Math.min(scaled, 360 / ratio)
    const w = scaled * ratio
    Object.assign(camera, { left: -w / 2, right: w / 2, top: scaled / 2, bottom: -scaled / 2 })
    controls.minZoom = 1 / 1.45
    controls.maxZoom = 100 / 9
    camera.updateProjectionMatrix()
    resize()
    if (!controls.enabled && byId('entry').classList.contains('ready')) drawCity()
    dirty = true
  }
  function pose(f: Frame) {
    target.fromArray(f)
    camera.position.setFromSphericalCoords(cameraDistance, rad(90 - f[4]), rad(f[3])).add(target)
    camera.zoom = 100 / f[5]
    camera.updateProjectionMatrix()
    controls.update()
    dirty = true
  }

  function transition(to: Frame, length = 1.22) {
    if (reduced) {
      pose(to)
      glide = undefined
      return
    }
    const from = snapshot()
    glide = { from, to, start: performance.now(), length: length * 1000 }
  }
  function place(i: number) {
    active = i
    const label = tracking ? labels[tracking] : i > 0 ? names[i] : 'Porto Rosa'
    byId('place').textContent = label
    byId('places').setAttribute('aria-label', label + ', choose a view')
    byId('announce').textContent = label
    names.forEach((_, j) => byId('view' + j).setAttribute('aria-current', String(i === j)))
  }
  function tourUI() {
    byId('progress').hidden = !tour
    const action = running ? 'Pause' : 'Resume'
    const icon = running ? 'pause' : 'play'
    changeButton(
      'tour',
      tour ? icon : 'compass',
      tour ? action + ' tour' : 'Start city tour',
      '<span>' + (tour ? action : 'City tour') + '</span>',
    )
    changeButton('playback', icon, action + ' tour')
  }
  function release() {
    if (tour) {
      tour = false
      running = false
      tourUI()
    }
    if (tracking) {
      clearRideHint()
      tracking = null
      place(-1)
    }
    glide = undefined
    dirty = true
  }
  function choose(i: number) {
    dismiss(true)
    release()
    place(i)
    transition(frames[i])
  }
  function rideFrame(s: Subject): Frame {
    const p = selectedId === undefined ? life[s] : life.position(selectedId)
    if (s === 'taxi') return [p.x, 1.8, p.z, 83, 46, 24]
    if (s === 'boat') return [p.x, -2, p.z, 19, 35, 25]
    return [p.x, p.y, p.z, 44, 31, 49]
  }
  function ride(s: Subject, id?: number) {
    dismiss(true)
    release()
    selectedId = id
    tracking = s
    place(-1)
    transition(rideFrame(s), 0.97)
    if (!moving) flash(rideHint)
  }
  function setMoving(value: boolean) {
    moving = value
    if (moving) clearRideHint()
    changeButton('motion', moving ? 'pause' : 'play', moving ? 'Pause city (Space)' : 'Animate city (Space)')
    dirty = true
  }
  function seek() {
    const i = Math.round(progress * 8) % 8
    if (i !== active) place(i)
    input('seek').value = String(Math.round(progress * 1000))
    pose(tourPosition(progress))
  }
  function playTour() {
    if (!tour) {
      release()
      tour = true
      progress = 0
      if (active !== 0 || Math.abs(camera.zoom - 100 / frames[0][5]) > 0.01) transition(frames[0], 0.89)
      place(0)
      input('seek').value = '0'
    }
    running = !running
    tourUI()
  }
  function daylight(i: number) {
    goal = i
    if (reduced) {
      const sample = skyTime(clock)
      lighting = i < 0 ? sample.light : i
      sun = i < 0 ? sample.sun : 0
      dawn = i < 0 ? sample.dawn : 0
    }
    for (let j = -1; j < 3; j++)
      byId(j < 0 ? 'autoLight' : 'light' + j).setAttribute('aria-pressed', String(i === j))
    dirty = true
  }
  function zoom(step: number) {
    release()
    camera.zoom = clamp(camera.zoom * step, controls.minZoom, controls.maxZoom)
    camera.updateProjectionMatrix()
    controls.update()
    place(-1)
  }
  function mode(type: 'photo' | 'hidden-ui' | 'normal') {
    dismiss()
    document.body.classList.toggle('photo', type === 'photo')
    byId('capture').hidden = type !== 'photo'
    document.body.classList.toggle('hidden-ui', type === 'hidden-ui')
    if (type === 'photo') byId('save').focus()
    else if (type === 'hidden-ui') canvas.focus({ preventScroll: true })
    else byId('places').focus()
    if (type === 'photo' && running) {
      running = false
      tourUI()
    }
  }
  function clearRideHint() {
    const hint = byId('hint')
    if (hint.textContent !== rideHint) return
    clearTimeout(hintTimer)
    hint.hidden = true
  }
  function flash(message: string) {
    const h = byId('hint')
    h.textContent = message
    h.hidden = false
    clearTimeout(hintTimer)
    hintTimer = window.setTimeout(() => {
      h.hidden = true
    }, 2500)
  }
  function save() {
    canvas.toBlob((blob) => {
      if (!blob) return
      const link = document.createElement('a')
      link.download =
        'Porto Rosa - ' +
        byId('place').textContent +
        ' - ' +
        (goal < 0 ? 'Showcase' : ['Day', 'Sunset', 'Night'][goal]) +
        '.png'
      link.href = URL.createObjectURL(blob)
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 8000)
    }, 'image/png')
  }
  const openViews = toolbar()
  const activity = input('activity')
  fit()
  pose(frames[0])
  place(0)
  daylight(-1)
  setMoving(moving)
  names.forEach((_, i) => (byId('view' + i).onclick = () => choose(i)))
  byId('autoLight').onclick = () => daylight(-1)
  for (let i = 0; i < 3; i++) byId('light' + i).onclick = () => daylight(i)
  byId('in').onclick = () => zoom(1.26)
  byId('out').onclick = () => zoom(1 / 1.26)
  byId('home').onclick = () => choose(0)
  byId('tour').onclick = () => {
    dismiss()
    playTour()
    byId('playback').focus({ preventScroll: true })
  }
  byId('playback').onclick = playTour
  byId('speed').onclick = () => {
    speed = speed === 1 ? 2 : speed === 2 ? 0.5 : 1
    byId('speed').textContent = speed + '×'
    byId('speed').setAttribute('aria-label', 'Tour speed, ' + speed + '×')
  }
  byId('end').onclick = () => {
    release()
    byId('places').focus()
  }
  byId('motion').onclick = () => {
    setMoving(!moving)
    dismiss(true)
  }
  byId('photo').onclick = () => mode('photo')
  byId('save').onclick = save
  byId('exit').onclick = () => mode('normal')
  byId('hide').onclick = () => mode('hidden-ui')
  input('seek').oninput = () => {
    glide = undefined
    progress = input('seek').valueAsNumber / 1000
    seek()
  }
  activity.oninput = () => {
    dirty = true
  }
  byId('quality').onchange = () => {
    resize(Number(input('quality').value))
    dirty = true
  }
  window.addEventListener('resize', fit)
  controls.addEventListener('change', () => {
    dirty = true
  })
  controls.addEventListener('start', () => {
    release()
    place(-1)
  })
  // Pick actual moving subjects first, then resolve landmark volumes along the ray.
  const ray = new T.Raycaster()
  const volumes = [
    [-14, 15, -19, 18, 31, 20],
    [-13, 1, 0, 44, 3, 17],
    [45, -1.5, 0, 72, 5, 17],
    [0, -3, -69, 172, 5, 28],
    // The quarter ends at the pavement. Its picking volume must leave both lanes clear.
    [-53, 11, -25, 54, 26, 33],
    [0, 2, -52, 143, 7, 6],
    [34, 1, -89, 8, 14, 44],
  ].map(([x, y, z, w, h, d]) => new T.Box3().setFromCenterAndSize(new T.Vector3(x, y, z), new T.Vector3(w, h, d)))
  const movingMeshes = scene.children.filter((m) => m.userData.life)
  function pick(x: number, y: number) {
    camera.updateMatrixWorld()
    ray.setFromCamera(new T.Vector2((2 * x) / innerWidth - 1, 1 - (2 * y) / innerHeight), camera)
    const hits = ray.intersectObjects(movingMeshes, false)
    let distance = Infinity,
      match = 0
    volumes.forEach((box, i) => {
      const p = ray.ray.intersectBox(box, new T.Vector3())
      if (!p) return
      const d = p.distanceTo(ray.ray.origin)
      if (d < distance) {
        distance = d
        match = i + 1
      }
    })
    const hit = hits[0]
    if (hit && hit.distance <= distance + 3.5) {
      ride(hit.object.userData.life, hit.object.userData.trackIds[hit.instanceId ?? 0])
      return
    }
    if (match) choose(match)
    else {
      const hit = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3())
      if (hit) {
        const f = snapshot()
        f[0] = hit.x
        f[1] = 4
        f[2] = Math.max(-190, hit.z)
        f[5] = Math.max(20, f[5] * 0.73)
        transition(f, 0.62)
      }
    }
  }
  let press: { id: number; x: number; y: number } | undefined
  canvas.addEventListener('pointerdown', (e) => {
    press = e.isPrimary && e.button === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY } : undefined
  })
  canvas.addEventListener('pointercancel', () => {
    press = undefined
  })
  canvas.addEventListener('pointerup', (e) => {
    if (press && press.id === e.pointerId && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 5) {
      if (document.body.classList.contains('hidden-ui')) mode('normal')
      else if (!document.body.classList.contains('photo')) pick(e.clientX, e.clientY)
    }
    press = undefined
  })
  const lower = new T.Vector3(-Infinity, -5, -190),
    upper = new T.Vector3(Infinity, 36, Infinity),
    limits = new T.Vector3()
  function bound() {
    limits.copy(target)
    target.clamp(lower, upper)
    camera.position.add(limits.subVectors(target, limits))
  }
  window.addEventListener('keydown', (e) => {
    if (!controls.enabled) return
    if (e.altKey || e.metaKey || e.ctrlKey) return
    const key = e.key.toLowerCase()
    if (key === 'escape') {
      if (document.body.matches('.photo,.hidden-ui')) mode('normal')
      else if (!byId('locations').hidden) dismiss(true)
      else if (tracking || tour) {
        release()
        byId('places').focus({ preventScroll: true })
      } else choose(0)
      return
    }
    if ((e.target as Element).matches('input,select')) return
    if (key === ' ' && (e.target as Element).matches('button')) return
    if (key === ' ') {
      setMoving(!moving)
      e.preventDefault()
    } else if (key === 'h') mode(document.body.classList.contains('hidden-ui') ? 'normal' : 'hidden-ui')
    else if (key === 'p') mode(document.body.classList.contains('photo') ? 'normal' : 'photo')
    else if (key === 'r') choose(0)
    else if (/^[1-8]$/.test(key)) choose(+key - 1)
    else if (key === '=' || key === '+') zoom(1.2)
    else if (key === '-') zoom(1 / 1.2)
    else if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'a', 's', 'd', 'w'].includes(key)) {
      e.preventDefault()
      release()
      place(-1)
      const f = snapshot(),
        inc = rad(f[3]),
        step = f[5] * 0.058
      const dx = +(key === 'd') - +(key === 'a'),
        dz = +(key === 's') - +(key === 'w')
      f[0] += step * (dx * Math.cos(inc) + dz * Math.sin(inc))
      f[2] += step * (dz * Math.cos(inc) - dx * Math.sin(inc))
      f[3] += 6 * (+(key === 'arrowright') - +(key === 'arrowleft'))
      f[4] = clamp(f[4] + 5 * (+(key === 'arrowup') - +(key === 'arrowdown')), 14, 78)
      pose(f)
      bound()
    }
  })
  function syncWorld() {
    waterfront.animate(elapsed)
    centre.animate(elapsed)
    const { radius, tiles } = districts(
      target,
      camera,
      controls.getAzimuthalAngle(),
      controls.getPolarAngle(),
      elapsed,
    )
    water(elapsed, lighting, target.x, target.z)
    const density = activity.valueAsNumber / 100
    life.update(elapsed, density, target.x, radius, target.z, tracking === 'taxi' ? selectedId : undefined, tiles)
  }
  function drawCity() {
    syncWorld()
    render(lighting, target)
  }
  let previous = performance.now()
  function loop(now: number) {
    requestAnimationFrame(loop)
    const dt = clamp((now - previous) / 1000, 0, 0.125)
    previous = now
    if (moving) elapsed += dt
    if (goal < 0 && moving) clock = (clock + dt) % dayLength
    const sky = goal < 0 ? skyTime(clock) : { light: goal, sun: 0, dawn: 0 }
    if (!dirty && !moving && !glide && !running && lighting === sky.light && sun === sky.sun && dawn === sky.dawn)
      return
    const approach = (v: number, to: number) => v + clamp(to - v, -dt * 1.14, dt * 1.14)
    lighting = approach(lighting, sky.light)
    sun = approach(sun, sky.sun)
    dawn = approach(dawn, sky.dawn)
    const tick = Math.floor((clock / dayLength) * 120)
    if (tick !== hand) {
      hand = tick
      byId('autoLight').style.setProperty('--clock', hand * 3 + 'deg')
    }
    const autoAdvance = goal < 0 && moving && lighting === sky.light && sun === sky.sun && dawn === sky.dawn
    light(lighting, sun, dawn, autoAdvance)
    life.sample(elapsed)
    if (glide) {
      const t = clamp((now - glide.start) / glide.length, 0, 1)
      const dest = tracking ? rideFrame(tracking) : glide.to
      const f = interpolate(glide.from, dest, t * t * (3 - 2 * t))
      const lift =
        Math.sin(Math.PI * t) ** 2 * Math.min(1, Math.hypot(glide.from[0] - dest[0], glide.from[2] - dest[2]) / 55)
      f[4] += 13 * lift
      f[5] += 25 * lift
      f[1] += 11 * lift
      pose(f)
      if (t === 1) glide = undefined
    } else if (tracking) pose(rideFrame(tracking))
    else if (running) {
      progress = (progress + (dt * speed) / duration) % 1
      seek()
    } else {
      bound()
      controls.update()
    }
    drawCity()
    dirty = false
  }
  document.addEventListener('visibilitychange', () => {
    previous = performance.now()
    dirty = true
  })
  canvas.addEventListener('webglcontextlost', () => flash('Restoring graphics…'))
  canvas.addEventListener('webglcontextrestored', () => {
    fit()
  })
  await stage(78, 'Preparing the light')
  let shaderFailed = false
  renderer.debug.onShaderError = () => {
    shaderFailed = true
  }
  syncWorld()
  await renderer.compileAsync(scene, camera)
  await stage(92, 'Drawing the first view')
  drawCity()
  const gl = renderer.getContext() as WebGL2RenderingContext
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
  gl.flush()
  if (fence) {
    try {
      const limit = performance.now() + 20000
      while (true) {
        const state = gl.clientWaitSync(fence, 0, 0)
        if (state === gl.WAIT_FAILED || performance.now() > limit) throw Error('GPU not ready')
        if (state !== gl.TIMEOUT_EXPIRED) break
        await paint()
      }
    } finally {
      gl.deleteSync(fence)
    }
  } else gl.finish()
  renderer.debug.onShaderError = null
  if (gl.isContextLost() || shaderFailed) throw Error('3D frame unavailable')
  await stage(100, 'City ready')
  byId('entry').classList.add('ready')
  byId('loading').hidden = true
  const enter = byId('enter')
  enter.hidden = false
  const begin = () => {
    if (controls.enabled) return
    controls.enabled = true
    window.removeEventListener('keydown', enterKey)
    if (document.activeElement === enter) enter.blur()
    const entry = byId('entry')
    entry.inert = true
    byId('controls').inert = false
    canvas.inert = false
    document.body.dataset.ready = 'true'
    openViews()
    if (reduced) entry.remove()
    else {
      entry.classList.add('leaving')
      setTimeout(() => entry.remove(), 430)
    }
    previous = performance.now()
    loop(previous)
  }
  const enterKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      begin()
    }
  }
  enter.onclick = begin
  window.addEventListener('keydown', enterKey)
}
start().catch((err) => {
  console.error(err)
  byId('loading').hidden = true
  byId('problem').hidden = false
  byId('problem').textContent =
    'The city could not load. Try again or open the file in a browser with WebGL 2 and WebAssembly enabled.'
  byId('retry').hidden = false
  byId('retry').onclick = () => location.reload()
})
