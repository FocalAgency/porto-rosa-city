import * as THREE from 'three'
type Point = [number, number, number]
const ink = 0x22243c,
  chrome = 0xacc7dc,
  ivory = 0xfff4d8

// One vertex-coloured geometry per model, shared by all its instances.
export class Model {
  private xyz: number[] = []
  private colors: number[] = []
  private add(g: THREE.BufferGeometry, c: THREE.ColorRepresentation) {
    const p = g.getAttribute('position'),
      col = new THREE.Color(c)
    for (let j = 0; j < (g.index?.count ?? p.count); j++) {
      const i = g.index ? g.index.getX(j) : j
      this.xyz.push(p.getX(i), p.getY(i), p.getZ(i))
      this.colors.push(col.r, col.g, col.b)
    }
    g.dispose()
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, c: THREE.ColorRepresentation, angle = 0) {
    this.add(new THREE.BoxGeometry(w, h, d).rotateZ(angle).translate(x, y, z), c)
  }
  ball(x: number, y: number, z: number, w: number, h: number, d: number, c: number) {
    this.add(new THREE.IcosahedronGeometry(1, 0).scale(w, h, d).translate(x, y, z), c)
  }
  face(c: number, ...pts: Point[]) {
    const col = new THREE.Color(c)
    for (let i = 2; i < pts.length; i++)
      for (const v of [pts[0], pts[i - 1], pts[i]]) {
        this.xyz.push(...v)
        this.colors.push(col.r, col.g, col.b)
      }
  }
  rail(a: Point, b: Point, r: number, c: number) {
    const start = new THREE.Vector3(...a),
      end = new THREE.Vector3(...b)
    const direction = end.clone().sub(start)
    const rotation = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize(),
    )
    const center = start.lerp(end, 0.5)
    this.add(
      new THREE.CylinderGeometry(r, r, direction.length(), 5, 1, true)
        .applyQuaternion(rotation)
        .translate(center.x, center.y, center.z),
      c,
    )
  }
  // Join elliptical sections to form tapered clothing, hands and faces.
  loft(color: number, sections: [number, number, number, number?, number?][], sides = 8) {
    let last: Point[] = []
    for (const [y, w, d, x = 0, z = 0] of sections) {
      const ring = Array.from({ length: sides }, (_, i): Point => {
        const a = (2 * Math.PI * (i + 0.5)) / sides
        return [x + w * Math.cos(a), y, z + d * Math.sin(a)]
      })
      if (!last.length) this.face(color, ...ring)
      else
        for (let i = 0; i < sides; i++) {
          const next = (i + 1) % sides
          this.face(color, last[i], ring[i], ring[next], last[next])
        }
      last = ring
    }
    this.face(color, ...last.reverse())
  }
  // Faceted shoulders catch a narrow line of sun on the bodywork.
  panel(x: number, y: number, w: number, h: number, d: number, c: number, corner = 0.126, lateral = 0) {
    const ring = (y0: number, bevel: number): Point[] => {
      const u = w * 0.5 - bevel,
        v = d * 0.5 - bevel,
        cut = corner - bevel * 0.5
      return [
        [u, v - cut],
        [u, -v + cut],
        [u - cut, -v],
        [-u + cut, -v],
        [-u, -v + cut],
        [-u, v - cut],
        [-u + cut, v],
        [u - cut, v],
      ].map(([a, b]) => [x + a, y + y0, b + lateral])
    }
    const bevel = Math.min(h * 0.35, corner * 0.6)
    const foot = ring(0, 0),
      band = ring(h - bevel, 0),
      top = ring(h, bevel)
    this.face(c, ...top)
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8
      this.face(c, foot[i], foot[j], band[j], band[i])
      this.face(c, band[i], band[j], top[j], top[i])
    }
  }
  wheel(x: number, z: number, r: number) {
    const side = Math.sign(z)
    this.add(new THREE.CylinderGeometry(r, r, 0.23, 12).rotateX(Math.PI / 2).translate(x, r, z), ink)
    this.add(
      new THREE.CylinderGeometry(r * 0.58, r * 0.58, 0.04, 10)
        .rotateX(Math.PI / 2)
        .translate(x, r, z + 0.12 * side),
      chrome,
    )
    this.add(
      new THREE.CylinderGeometry(r * 0.3, r * 0.3, 0.05, 8).rotateX(Math.PI / 2).translate(x, r, z + 0.14 * side),
      ivory,
    )
  }
  build() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3))
    g.computeVertexNormals()
    return g
  }
}
