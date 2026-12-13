import * as T from 'three'
import { rainShader } from './rain'
import { setGlow } from './kit'
const palette = (a: string, b: string, c: string, t: number) =>
  new T.Color(t <= 1 ? a : b).lerp(new T.Color(t <= 1 ? b : c), t <= 1 ? t : t - 1)
export const cameraDistance = 800
const near = 0.1,
  far = 1800
export function studio(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, near, far)
  const sun = new T.DirectionalLight()
  const sunOffset = new T.Vector3()
  const sky = new T.HemisphereLight()
  const ambient = new T.AmbientLight()
  scene.add(sun, sky, ambient, sun.target)
  sun.castShadow = true
  const sh = sun.shadow
  sh.mapSize.set(3072, 3072)
  sh.normalBias = 0.034
  sh.bias = -0.00018
  sh.radius = 1
  Object.assign(sh.camera, { left: -103, right: 103, top: 98, bottom: -98, near: 0.5, far: 430 })
  let lastCloud = 0
  let last = -1,
    lastOffset = 0,
    lastDawn = 0
  const morning = new T.Color('#fff0bf'),
    morningSky = new T.Color('#c4c9fb')
  function light(t: number, offset = 0, dawn = 0, automatic = false, cloud = 0) {
    if (t === last && offset === lastOffset && dawn === lastDawn && lastCloud === cloud) return
    lastCloud = cloud
    last = t
    lastOffset = offset
    lastDawn = dawn
    const dusk = 1 - Math.abs(t - 1),
      night = Math.max(0, t - 1)
    sky.color.copy(palette('#e1e6ff', '#fdbbd5', '#8da8ff', t))
    sky.color.lerp(morningSky, dawn * 0.84)
    sky.groundColor.copy(palette('#e5b49b', '#bc719a', '#7b55a7', t))
    sky.intensity = 1.21 + 0.03 * dusk - 0.58 * night
    ambient.color.copy(palette('#fff9f6', '#ffd8e3', '#637cff', t))
    ambient.intensity = 0.34 + 0.13 * dusk + 0.14 * night
    sun.color.copy(palette('#ffe4c2', '#ff9941', '#739cff', t))
    sun.color.lerp(morning, dawn * 0.62)
    sun.intensity = 2.82 - 0.28 * dusk - 1.89 * night
    sun.intensity *= 1 - 0.57 * cloud
    sky.intensity += 0.13 * cloud
    sunOffset.set(
      -94 - 30 * dusk + offset * 77 + dawn * 101,
      145 - 94 * dusk,
      132 - 124 * dusk + 52 * dawn + 6 * offset,
    )
    sun.position.copy(sun.target.position).add(sunOffset)
    scene.background = palette('#ffecce', '#ffab7d', '#21295c', t)
    setGlow(dusk * 0.58 + night * 1.1)
    // Slow movement uses the normal shadow refresh interval. Deliberate switches
    // also update the last frame when the city is paused.
    if (!automatic) renderer.shadowMap.needsUpdate = true
  }
  light(0)
  // Ink traced on the depth discontinuities, plus a light keyline on colour seams.
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    samples: 0,
  })
  target.texture.colorSpace = T.SRGBColorSpace
  const pass = new T.Scene(),
    flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const material = new T.ShaderMaterial({
    uniforms: {
      unproject: { value: new T.Matrix4() },
      air: { value: new T.Vector3() },
      aspect: { value: 1 },
      golden: { value: 0 },
      picture: { value: target.texture },
      depth: { value: target.depthTexture },
      pixel: { value: new T.Vector2() },
      weight: { value: 1 },
      night: { value: 0 },
    },
    vertexShader: 'varying vec2 v; void main(){ v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
  varying vec2 v;
  uniform sampler2D picture, depth;
  uniform vec2 pixel;
  uniform float weight, night;
  float d(vec2 a){return texture2D(depth,a).r*${far - near}-${cameraDistance - near};}
  vec3 c(vec2 a){return texture2D(picture,a).rgb;}
  ${rainShader}
  void main(){
    vec2 x=vec2(pixel.x,0.),y=vec2(0.,pixel.y);
    vec3 col=c(v);
    float dz=4.*d(v)-d(v-x)-d(v+x)-d(v-y)-d(v+y);
    float rim=smoothstep(.35,3.4,abs(dz)*weight);
    vec3 diff=(4.*col-c(v-x)-c(v+x)-c(v-y)-c(v+y));
    float seam=smoothstep(.43,2.8,length(diff));
    col=mix(col,col-diff*.12,.34);
    col=sRGBTransferOETF(vec4(max(vec3(0.),col),1.)).rgb;
    float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
    col=mix(vec3(dot(col,vec3(.299,.587,.114))),col,.925+.195*night);
    col=mix(col,vec3(.08,.045,.106),min(.65,(.48*rim+.20*seam)*weight)*(1.-night*.55));
    col=mix(col,vec3(.82,.72,.65),.059*(1.-night));
    col=col*vec3(.982,.956,1.0)+vec3(.003,.003,.017);
    // Fine offset print texture and a softer second ink stroke.
    float distanceFade=smoothstep(21.,126.,d(v));
    col=mix(col,vec3(.965,.675,.627),.225*distanceFade*(1.-night));
    float brush=fract(52.982*fract(dot(floor(gl_FragCoord.xy*.5),vec2(.06711056,.00583715))))-.5;
    vec3 edgeLight=abs(c(v+2.*x)-c(v-2.*x))+abs(c(v+2.*y)-c(v-2.*y));
    col*=1.-smoothstep(.21,1.27,length(edgeLight))*(.067+brush*.058);
    float scratch=fract(81.74*fract(dot(floor(gl_FragCoord.xy*vec2(.22,.62)),vec2(.008873,.077712))));
    col=forecast(col,v);
    col+=noise*.067+brush*.044;
    col-=.105*step(.956,scratch)*(.15+seam+rim);
    col+=vec3(.018,.019,.006)*(1.-night);
    gl_FragColor=vec4(col,1.);
  }`,
  })
  pass.add(new T.Mesh(new T.PlaneGeometry(2, 2), material))
  let quality = 1
  function resize(q = quality) {
    quality = q
    const ratio = q === 0 ? 1 : q === 2 ? 2 : Math.min(2, Math.max(1.25, devicePixelRatio))
    const w = Math.max(1, innerWidth),
      h = Math.max(1, innerHeight)
    renderer.setPixelRatio(Math.min(ratio, Math.sqrt(4900000 / (w * h))))
    renderer.setSize(w, h, false)
    const res = renderer.getDrawingBufferSize(new T.Vector2())
    target.setSize(res.x, res.y)
    material.uniforms.pixel.value.set(1 / res.x, 1 / res.y)
    material.uniforms.weight.value = q === 0 ? 0.83 : 1
    renderer.shadowMap.needsUpdate = true
  }
  let shadowTime = -1
  function render(t: number, focus: T.Vector3, seconds = 0, cloud = 0, rain = 0) {
    camera.updateMatrixWorld()
    material.uniforms.unproject.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse)
    material.uniforms.air.value.set(cloud, rain, seconds % 10000)
    material.uniforms.aspect.value = camera.right / camera.top
    // Recenter the shadow camera at street intervals, preserving the sun direction.
    const x = Math.round(focus.x / 24) * 24,
      z = Math.round(focus.z / 24) * 24
    if (x !== sun.target.position.x || z !== sun.target.position.z) {
      sun.target.position.set(x, 0, z)
      sun.position.copy(sun.target.position).add(sunOffset)
      renderer.shadowMap.needsUpdate = true
    }
    const now = performance.now()
    if (now - shadowTime > (quality === 2 ? 45 : quality === 1 ? 100 : 250)) {
      shadowTime = now
      renderer.shadowMap.needsUpdate = true
    }
    material.uniforms.golden.value = 0.68 * Math.max(0, 1 - Math.abs(t - 1))
    material.uniforms.night.value = Math.max(0, t - 1)
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(pass, flat)
  }
  return { renderer, scene, camera, light, render, resize }
}
