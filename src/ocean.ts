import * as THREE from 'three'
import { width } from './district-grid.ts'

const frequency = (2 * Math.PI) / width
export function beachLine(x: number) {
  const a = x * frequency
  return -71 + 3 * Math.sin(a) + 1.5 * Math.sin(3 * a) + 0.42 * Math.sin(7 * a)
}

// Both the beach mesh and the surf use the same coastline, in metres.
const swells = [
  [3.1, 0.16],
  [2.1, 0.069],
  [0.85, 0.31],
  [0.16, 0.84],
]
export function strand(x: number) {
  return (
    4.1 * THREE.MathUtils.smoothstep(x, -1, 11) * (1 - THREE.MathUtils.smoothstep(x, 25, 34)) +
    10.9 * THREE.MathUtils.smoothstep(x, -26, -14) * (1 - THREE.MathUtils.smoothstep(x, 0, 14))
  )
}

export function shore(x: number) {
  const inlet = THREE.MathUtils.smoothstep(x, -5, 8) * (1 - THREE.MathUtils.smoothstep(x, 19, 32))
  const z = swells.reduce((z, [a, f]) => z + a * Math.sin(f * x), -71) - 3.8 * inlet - strand(x)
  return THREE.MathUtils.lerp(z, beachLine(x + 150), THREE.MathUtils.smoothstep(Math.max(x - 140, -145 - x), 0, 5))
}

export function ocean(scene: THREE.Scene) {
  const uniforms = { time: { value: 0 }, light: { value: 0 } }
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 world;
      void main(){
        vec4 pos = modelMatrix * vec4(position, 1.);
        world = pos.xz;
        gl_Position = projectionMatrix * viewMatrix * pos;
      }`,
    fragmentShader: `
      uniform float time, light;
      varying vec2 world;
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        vec4 a=fract((vec4(i.x,i.x+1.,i.x,i.x+1.)*.1031+
                      vec4(i.y,i.y,i.y+1.,i.y+1.)*.2737));
        a*=a+33.33;
        a=fract(a*a);
        return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);
      }
      float band(float x, float width, float aa) {
        return 1.-smoothstep(width-aa,width+aa,abs(x));
      }
      float pier(float x) { return abs(mod(x-9.+7.2,14.4)-7.2); }
      void main(){
        vec2 p=world;
        float x=p.x, z=p.y;
        float aa=max(.025,length(fwidth(p))*.28);
        float day=max(0.,1.-light), night=max(0.,light-1.);
        float dusk=1.-day-night;
        float t=time;
        float d=-71.${swells.map(([a, f]) => ' + ' + a + '*sin(' + f + '*x)').join('')}-z;
        d-=3.8*smoothstep(-5.,8.,x)*(1.-smoothstep(19.,32.,x));
        d-=4.1*smoothstep(-1.,11.,x)*(1.-smoothstep(25.,34.,x));
        d-=10.9*smoothstep(-26.,-14.,x)*(1.-smoothstep(0.,14.,x));
        float limit=max(-85.-x,x+24.6);
        d=mix(d, -78.-z,1.-smoothstep(-1.,max(1.,d*1.26),limit));
        float hook=-80.5-.82*max(0.,-x-18.)-4.25*sin(.34*x+1.)-.9*cos(.86*x)-z;
        d=min(d,max(hook,max(-61.-x,x+11.)));
        float a=(x+150.)*${frequency};
        float beach=-71.+3.*sin(a)+1.5*sin(3.*a)+.42*sin(7.*a)-z;
        d=mix(d,beach,smoothstep(0.,5.,max(x-140.,-145.-x)));
        float wash=noise(p*.82+vec2(.3*t,.17*t));
        float patchwork=noise(p*.094+wash*.12);
        // Stretch the brushwork along the screen horizon.
        vec2 axis=vec2(viewMatrix[0][0],viewMatrix[2][0]);
        vec2 q=vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x)));
        float ripple=noise(q*vec2(1.1,5.)+vec2(-.6*t,wash*2.+.8*t));
        float fleck=noise(q*vec2(2.,9.)+vec2(.7*t,-1.1*t)+ripple*1.4);
        float jitter=(ripple-.5)*1.7+fleck-.5;
        float foam=0., glow=0., reflection=0.;
        vec3 color;
        if(z < -40. || x < -139. || x > 139.){
          // Wide, interlocking fields of printed blue. Tidal bands stay still while the wash moves.
          float shoal=noise(p*.039+vec2(1.05,.3));
          float depth=max(0.,d+(shoal-.5)*min(22.,d*.85)+1.04*patchwork);
          float blue=smoothstep(3.,70.,depth);
          float mint=1.-smoothstep(0.,6.,depth);
          color = mix(vec3(.41,.72,.76),vec3(.28,.612,.755),blue);
          color -= vec3(.035,.034,.009)*smoothstep(9.7,10.,depth);
          color += vec3(.041,.026,.018)*smoothstep(17.,17.4,depth);
          color -= vec3(.046,.039,.014)*smoothstep(28.,28.4,depth);
          color = mix(color,vec3(.55,.787,.777),mint*.68);
          color = mix(color,mix(vec3(.345,.58,.77),vec3(.20,.22,.56),blue)+mint*vec3(.47,.18,.01),dusk);
          color = mix(color,mix(vec3(.03,.36,.52),vec3(.038,.085,.285),blue)+mint*vec3(.17,.2,.15),night);
          // Torn foam curls with short, lighter echoes farther out.
          float fracture=noise(p*3.1+vec2(-.15*t,.31*t));
          float wave=d+.25*sin(x*.94+t*1.05)+.8*(wash-.5)+.26*(fracture-.5);
          float flow=sin(.64*x+.86*t)+.7*sin(1.23*x-.59*t)+.3*sin(4.8*x+t);
          float breaker=wave-.66;
          float curtain=smoothstep(.18,.45,wash+fracture*.18);
          foam=band(breaker,.109+.039*flow,aa)*curtain;
          foam+=band(breaker-.21-.14*flow,.055,aa)*curtain*step(.45,ripple);
          // Air pockets catch light ahead of each foamy crest.
          float arc=length(vec2((fract(x*.45)-.5)*2.1,breaker*.86));
          foam+=band(arc-.84-.22*fracture,.077,aa)*smoothstep(.23,.41,fracture)*step(.55,wash);
          color=mix(color,vec3(.89,.983,.982),.09*day*band(wave-1.32,1.96,1.04)*(.4+fracture));
          foam+=band(wave-1.88-.54*flow,.078,aa)*smoothstep(.33,.56,wash+.09*jitter);
          foam+=band(wave-3.73+.52*flow,.055,aa)*smoothstep(.45,.71,wash)*fracture;
          foam+=band(wave-1.55,1.44,1.05)*step(.76,fracture)*smoothstep(.22,.58,ripple);
          foam+=band(wave-4.8+flow,.09,aa)*smoothstep(.47,.62,fracture)*wash;
          foam*=1.84;
          float rock=length(vec2(x-34.,z+101.));
          foam+=band(rock-.46*wash-4.83,.29,aa)*ripple;
          foam+=band(rock-.85*wash-5.14,.11,aa)*smoothstep(.36,.7,ripple);
          float landing=band(z+116.24+jitter*.17,1.55,.48)*band(x+50.,9.5,.45);
          color*=1.-.34*landing;
          foam+=band(z+116.+jitter*.33,2.48,.5)*step(.76,fracture)*band(x+50.,9.5,.5);
          float post=length(vec2(mod(x+2.,2.)-1.,abs(z+116.)-1.2));
          foam+=band(post-.37-.17*wash,.062,aa)*landing*ripple;
          glow=band(x-34.+jitter,1.1,.8)*band(z+101.,9.,4.)*smoothstep(.24,.88,ripple);
          color*=1.-.41*band(x-34.3+jitter*.5,2.5,.7)*band(z+85.,16.,.7);
          // Broken ribbon of peach sunlight on the open water.
          color+=dusk*vec3(.69,.27,.065)*band(q.x+jitter*6.-38.,14.,11.)*ripple;
        }else{
          float edge=min(min(x-9.,81.-x),z+9.)+jitter;
          float shade=smoothstep(-1.,4.,edge);
          color=mix(vec3(.12,.246,.485),vec3(.341,.552,.792),shade*.86+patchwork*.14);
          color+=.027*step(.56,patchwork);
          color=mix(color,vec3(.18,.24,.55)+vec3(.13,.14,.22)*shade,dusk);
          color=mix(color,vec3(.024,.072,.23)+vec3(.015,.13,.145)*shade,night);
          color*=.41+.59*smoothstep(7.,15.,abs(z)+jitter);
          // Project the five arch openings through the waterline, then ripple their edges.
          vec2 slope=vec2(viewMatrix[0][2],viewMatrix[2][2])/max(viewMatrix[1][2],.3);
          float h=(abs(z)-8.35)/max(.22,sign(z)*slope.y)+jitter*1.56;
          float col=pier(x-h*slope.x+jitter);
          float arc=sqrt(max(0.,1.-pow(min(1.,(7.2-col)/5.94),2.)))*4.2;
          reflection=smoothstep(arc-.3,arc+.3,h)*(1.-smoothstep(5.4,7.,h));
          color=mix(color,vec3(.831,.817,.895)*day+vec3(1.,.51,.61)*dusk+vec3(.64,.18,.45)*night,reflection*(.60+.45*ripple));
          float lamp=pier(x-7.*slope.x+jitter*1.2);
          glow=band(lamp,.74,.67)*band(abs(z)-12.,5.,3.)*smoothstep(.38,.8,ripple);
          glow+=band(edge,1.,2.6)*step(.53,wash)*ripple;
        }
        color+=(.009+.013*(1.-day))*jitter;
        float sparkle=smoothstep(.797,.922,ripple*.71+fleck*.29)*smoothstep(.35,.63,wash);
        // Slivers of sky cluster on the lit side of a swell.
        float glint=noise(q*vec2(.58,5.8)+vec2(-.38*t,1.41*wash-.61*t));
        sparkle+=smoothstep(.80,.955,glint)*smoothstep(.57,.75,patchwork)*(.33+fleck*.64);
        vec3 gleam=day*vec3(1.)+dusk*vec3(1.,.885,.68)+night*vec3(.36,.85,.98);
        color=mix(color,gleam,clamp(foam+sparkle*.87,0.,1.));
        color+=vec3(1.,.59,.18)*glow*(night*1.42+dusk*.75);
        gl_FragColor=sRGBTransferEOTF(vec4(clamp(color,0.,1.),1.));
        #include <colorspace_fragment>
      }`,
  })
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(3200, 3200), material)
  surface.rotation.x = -Math.PI / 2
  surface.position.y = -5
  surface.renderOrder = 1
  surface.name = 'Porto Rosa • tidal water'
  scene.add(surface)
  return (t: number, light: number, x: number, z: number) => {
    surface.position.x = Math.round(x / 128) * 128
    surface.position.z = Math.round(z / 128) * 128
    uniforms.time.value = t
    uniforms.light.value = light
  }
}
