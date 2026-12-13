// The orthographic depth pass provides world coordinates, so shade and
// water rings stick to surfaces even when the camera circles a building.
// Keep the ink outlines of pedestrians and kerbs clear by limiting puddles
// to horizontal paving. The low sun warms the buildings while a cooler band
// of rain over the open sea brings out the brighter edges of passing swells.
export const rainShader = `
 uniform mat4 unproject;
 uniform vec3 air;
 uniform float aspect, golden;
 float hash21(vec2 p) {
   vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float drops(vec2 uv,float time,float scale,float roof) {
   vec2 s=uv*vec2(42.,5.)*scale;
   s.x-=s.y*1.5;
   s.y+=time*6.4*scale;
   vec2 tile=floor(s);
   float h=hash21(tile);
   vec2 p=fract(s)-vec2(.08+h*.84,.2+fract(h*47.)*.60);
   float line=(1.-smoothstep(.003,.036*scale,abs(p.x)))*(1.-smoothstep(.015,.067,abs(p.y)));
   return line*smoothstep(roof,roof+.15,h);
 }
 vec3 forecast(vec3 col,vec2 uv) {
   if(air.x<=0.)return col;
   float cloud=air.x, rain=air.y, time=air.z;
   float z=texture2D(depth,uv).r;
   vec3 world=(unproject*vec4(vec3(uv,z)*2.-1.,1.)).xyz;
   vec2 sky=world.xz+world.y*vec2(.36,-.48)+vec2(2.8,-.84)*time;
   float shade=sin(sky.x*.064+sin(sky.y*.118))+cos(sky.y*.088+sky.x*.043)+.35*sin(sky.x*.17-sky.y*.14);
   float dim=.24+.76*smoothstep(-1.5,1.5,shade+.3);
   vec3 mist=mix(vec3(.56,.69,.82),vec3(.135,.18,.36),night);
   float farHaze=smoothstep(12.,112.,d(uv));
   float water=1.-smoothstep(.2,.48,abs(world.y+5.));
   float warmth=golden*(1.-.76*farHaze)*(1.-.95*water);
   mist=mix(mist,vec3(.99,.605,.545),warmth*.84);
   vec3 shadow=mix(vec3(.73,.845,.97),vec3(.96,.802,.83),warmth);
   col=mix(col,col*shadow,cloud*dim);
   col=mix(col,mist,cloud*(.05+.11*dim+smoothstep(30.,170.,d(uv))*.14));
   if(rain>.001){
     float road=1.-smoothstep(.031,.052,abs(world.y));
     float pavement=1.-smoothstep(.012,.023,abs(world.y-.14));
     float flatSurface=1.-smoothstep(.004,.023,fwidth(world.y));
     float ground=(road+.45*pavement)*flatSurface;
     vec2 p=world.xz;
     if(ground+water>0.){
       vec2 tile=floor(p*.77);
       float h=hash21(tile);
       float phase=fract(h*5.+time*1.9);
       float ring=length(fract(p*.77)-vec2(.28+h*.44,.28+fract(h*31.)*.44));
       float ripple=(1.-smoothstep(.003,.024,abs(ring-phase*.26)))*(1.-phase);
       float gloss=.4+.6*smoothstep(.26,.94,sin(p.x*.51+p.y*.97)*.36+sin(p.y*2.15)*.19+.53);
       float height=2.*length(unproject[1].xyz);
       float reflectionReach=min(.052,1.4/height);
       vec3 reflected=c(uv+vec2(.0015*(h-.5),reflectionReach*(.37+gloss*.59)));
       reflected=sRGBTransferOETF(vec4(max(reflected,vec3(0.)),1.)).rgb;
       float paint=1.-smoothstep(.49,.8,dot(col,vec3(.299,.587,.114)));
       float mirror=ground*gloss*rain*(.25+.21*night)*(.24+.76*paint);
       float specular=smoothstep(.79,.985,gloss)*road*flatSurface*paint;
       col+=specular*rain*(1.-night*.82)*vec3(.056,.091,.135);
       col=mix(col,reflected*.81+mist*.19,mirror);
       col+=vec3(.66,.81,.92)*ripple*rain*.35*(ground*.92+water);
     }
     float squall=farHaze*water*rain*smoothstep(-1.5,1.4,shade);
     float crest=smoothstep(.52,.84,col.r)*water;
     col+=golden*rain*crest*vec3(.19,.129,.041);
     col=mix(col,mist,squall*.24);
     vec2 screen=uv*vec2(aspect,1.);
     float roof=clamp(world.y*.014,.13,.77);
     float streak=drops(screen,time,1.,roof)+.76*drops(screen+.97,time*.91,1.53,roof)+.52*drops(screen-.6,time*.79,2.48,roof);
     float curtain=drops(screen+vec2(.64,.18),time*.67,1.19,.09);
     col=mix(col,vec3(.84,.93,1.),clamp(rain*.62*streak+squall*.58*curtain,0.,.8));
   }
   return col;
 }
`
