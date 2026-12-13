import * as T from 'three'
import { Boardwalk } from './boardwalk'
import { sunsetPier } from './sunset-pier'
import { marina } from './marina'
import { palmIsland } from './palm-island'

// Only rasterise close to the piers. All contact areas in a district share a
// single draw, conserving the ocean shader's budget when the player is inland.
function waterline(k: Boardwalk, time: { value: number }) {
  const points: number[] = [],
    local: number[] = [],
    shape: number[] = []
  for (const { x, z, w, d, round } of k.footprints) {
    for (const [u, v] of [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, 1],
      [1, -1],
    ]) {
      const a = u * (w / 2 + 3),
        b = v * (d / 2 + 3)
      points.push(x + a, -4.98, z + b)
      local.push(a, b)
      shape.push(w / 2, d / 2, round)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('offset', new T.Float32BufferAttribute(local, 2))
  geo.setAttribute('shape', new T.Float32BufferAttribute(shape, 3))
  const shader = new T.ShaderMaterial({
    uniforms: { time },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute vec2 offset;
      attribute vec3 shape;
      varying vec2 v, water;
      varying vec3 profile;
      void main(){
        v=offset; profile=shape; water=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      uniform float time;
      varying vec2 v, water;
      varying vec3 profile;
      void main(){
        vec2 extent=profile.xy;
        vec2 q=abs(v)/extent;
        vec2 outside=abs(v)-extent;
        float distanceToHull=length(max(outside,0.))+min(max(outside.x,outside.y),0.);
        if(profile.z>.5){
          float power=profile.z<1.5?2.65:3.57;
          float radius=pow(dot(pow(q,vec2(power)),vec2(1.)),1./power);
          distanceToHull=(radius-1.)*min(extent.x,extent.y);
        }
        float wave=sin(water.y*3.+1.31*time+sin(2.*water.x))+sin(water.x*4.-time*1.34);
        float dist=distanceToHull+.12*wave;
        float shade=(1.-smoothstep(-.58,2.36,dist))*(.38+.039*wave);
        float froth=(1.-smoothstep(.01,.17,abs(dist-.34)))*smoothstep(.53,1.56,wave);
        gl_FragColor=vec4(mix(vec3(.008,.044,.095),vec3(.31,.72,.72),froth),shade+.13*froth);
        #include <colorspace_fragment>
      }`,
  })
  return new T.Mesh(geo, shader)
}
export function islands(scene: T.Scene) {
  const tide = { value: 0 }
  function district(
    name: string,
    x: number,
    z: number,
    seed: number,
    start: number,
    end: number,
    draw: (k: Boardwalk) => void,
  ) {
    const k = new Boardwalk(seed)
    draw(k)
    const group = k.build()
    group.name = name
    group.add(waterline(k, tide))
    group.position.x = x
    const bounds = new T.Sphere(new T.Vector3(x, 2, z), 64)
    // Walkers traverse the entire causeway. The default bounds only cover
    // their positions at rest, and would cull limbs while zoomed in.
    const localBounds = new T.Sphere(new T.Vector3(0, 2, z), bounds.radius)
    for (const mesh of group.children) {
      if (mesh instanceof T.InstancedMesh && mesh.instanceMatrix.usage === T.DynamicDrawUsage)
        mesh.boundingSphere = localBounds
    }
    scene.add(group)
    return { k, group, bounds, start, end, revision: 0 }
  }
  const sites = [
    district('Sunset Pier', -297, -105, 590, 9, 26, sunsetPier),
    district('Marina District', 194, -102, 102, 6, 23, marina),
    district('Palm Island', 293, -122, 335, 8, 21, palmIsland),
  ]
  const frustum = new T.Frustum(),
    vp = new T.Matrix4()
  return (
    time: number,
    hour: number,
    density: number,
    rain: number,
    seed: number,
    camera?: T.OrthographicCamera,
  ) => {
    tide.value = time
    if (camera) {
      camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    }
    for (const site of sites) {
      const { k, group, bounds, start, end } = site
      group.visible = !camera || frustum.intersectsSphere(bounds)
      if (!group.visible) continue
      const local = hour < 4 ? hour + 24 : hour
      const open =
        T.MathUtils.smoothstep(local, start - 1, start + 1) * (1 - T.MathUtils.smoothstep(local, end - 1, end + 1))
      const crowd = open * density * (1 - 0.9 * rain)
      // A time or activity override must take effect even while motion is paused.
      if (k.crowd !== crowd || k.guestSeed !== seed || k.open !== open) site.revision++
      k.open = open
      k.guestSeed = seed
      k.crowd = crowd
      group.animate(time, site.revision)
    }
  }
}
