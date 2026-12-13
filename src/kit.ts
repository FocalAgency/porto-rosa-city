import * as T from 'three'

type Color = string | number
type Point = [number, number, number]
type Animate = (time: number, pose: T.Object3D) => void
type Motion = { pivot: T.Vector3; sample: Animate; transform: T.Matrix4; parent?: Motion }
type Batch = { geo: T.BufferGeometry; matrices: number[]; colors: number[]; motions?: Motion[] }

// Only moving instances need new matrices. Keep the building geometry and its GPU buffers untouched.
function playback(motions: Motion[], batches: { mesh: T.InstancedMesh; parts: Motion[]; rest: number[] }[]) {
  const pose = new T.Object3D()
  pose.rotation.order = 'YXZ'
  let previous = -1,
    previousState = 0
  return (time: number, state = 0) => {
    if (previous === time && previousState === state) return
    previousState = state
    previous = time
    for (const { pivot, transform, sample, parent } of motions) {
      pose.position.set(0, 0, 0)
      pose.rotation.set(0, 0, 0)
      pose.scale.setScalar(1)
      sample(time, pose)
      // Rotate around the original joint, then apply the parent's movement (e.g. a swimmer's stroke).
      transform.makeRotationFromQuaternion(pose.quaternion).scale(pose.scale)
      tmp.copy(pivot).applyMatrix4(transform)
      transform.setPosition(tmp.subVectors(pivot, tmp).add(pose.position))
      if (parent) transform.premultiply(parent.transform)
    }
    for (const { mesh, parts, rest } of batches) {
      for (let i = 0; i < parts.length; i++) {
        matrix.fromArray(rest, i * 16).premultiply(parts[i].transform)
        mesh.setMatrixAt(i, matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}
const unit = new T.BoxGeometry(),
  globe = new T.IcosahedronGeometry(1, 0)
const up = new T.Vector3(0, 1, 0),
  tmp = new T.Vector3(),
  scale = new T.Vector3()
const matrix = new T.Matrix4(),
  quat = new T.Quaternion(),
  euler = new T.Euler(),
  paint = new T.Color()
const solids = new T.MeshLambertMaterial(),
  faces = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
const lit = new T.MeshLambertMaterial()
const neon = { value: 0 }
export function setGlow(t: number) {
  neon.value = t
}
function night(mat: T.MeshLambertMaterial, sign = false) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.neon = neon
    shader.fragmentShader =
      'uniform float neon;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        sign
          ? 'outgoingLight+=diffuseColor.rgb*(neon*1.2+0.1);\n#include <opaque_fragment>'
          : 'vec3 glowColor = mix(vec3(1.,.43,.12),diffuseColor.rgb, smoothstep(.43,.88,max(diffuseColor.r,diffuseColor.g))); outgoingLight+=glowColor*neon*1.5;\n#include <opaque_fragment>',
      )
  }
}
night(lit)
// Fine stucco and aggregate marks stay anchored to the surfaces while orbiting.
solids.onBeforeCompile = (s) => {
  s.uniforms.neon = neon
  s.vertexShader =
    'varying vec3 vWorld;\n' +
    s.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n vWorld=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;',
    )
  s.fragmentShader =
    'uniform float neon; varying vec3 vWorld;\n' +
    s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    vec3 st=(floor(vWorld*13.));
    vec3 r=fract(st*.1031);
    r+=dot(r,r.yzx+33.33);
    float grain=fract((r.x+r.y)*r.z);
    vec2 uv=vec2(vWorld.x+vWorld.z, vWorld.y+.037*vWorld.z);
    float ripple=sin(uv.x*8.3+2.*sin(uv.y*4.3)) * sin(uv.y*4.7+sin(uv.x*1.4));
    float hatch=smoothstep(.79,1.,sin(uv.x*52.+sin(uv.y*3.)+uv.y*6.));
    float weather=sin(uv.x*1.36+2.1*sin(uv.y*.59))*.5+.5;
    outgoingLight*=.996 +.058*ripple+.178*(grain-.5)-.14*step(.962,grain)-weather*hatch*.15;
    outgoingLight+=vec3(.016,.015,.006)*weather*(1.-min(neon,1.));
    if(neon>.001){
      float across=abs(vWorld.z);
      float lamp=abs(mod(vWorld.x-9.+7.2,14.4)-7.2);
      float z=across-5.35;
      vec3 shine=vec3(1.,.37,.08)*exp(-.148*(lamp*lamp+z*z))*.57;
      shine+=exp(-.46*abs(across-8.6))*(.38+.24*sin(vWorld.x*.58))*mix(vec3(.92,.023,.20),vec3(.06,.51,.79),.5+.5*sin(vWorld.x*.31));
      outgoingLight+=neon*neon*shine*(1.-smoothstep(.2,3.4,abs(vWorld.y)));
    }
    #include <opaque_fragment>
  `,
    )
}
const foliage = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
// Drooping leaflets drawn in two ranks along an arching midrib.
function crown() {
  const pos: number[] = [],
    cols: number[] = []
  for (let n = 0; n < 13; n++) {
    const ang = 2.4 * n,
      c = Math.cos(ang),
      s = Math.sin(ang),
      l = 1 - 0.33 * (n / 13),
      a = n / 13
    const point = (r: number, side: number, h: number) => [
      c * r * l - s * side,
      Math.sin(2.6 * r) * 0.35 + (a - 0.66) * r + h,
      s * r * l + c * side,
    ]
    const color = new T.Color(['#1a7660', '#33904d', '#3a854f', '#559c3e', '#216b57', '#68ac3f'][n % 6])
    for (let i = 0; i < 7; i++)
      for (const sign of [-1, 1]) {
        const r = i / 7,
          width = sign * (0.035 + 0.105 * Math.sin(r * Math.PI))
        const p = point(r, 0, 0),
          q = point(r + 0.144, 0, 0)
        pos.push(
          ...p,
          ...q,
          ...point(r + 0.14, width, -0.075),
          ...q,
          ...point(r + 0.24, width * 0.82, -0.105),
          ...point(r + 0.14, width, -0.075),
        )
        for (let v = 0; v < 6; v++) cols.push(...color.toArray())
      }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(cols, 3))
  g.computeVertexNormals()
  return g
}
const leaves = crown()
type Sign = {
  x: number
  y: number
  z: number
  w: number
  h: number
  text: string
  fg: Color
  bg: Color
  ry: number
}
export class Kit {
  private seed: number
  private batches = new Map<string, Batch>()
  private motions: Motion[] = []
  private joint?: Motion
  private points: number[] = []
  private colors: number[] = []
  private lettering: Sign[] = []
  constructor(seed = 42) {
    this.seed = seed
  }
  rnd() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
    return this.seed / 4294967296
  }
  motion(pivot: Point, sample: Animate, draw: () => void) {
    const parent = this.joint
    this.joint = { pivot: new T.Vector3(...pivot), sample, transform: new T.Matrix4(), parent }
    this.motions.push(this.joint)
    draw()
    this.joint = parent
  }
  private add(
    key: string,
    geo: T.BufferGeometry | (() => T.BufferGeometry),
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: Color,
    ry = 0,
    rx = 0,
    rz = 0,
    q?: T.Quaternion,
  ) {
    if (this.joint) key = 'moving:' + key
    let b = this.batches.get(key)
    if (!b) {
      b = { geo: typeof geo === 'function' ? geo() : geo, matrices: [], colors: [] }
      this.batches.set(key, b)
    }
    matrix.compose(tmp.set(x, y, z), q ?? quat.setFromEuler(euler.set(rx, ry, rz, 'YXZ')), scale.set(w, h, d))
    if (this.joint) (b.motions ??= []).push(this.joint)
    b.matrices.push(...matrix.elements)
    paint.set(color)
    b.colors.push(paint.r, paint.g, paint.b)
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: Color, ry = 0, rx = 0, rz = 0) {
    this.add('box', unit, x, y, z, w, h, d, color, ry, rx, rz)
  }
  glow(x: number, y: number, z: number, w: number, h: number, d: number, color: Color, ry = 0) {
    this.add('lit', unit, x, y, z, w, h, d, color, ry)
  }
  cyl(
    x: number,
    y: number,
    z: number,
    rt: number,
    rb: number,
    h: number,
    color: Color,
    n = 10,
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    const r = Math.max(rt, rb, 0.0001),
      top = Math.round((rt / r) * 20) / 20,
      bottom = Math.round((rb / r) * 20) / 20
    this.add(
      'c' + [n, top, bottom],
      () => new T.CylinderGeometry(top, bottom, 1, n),
      x,
      y,
      z,
      r,
      h,
      r,
      color,
      ry,
      rx,
      rz,
    )
  }
  ball(x: number, y: number, z: number, rx: number, ry: number, rz: number, color: Color) {
    this.add('ball', globe, x, y, z, rx, ry, rz, color)
  }
  rod(ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number, color: Color, n = 6) {
    const len = tmp.set(bx - ax, by - ay, bz - az).length()
    if (len < 1e-5) return
    quat.setFromUnitVectors(up, tmp.normalize())
    this.add(
      'c' + [n, 1, 1],
      () => new T.CylinderGeometry(1, 1, 1, n),
      (ax + bx) / 2,
      (ay + by) / 2,
      (az + bz) / 2,
      r,
      len,
      r,
      color,
      0,
      0,
      0,
      quat,
    )
  }
  tri(a: Point, b: Point, c: Point, color: Color) {
    this.points.push(...a, ...b, ...c)
    paint.set(color)
    for (let i = 0; i < 3; i++) this.colors.push(paint.r, paint.g, paint.b)
  }
  sign(x: number, y: number, z: number, w: number, h: number, text: string, fg: Color, bg: Color, ry = 0) {
    this.lettering.push({ x, y, z, w, h, text, fg, bg, ry })
  }
  palm(x: number, y: number, z: number, h: number) {
    const lean = this.rnd() * 6.28,
      dx = Math.sin(lean) * h * 0.107,
      dz = Math.cos(lean) * h * 0.107
    for (let j = 0; j < 4; j++) {
      const a = j / 4,
        b = (j + 1) / 4
      this.rod(
        x + dx * a * a,
        y + h * a,
        z + dz * a * a,
        x + dx * b * b,
        y + h * b,
        z + dz * b * b,
        h * (0.025 - 0.003 * j),
        ['#795148', '#8d6350', '#996349', '#6c5741'][j],
        7,
      )
    }
    const size = h * (0.33 + this.rnd() * 0.1)
    // A coastal breeze travels from tree to tree. The crown stays attached to the trunk.
    const phase = x * 0.29 + z * 0.17 + h
    this.motion(
      [x + dx, y + h, z + dz],
      (t, p) => {
        p.rotation.z = 0.068 * Math.sin(t * 1.53 + phase) + 0.024 * Math.sin(t * 2.65 + lean)
        p.rotation.x = 0.041 * Math.sin(t * 1.21 + phase)
      },
      () => this.add('leaves', leaves, x + dx, y + h, z + dz, size, size, size, 0xffffff, lean),
    )
    this.ball(x + dx, y + h - 0.17, z + dz, 0.33, 0.36, 0.33, '#493b36')
  }
  umbrella(x: number, y: number, z: number, r: number, color: Color) {
    const h = y + 1.45 * r
    this.rod(x, y, z, x, h, z, 0.036, '#e7d4ac')
    const pt = (i: number, s: number): Point => [
      x + r * s * Math.cos((i * Math.PI) / 6),
      h - r * (0.16 * s + 0.24 * s * s),
      z + r * s * Math.sin((i * Math.PI) / 6),
    ]
    for (let i = 0; i < 12; i++) {
      const c = i % 2 ? color : '#fff9e5'
      this.tri([x, h, z], pt(i, 0.6), pt(i + 1, 0.6), c)
      this.tri(pt(i, 0.6), pt(i, 1), pt(i + 1, 1), c)
      this.tri(pt(i, 0.6), pt(i + 1, 1), pt(i + 1, 0.6), c)
    }
    this.ball(x, h + 0.016, z, 0.078, 0.075, 0.078, color)
  }
  build() {
    const group = new T.Group()
    const moving: { mesh: T.InstancedMesh; parts: Motion[]; rest: number[] }[] = []
    for (const [batchKey, b] of this.batches) {
      const key = batchKey.replace(/^moving:/, '')
      const mesh = new T.InstancedMesh(
        b.geo,
        key === 'lit' ? lit : key === 'leaves' ? foliage : solids,
        b.colors.length / 3,
      )
      mesh.instanceMatrix.array.set(b.matrices)
      if (b.motions) {
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
        mesh.computeBoundingSphere()
        // Conservative travel allowance for the local motions, including the pool lane.
        mesh.boundingSphere!.radius += 5
        moving.push({ mesh, parts: b.motions, rest: b.matrices })
      }
      mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(b.colors), 3)
      mesh.castShadow = mesh.receiveShadow = true
      group.add(mesh)
    }
    if (this.points.length) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(this.points, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
      g.computeVertexNormals()
      const mesh = new T.Mesh(g, faces)
      mesh.castShadow = mesh.receiveShadow = true
      group.add(mesh)
    }
    if (this.lettering.length) group.add(signs(this.lettering))
    this.batches.clear()
    this.points = []
    this.colors = []
    this.lettering = []
    const animate = playback(this.motions, moving)
    this.motions = []
    return Object.assign(group, { animate })
  }
}
// Pack the hand-lettered shopfronts into one mipmapped atlas.
function signs(entries: Sign[]) {
  const cv = document.createElement('canvas'),
    ctx = cv.getContext('2d')!,
    coords: number[] = [],
    uv: number[] = []
  const cols = 8,
    rows = Math.ceil(entries.length / cols),
    w = 256,
    h = 80
  cv.width = w * cols
  cv.height = h * rows
  entries.forEach(({ x, y, z, w: width, h: height, text, fg, bg, ry }, i) => {
    const u = (i % cols) * w,
      v = Math.floor(i / cols) * h
    ctx.fillStyle = '#' + paint.set(bg).getHexString()
    ctx.fillRect(u, v, w, h)
    ctx.fillStyle = '#' + paint.set(fg).getHexString()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '900 59px Arial, sans-serif'
    ctx.fillText(text, u + w * 0.5, v + h * 0.54, w * 0.88)
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      coords.push(
        x + (a - 0.5) * width * Math.cos(ry),
        y + (b - 0.5) * height,
        z - (a - 0.5) * width * Math.sin(ry),
      )
      uv.push((u + 3 + a * (w - 6)) / cv.width, 1 - (v + 3 + (1 - b) * (h - 6)) / cv.height)
    }
  })
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  const mat = new T.MeshLambertMaterial({
    map: tex,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  })
  night(mat, true)
  return new T.Mesh(g, mat)
}
