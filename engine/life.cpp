// Absolute-time paths make pausing and seeking independent of display frame rate.
#define API extern "C" __attribute__((visibility("default")))
#define MATH(fn) extern "C" __attribute__((import_module("env"), import_name(#fn))) float js_##fn(float)
MATH(sin);
MATH(cos);
extern "C" __attribute__((import_module("env"), import_name("atan2"))) float angle(float,float);
constexpr float pi=3.141592654f;
struct Pose {float x,y,z,yaw,phase,roll;};
constexpr int Cars=36, Boats=6, People=80, Gulls=13;
constexpr float period=295.f;
API float streetPeriod(){return period;}
static Pose city[Cars+Boats+People+Gulls];
API int cars(){return Cars;}
API int boats(){return Boats;}
API int people(){return People;}
API int count(){return sizeof(city)/sizeof(Pose);}

static float wrap(float x,float length){
    return x-length*__builtin_floorf(x/length);
}
// Two straight lanes connected by semicircles, with constant arc-length speed.
static Pose circuit(float s,float start,float end,float r){
    const float l=end-start, half=l+pi*r;
    s=wrap(s,2*half);
    if(s<l) return {start+s,0,r,0,0,0};
    if(s<half){
        float a=(s-l)/r;
        return {end+r*js_sin(a),0,r*js_cos(a),a,0,0};
    }
    if(s<half+l) return {end-(s-half),0,-r,pi,0,0};
    float a=(s-half-l)/r;
    return {start-r*js_sin(a),0,-r*js_cos(a),pi+a,0,0};
}
static Pose vessel(int i,float t){
    float bob=.052f*js_sin(t*1.55f+i);
    if(i==0){
        Pose p=circuit(21.5f+t*4.8f,-5.5f,95,2.3f);
        return {45-p.z,-5+bob,p.x,p.yaw-pi/2,t,bob*.38f};
    }
    struct Route {float x,z,rx,rz,rate;};
    constexpr Route routes[]={{74,-96,21,6,.077f},{-5,-99,17,7,.094f},
      {5,-133,94,13,.056f},{-30,-157,60,8,.039f},{53,-174,45,9,.057f}};
    auto b=routes[i-1];
    float a=t*b.rate+i*1.94f;
    return {b.x+b.rx*js_cos(a),-5+bob,b.z+b.rz*js_sin(a),
            angle(-b.rz*js_cos(a),-b.rx*js_sin(a)),t,bob*.8f};
}
// Sample the actual stern track for curved foam ribbons.
static Pose trails[Boats][24];
API Pose* wakes(){return trails[0];}
API Pose* sample(float t){
    // Only the starting offsets repeat. Each subject drives continuously so
    // following a taxi never hits a U-turn, jumps or changes the selected car.
    constexpr int perLane=Cars/2;
    for(int i=0;i<Cars;i++){
        const bool east=i<perLane;
        const float d=east?1.f:-1.f;
        const float spacing=(i%perLane)*(period/perLane)+3*js_sin(i*2.1f);
        const float start=wrap((east?23.f:-30.f)+d*spacing+150.f,period)-150.f;
        city[i]={start+6.8f*t*d,0,d*2.2f,east?0.f:pi,0,0};
    }
    for(int i=0;i<Boats;i++){
        city[Cars+i]=vessel(i,t);
        for(int j=0;j<24;j++) trails[i][j]=vessel(i,t-.13f*j);
    }
    for(int i=0;i<People;i++){
        float d=(i&1)?1.f:-1.f;
        float z=(i&2)?-6.4f:6.4f;
        float x=wrap((i%4)*63.2f+(period/(People/4))*(i/4)+4*js_sin(9.7f*i),period)-146+d*t*1.2f;
        float step=6.4f*t+3.81f*i;
        city[Cars+Boats+i]={x,.14f+.03f*js_sin(step)*js_sin(step),z+d*.39f,
          (i&1)?0.f:pi,js_sin(step)*.45f,0};
    }
    for(int i=0;i<Gulls;i++){
        float a=t*(.18f+.014f*(i%4))+i*2.63f;
        float r=14+3*(i%5);
        float x=(i<4?44.f:13.f+(i%4)*18)+r*js_cos(a);
        float z=(i<4?28.f:-90.f-i*1.5f)+r*js_sin(a);
        float y=17+i%6*2.1f+2.2f*js_sin(a*2);
        float flap=.16f+.46f*js_sin(8*t+i)*__builtin_fmaxf(0.f,js_cos(a*2.3f));
        city[Cars+Boats+People+i]={x,y,z,-a-pi/2,flap,-.23f+.19f*js_sin(a*2)};
    }
    return city;
}
