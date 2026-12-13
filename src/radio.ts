import { citySounds, type ListeningPoint } from './soundscape.ts'
import { byId, input } from './interface'

// Independent early reflections on the left and right widen the image.
// The high-pass and pre-delay keep bass and lead vocals in the dry mix.
function reflections(
  ctx: AudioContext,
  source: AudioNode,
  output: GainNode,
  { amount, delay, cutoff }: { amount: number; delay: number; cutoff: number },
) {
  const rate = ctx.sampleRate
  const tail = ctx.createBuffer(2, Math.ceil(rate * 0.72), rate)
  for (let channel = 0; channel < 2; channel++) {
    const data = tail.getChannelData(channel)
    const start = Math.round(rate * (delay + channel * 0.009))
    let energy = 0
    for (let i = start; i < data.length; i++) {
      const t = (i - start) / rate
      const sample = (Math.random() * 2 - 1) * Math.min(1, t * 110) * Math.exp(-10 * t)
      data[i] = sample
      energy += sample * sample
    }
    const scale = 0.88 / Math.sqrt(energy)
    for (let i = start; i < data.length; i++) data[i] *= scale
    data[start] = 0.35
    data[start + Math.round(rate * (channel ? 0.021 : 0.042))] = -0.22
  }
  const filter = ctx.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.value = cutoff
  const damping = ctx.createBiquadFilter()
  damping.type = 'lowpass'
  damping.frequency.value = 6400
  const reverb = ctx.createConvolver()
  reverb.normalize = false
  reverb.buffer = tail
  const wet = ctx.createGain()
  wet.gain.value = amount
  source.connect(filter).connect(damping).connect(reverb).connect(wet).connect(output)
}

const initialVolume = 40
const cityLevel = 0.25

// Use one player for the title and city so entry never restarts the song.
function studio(context: AudioContext, player: HTMLAudioElement) {
  const output = context.createDynamicsCompressor()
  output.threshold.value = -14
  output.ratio.value = 4
  output.connect(context.destination)
  function bus(parent: AudioNode, volume = 0) {
    const gain = context.createGain()
    gain.gain.value = volume
    gain.connect(parent)
    return gain
  }
  const ambient = bus(output),
    music = bus(output)
  // Split before each volume control so muting also silences its reverb.
  const track = context.createMediaElementSource(player)
  track.connect(music)
  reflections(context, track, music, { amount: 0.08, delay: 0.035, cutoff: 245 })
  // Prepare the city sounds only on entry.
  let update: ReturnType<typeof citySounds> | undefined
  let point: ListeningPoint | undefined
  function move(frame: ListeningPoint) {
    point = frame
    update?.(frame)
  }
  const smooth = (param: AudioParam, value: number, lag: number) =>
    param.setTargetAtTime(value, context.currentTime, lag)
  function levels(city: boolean, level: number) {
    const audible = !document.hidden && (city || level > 0)
    if (city && !update) {
      const source = bus(ambient, 1)
      reflections(context, source, ambient, { amount: 0.14, delay: 0.019, cutoff: 160 })
      update = citySounds(context, source)
      if (point) update(point)
    }
    smooth(ambient.gain, city ? cityLevel : 0, 0.28)
    smooth(music.gain, level, 0.05)
    if (!audible || !level) player.pause()
    if (!audible) return context.suspend()
    const running = context.resume()
    if (level && player.paused) return Promise.all([running, player.play()])
    return running
  }
  return {
    move,
    levels,
    suspended: () => context.state === 'suspended',
    playing: () => context.state === 'running' && !player.paused && player.readyState >= 2,
  }
}

export function radio() {
  const m = input('music')
  const player = byId('airplay') as HTMLAudioElement
  const button = byId('listen')
  const tune = byId('tune') as HTMLButtonElement
  const station = byId('station')
  let engine: ReturnType<typeof studio> | undefined
  let startLoading: ((enterWhenReady: boolean) => void) | undefined
  let blocked = false
  let entered = false,
    muted = false,
    revision = 0,
    volume = initialVolume
  const notices = [byId('soundStatus'), byId('radioStatus')]
  const onAir = byId('onAir')
  function message(text: string) {
    for (const el of notices) {
      el.textContent = text
      el.hidden = !text
    }
  }
  function display() {
    const on = !muted && m.valueAsNumber > 0
    button.textContent = muted ? 'Unmute sound' : 'Mute sound'
    byId('sound').classList.toggle('on', !muted && entered)
    const playing = on && !!engine?.playing()
    for (const control of [tune, station]) control.setAttribute('aria-pressed', String(playing))
    const label = playing ? 'On air' : blocked ? 'Play music' : on ? 'Tuning…' : 'Tune in'
    tune.toggleAttribute('data-playing', playing)
    onAir.textContent = label
    byId('tunerState').textContent = label
    station.style.setProperty('--angle', m.valueAsNumber * 2.6 - 130 + 'deg')
    m.setAttribute('aria-valuetext', m.value + '%')
  }
  async function mix() {
    const request = ++revision
    blocked = false
    display()
    try {
      if (!engine) {
        engine = studio(new AudioContext(), player)
      }
      await engine.levels(entered && !muted, muted ? 0 : m.valueAsNumber / 100)
      if (request === revision) display()
    } catch (error) {
      if (request !== revision) return
      // A browser may require user activation before audible playback.
      // Keep FM selected and retry on interaction, without an error banner.
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        blocked = true
        display()
        return
      }
      if (m.valueAsNumber > 0 && engine) {
        m.value = '0'
        message('Could not play Porto Rosa FM. Tune in to retry.')
        void mix()
      } else {
        muted = true
        display()
        message('Sound unavailable. Please try again.')
      }
    }
  }
  function releaseIntro(enterWhenReady: boolean) {
    startLoading?.(enterWhenReady)
    startLoading = undefined
  }
  tune.disabled = false
  tune.onclick = station.onclick = () => {
    message('')
    m.value = !blocked && !muted && m.valueAsNumber > 0 ? '0' : String(volume)
    muted = false
    void mix()
    releaseIntro(false)
  }
  button.onclick = () => {
    muted = !muted
    message('')
    void mix()
  }
  m.oninput = () => {
    if (m.valueAsNumber) volume = m.valueAsNumber
    muted = false
    message('')
    void mix()
  }
  player.addEventListener('playing', display)
  player.addEventListener('pause', display)
  const activate = (event: Event) => {
    if (event.target instanceof Element && event.target.closest('#welcomeRadio')) return
    if (
      event instanceof KeyboardEvent &&
      (event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.key === 'Tab')
    )
      return
    if (!muted && m.valueAsNumber && !engine?.playing()) void mix()
    const start =
      event instanceof KeyboardEvent
        ? event.key === 'Enter'
        : event.target instanceof Element && !!event.target.closest('#enter')
    releaseIntro(start)
  }
  document.addEventListener('click', activate)
  document.addEventListener('keydown', activate)
  document.addEventListener('visibilitychange', () => {
    if (engine) void mix()
  })
  m.value = String(initialVolume)
  void mix()
  return {
    // A locked AudioContext can leave resume() pending without rejecting.
    // Never await the media promise itself before presenting the controls.
    waitForStart() {
      if (muted || !m.valueAsNumber || document.hidden || (!blocked && !engine?.suspended())) return null
      blocked = true
      display()
      return new Promise<boolean>((resolve) => {
        startLoading = resolve
      })
    },
    enter() {
      document.removeEventListener('click', activate)
      document.removeEventListener('keydown', activate)
      entered = true
      void mix()
    },
    move(frame: ListeningPoint) {
      engine?.move(frame)
    },
  }
}
