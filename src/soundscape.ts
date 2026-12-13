// Track only the nearest audible vehicle per direction, including repeated
// districts. Positions are measured in metres from the current point of focus.
export function trafficField() {
  const lanes = Array.from({ length: 2 }, () => ({ dx: 0, dz: 0, speed: 0, bus: false, range: Infinity }))
  let x = 0,
    z = 0
  return {
    lanes,
    reset(focusX: number, focusZ: number) {
      x = focusX
      z = focusZ
      for (const lane of lanes) lane.range = Infinity
    },
    car(px: number, pz: number, speed: number, bus: boolean) {
      const dx = px - x,
        dz = pz - z
      if (Math.abs(dx) > 42 || Math.abs(dz) > 36) return
      const lane = lanes[speed < 0 || Object.is(speed, -0) ? 1 : 0]
      const range = Math.hypot(dx, dz)
      if (range >= lane.range) return
      lane.dx = dx
      lane.dz = dz
      lane.speed = speed
      lane.bus = bus
      lane.range = range
    },
  }
}
type Traffic = ReturnType<typeof trafficField>
export type ListeningPoint = {
  x: number
  z: number
  rain: number
  hour: number
  density: number
  angle: number
  span: number
  traffic: Traffic
  moving: boolean
}

// Non-verbal walla. Small clusters of voices take breaths between phrases.
// Glottal pulses excite two damped vowel resonances, with a little breath
// at syllable boundaries. Offset each phrase across the loop seam.
export function crowdTrack(rate: number, duration: number) {
  const buffer = new Float32Array(rate * duration)
  const vowels = [
    [730, 1210],
    [345, 2240],
    [560, 1770],
    [510, 890],
    [370, 1080],
    [560, 1420],
  ]
  for (let voice = 0; voice < 16; voice++) {
    const register = voice % 2 === 0 ? 115 : 192
    const pitch = register * (0.82 + 0.35 * Math.random())
    const size = 0.83 + pitch / 800
    let sample = Math.floor(Math.random() * rate * 0.8)
    const offset = Math.floor(Math.random() * buffer.length)
    while (sample < buffer.length) {
      const count = 3 + Math.floor(Math.random() * 9)
      const slope = Math.random() * 0.42 - 0.28
      for (let j = 0; j < count; j++) {
        const [a, b] = vowels[Math.floor(Math.random() * vowels.length)]
        const f = pitch * (0.94 + 0.18 * Math.random() + (slope * j) / count)
        const length = Math.floor((0.085 + 0.18 * Math.random()) * rate)
        const gain = (0.18 + 0.82 * Math.random()) * (voice < 4 ? 1 : 0.55)
        const c1 = 1.95 * Math.cos((2 * Math.PI * a * size) / rate)
        const c2 = 1.9 * Math.cos((2 * Math.PI * b * size) / rate)
        let p = 0,
          y1 = 0,
          y2 = 0,
          z1 = 0,
          z2 = 0
        for (let i = 0; i < length; i++) {
          const u = i / length
          const breath = Math.random() - 0.5
          p += (f * (1.045 - 0.09 * u)) / rate
          const pulse = p >= 1 ? 1 : 0
          p -= pulse
          const air = pulse + 0.057 * breath
          const r1 = c1 * y1 - 0.951 * y2 + air,
            r2 = c2 * z1 - 0.903 * z2 + air
          y2 = y1
          y1 = r1
          z2 = z1
          z1 = r2
          const env = Math.min(1, u * 7, (1 - u) * 4)
          buffer[(sample + offset) % buffer.length] += gain * env * (r1 + 0.49 * r2 + 0.35 * breath * (1 - u) ** 4)
          sample++
        }
        sample += Math.floor(rate * 0.039 * Math.random())
      }
      sample += Math.floor(rate * (0.25 + 2.1 * Math.random()))
    }
  }
  let energy = 0
  for (const x of buffer) energy += x * x
  const norm = 0.141 / Math.sqrt(energy / buffer.length || 1)
  for (let i = 0; i < buffer.length; i++) buffer[i] = Math.tanh(buffer[i] * norm)
  return buffer
}

// Attenuate only the added sound of a shower, gusts and tyre spray.
// Crowd activity and bird calls still follow the full weather intensity.
const rainVolume = 0.25

export function citySounds(ctx: AudioContext, ambient: GainNode) {
  const noise = ctx.createBuffer(1, ctx.sampleRate * 7, ctx.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  const glide = (p: AudioParam, v: number, lag = 0.2) => p.setTargetAtTime(v, ctx.currentTime, lag)
  function pan(value: number) {
    const p = ctx.createStereoPanner()
    p.pan.value = value
    p.connect(ambient)
    return p
  }
  function volume(out: AudioNode) {
    const g = ctx.createGain()
    g.gain.value = 0
    g.connect(out)
    return g
  }
  function wash(out: AudioNode, frequency: number, q: number, buffer = noise, offset = Math.random() * 6) {
    const gain = volume(out)
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = frequency
    filter.Q.value = q
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true
    src.connect(filter).connect(gain)
    src.start(0, offset)
    return gain.gain
  }
  const left = pan(-0.52),
    right = pan(0.52)
  const crowd = ctx.createBuffer(1, 12000 * 13, 12000)
  crowd.getChannelData(0).set(crowdTrack(12000, 13))
  const chatter = wash(left, 740, 0.82, crowd, 0),
    tables = wash(right, 850, 0.67, crowd, 6.25)
  const surf = wash(left, 410, 0.44),
    foam = wash(right, 1450, 0.66)
  const shower = wash(pan(0.1), 4250, 0.54),
    street = wash(pan(-0.1), 158, 0.72),
    breeze = wash(right, 230, 0.38)
  // Low firing note, uneven exhaust harmonics and two bands of tyre noise.
  const wave = ctx.createPeriodicWave(
    new Float32Array(11),
    Float32Array.of(0, 0.45, 0.9, 0.24, 0.56, 0.2, 0.22, 0.09, 0.18, 0.04, 0.08),
  )
  function engine() {
    const position = pan(0)
    const motor = ctx.createOscillator()
    motor.setPeriodicWave(wave)
    const rev = volume(position)
    motor.connect(rev)
    motor.start()
    const tyres = wash(position, 570, 0.83),
      spray = wash(position, 2380, 0.8)
    return (lane: Traffic['lanes'][number], frame: ListeningPoint, t: number) => {
      const { dx, dz, range, bus, speed } = lane
      const near = 1 / (1 + (range / 8) ** 2) / (1 + frame.span / 84)
      const speedRatio = Math.min(1, Math.abs(speed) / 11)
      const pitch = (bus ? 28 : 42) + speedRatio * (bus ? 34 : 60)
      const p = (dx * Math.cos(frame.angle) - dz * Math.sin(frame.angle)) / Math.max(5, range)
      const doppler = 1 - (frame.moving ? (speed * dx) / (Math.max(4, range) * 343) : 0)
      glide(position.pan, p * 0.88, 0.11)
      glide(motor.frequency, pitch * doppler + Math.sin(t * 11.3) * 0.65, 0.13)
      glide(rev.gain, near * (bus ? 0.19 : 0.13) * (0.48 + speedRatio), 0.16)
      glide(tyres, near * speedRatio * 0.38, 0.12)
      glide(spray, near * speedRatio * (0.06 + 0.17 * frame.rain * rainVolume), 0.12)
    }
  }
  const motors = [engine(), engine()]
  function call(out: AudioNode, at: number, a: number, b: number, length: number, level: number) {
    const voice = ctx.createOscillator()
    voice.type = 'triangle'
    voice.frequency.setValueAtTime(a, at)
    voice.frequency.exponentialRampToValueAtTime(b, at + length)
    const env = volume(out)
    env.gain.setValueAtTime(0, at)
    env.gain.linearRampToValueAtTime(level, at + 0.025)
    env.gain.setValueAtTime(level * 0.82, at + length * 0.56)
    env.gain.exponentialRampToValueAtTime(0.0001, at + length)
    voice.connect(env)
    voice.start(at)
    voice.stop(at + length + 0.015)
  }
  let frame: ListeningPoint | undefined
  let nextCall = 5,
    nextHorn = 8
  function tick() {
    if (!frame || ctx.state !== 'running') return
    const t = ctx.currentTime
    const { x, z, hour, density, rain, span, traffic, moving } = frame
    const near = (cx: number, cz: number, r: number) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r))
    const dusk = Math.cos(((hour - 1) * Math.PI) / 12)
    const night = Math.min(1, Math.max(0, dusk * 2))
    const shore = Math.min(1, Math.max(0, (-z - 18) / 50))
    const road = (1 - shore) * density * (1 - 0.54 * night) * (0.33 + 0.67 * Math.exp(-Math.abs(z) / 31))
    const plaza = Math.max(
      near(-15, -15, 23),
      near(-199, -12, 29),
      near(-297, -107, 31),
      near(96, 153, 37),
      near(194, -106, 24),
    )
    const social = Math.max(
      plaza * (1 - night * 0.27),
      near(11, -68, 48) * (1 - night * 0.95),
      near(-8, 0, 39) * 0.77,
      near(34, -89, 21) * 0.78,
      0.16 * (1 - shore),
    )
    const voices = (social * density * (1 - 0.69 * rain)) / (1 + span / 125)
    glide(chatter, 0.5 * voices, 0.48)
    glide(tables, 0.46 * voices, 0.58)
    const swell = (1 + Math.sin(t * 1.12 + 0.4 * Math.sin(0.3 * t))) / 2
    glide(surf, shore * (0.08 + swell * 0.19))
    glide(foam, shore * (0.013 + 0.09 * swell ** 3))
    glide(shower, 0.14 * rain * rainVolume)
    glide(street, road * (0.21 + 0.095 * Math.cos(t * 0.76) ** 4))
    glide(breeze, 0.034 + 0.041 * rain * rainVolume)
    motors.forEach((drive, i) => drive(traffic.lanes[i], frame!, t))
    if (t > nextHorn && moving) {
      nextHorn = t + 12 + Math.random() * 26
      const queue = traffic.lanes.find((v) => v.range < 20 && Math.abs(v.speed) < 1)
      if (queue && density > 0.2) {
        const out = queue.dx * Math.cos(frame.angle) - queue.dz * Math.sin(frame.angle) > 0 ? right : left
        for (const f of [397, 499]) call(out, t, f, f - 7, 0.24, 0.031)
      }
    }
    if (t > nextCall) {
      nextCall = t + 7 + Math.random() * 12
      if (shore > 0.45 && night < 0.4 && rain < 0.2) {
        call(left, t, 1080, 660, 0.51, 0.012)
        call(left, t + 0.41, 996, 816, 0.36, 0.007)
      }
    }
  }
  window.setInterval(tick, 90)
  return (listener: ListeningPoint) => {
    frame = listener
  }
}
