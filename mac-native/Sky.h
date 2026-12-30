#pragma once

// The rim is shared by the fog, sky and reflections. Keep the glow on
// the sunward side of the street, even in the last few degrees of light.
inline float3 horizonTint(constant View& v) { return v.skyLight.rim; }

inline float3 aerosol(float cosine,constant SkyLight& light) {
    float g=light.sky.w;
    float path=1+g*g-2*g*cosine;
    return light.glow*((1-g*g)*rsqrt(path)/path);
}

inline float3 horizonRadiance(float3 ray, constant View& v) {
    return horizonTint(v)+aerosol(dot(ray.xz,v.solar.xz),v.skyLight);
}

inline float3 skyTop(constant View& v) { return v.skyLight.top; }
inline float3 sunColour(constant View& v) { return v.skyLight.direct; }

// An observer above Oxford sees a belt of air below the horizontal.
// Look through it into shaded country, then up into the luminous sky.
// Sample the same broad pockets of haze from both sides of the survey
// edge, with parallax through a turn and no screen-space horizon line.
inline float3 valleyAir(float3 ray,float3 rim,constant View& v) {
    if(ray.y>=.14f) return rim;
    float2 bearing=ray.xz+v.eye.xz*(1.f/5200.f);
    float bank=noise(bearing*6.7f+ray.y*float2(3,9))-.5f;
    float wisp=noise(bearing*23.f+ray.y*float2(-17,31))-.5f;
    float veil=bank+.36f*wisp;
    float clear=1-.83f*v.air.z;
    float h=ray.y-.022f*veil;
    float below=1-smoothstep(-.085f,.022f,h);
    float low=1-smoothstep(.012f,.14f,ray.y);
    float light=.12f*veil*low;
    return rim*(1+clear*(light-float3(.52f,.45f,.42f)*below));
}

// Optical depth in survey metres. A shallow aerosol layer follows the
// valley, with a more uniform molecular component above it. Sample the
// mean altitude along the line of sight so that a climb out of the mist
// clears the spires before it clears the ground at their feet.
inline float airTransmission(float d,float height,constant View& v) {
    float above=max(0.f,.5f*(height+v.eye.y)-10.f);
    float density=.44f+.56f/(1.f+.0075f*above);
    float tau=d*v.air.w*density*(1+.44f*v.lightRight.w);
    // Keep fine ironwork in the immediate foreground clear. The final
    // blend hides the moving survey boundary independently of the air.
    tau*=smoothstep(.001f,.012f,tau);
    float start=.68f-.22f*saturate((v.eye.y-9.f)/54.f);
    return exp(-tau)*(1-smoothstep(start,1.f,d/v.forward.w));
}

inline float3 aerialLight(float3 colour,float3 ray,float d,float height,constant View& v) {
    float transmission=airTransmission(d,height,v);
    float3 air=horizonRadiance(ray,v);
    if(d>.5f*v.forward.w)
        air=mix(air,valleyAir(ray,air,v),smoothstep(.5f,.96f,d/v.forward.w));
    // Blue light scattered into a clear path gives way to the full
    // horizon radiance through a deep column. Retain the solar lobe.
    float blue=.34f*(1-v.air.z)*saturate(v.climate.x-2)*transmission;
    air+=(skyTop(v)-horizonTint(v))*blue;
    return mix(air,colour,transmission);
}

// The same angular distribution integrated for daylight in Atmosphere.
// Keep the solar disc separate for the surface's specular response.
inline float3 clearSky(float3 ray, constant View& v) {
    float up=saturate(ray.y);
    float cosine=dot(ray,v.solar.xyz);
    float clear=v.skyLight.sky.z;
    float t=up+clear*(1-up)*up/(up+.3f);
    float3 overhead=skyTop(v)*(1+clear*(.36f*cosine*cosine-.12f));
    return mix(horizonTint(v),overhead,t)+aerosol(cosine,v.skyLight);
}

// The cloud field shares the web viewer's seeded 3D bank. Sampling in
// world space keeps the same tower in view through a camera pan.
float3 billow(float2 p) {
    const uint east=0x27d4eb2du, south=0x165667b1u;
    uint2 i=uint2(int2(floor(p)));
    uint4 h=i.x*east+i.y*south+uint4(0u,east,south,east+south);
    h=(h^(h>>16u))*0x85ebca6bu;
    float4 v=float4(h^(h>>13u))*(1./4294967296.);
    float2 f=fract(p), u=f*f*(3.-2.*f);
    float2 stepXY=v.yz-v.xx;
    float crossTerm=v.x-v.y-v.z+v.w;
    return float3(v.x+dot(stepXY,u)+crossTerm*u.x*u.y,6.*f*(1.-f)*(stepXY+crossTerm*u.yx));
}
float turbulence(texture3d<float> vapour,float3 p) {
    constexpr sampler bank(coord::normalized,address::repeat,filter::linear);
    return vapour.sample(bank,p,level(0)).r-.5;
}

// A persistent low-frequency column makes the projected shadow agree
// with the visible cloud base even when the static city is cached. The
// turbulence and upper wisps blow through these columns independently.
inline float2 cumulusBase(float3 p,float3 ray) {
    float path=max(140.f,850.f-p.y)*rsqrt(.014f+ray.y*ray.y);
    return (p.xz+ray.xz*path)*.0028f+float2(5.2,13.8);
}
inline float2 cumulusColumn(float2 p) {
    float2 wind=float2x2(.949,-.316,.316,.949)*p;
    float3 moisture=billow(wind*float2(.16,.31));
    float core=billow(float2x2(.8,.6,-.6,.8)*(wind*float2(.72,1.04)+.41*moisture.yz)).x;
    return float2(.5f*(core+moisture.x),moisture.x);
}
inline float cloudTransmission(float3 p,constant View& v) {
    // Atmosphere already accounts for the continuous deck. A dense
    // column in broken cloud can occult either the sun or the moon.
    if(v.skyLight.beam.r<=0 || v.sun.y<=0) return 0;
    float broken=smoothstep(.04f,.46f,v.weather.x);
    if(broken<=0) return 1;
    if(v.weather.w>0 && v.climate.x<1 && v.weather.z!=5) broken*=.51f;
    float2 base=cumulusBase(p,v.sun.xyz);
    // Sample the broad column a quarter of the way up the cloud.
    float2 offset=.16f*v.sun.xz*rsqrt(.10f+v.sun.y*v.sun.y);
    float mass=cumulusColumn(base+offset).x;
    return 1-broken*smoothstep(.46f,.67f,mass);
}
float massAt(texture3d<float> vapour,float3 p,float time) {
    p.xy-=float2(.27,.09)*p.z*p.z;
    float2 column=cumulusColumn(p.xy);
    float h=p.z-.15*(1.-column.y);
    float rise=h*(1.65-.75*column.y);
    float edge=.74*rise*rise+.085*exp(-h*28.);
    float core=.72*(column.x-.53)-edge;
    // Both positive turbulence peaks together can add at most 0.23.
    if(core < -.325f) return -.1;
    float3 q=p*.61+float3(-.0055,-.0018,.003)*time;
    float lumps=turbulence(vapour,q), curls=turbulence(vapour,q.zxy*3.37+.38*lumps);
    return core+.30*lumps+.16*curls;
}

// Clouds below a closed deck drift faster than the broad luminous layer
// above. A slanting veil hangs below the darkest cells during a shower.
inline float3 stratus(float2 p, float3 ray, float3 sky, float glow,
                      constant View& v, texture3d<float> vapour) {
    float storm = v.weather.z == 5 ? v.climate.y : 0;
    float wet = storm > 0 || v.weather.z == 4 ? v.climate.y : 0;
    float3 q = float3(p*.081,v.eye.w*.002);
    float cell = turbulence(vapour,q);
    q.xy = float2x2(.8,.6,-.6,.8)*q.xy*2.6-v.eye.w*float2(.003,.001)*(1.+storm);
    float folds = turbulence(vapour,q+.21*cell);
    float wisps = turbulence(vapour,q.yzx*3.2+.17*folds)+.48*turbulence(vapour,q*9.3);
    wisps *= smoothstep(.03,.51,ray.y);
    float low = smoothstep(-.24,.34,.88*cell+folds+.42*wisps);
    float3 deck = sky*(1.17-(.34+.2*wet+.25*storm)*low);
    if (wet>0 && ray.y < .48) {
        float2 slant = ray.xz+ray.y*float2(.31,.12);
        float streak = turbulence(vapour,float3(slant*3.,ray.y))+.38*turbulence(vapour,float3(slant*14.,ray.y));
        deck *= 1.-(1.-smoothstep(.04,.48,ray.y))*.42*smoothstep(-.21,.27,streak+.45*cell)*wet;
    }
    return deck+sky*glow*(1.-low)*(.22-.14*wet);
}

inline float4 cumulus(float2 p, float3 ray, float3 lit, float glow,
                       constant View& v, texture3d<float> vapour) {
    float path = rsqrt(.10+ray.y*ray.y);
    float3 run = float3(ray.xz*.67*path,.84);
    float offset = .5+turbulence(vapour,float3(p*.31,0.));
    float3 light = float3(v.solar.xz,max(.08,v.solar.y));
    float4 result = 0;
    float3 shade = .34*skyTop(v)+.18*horizonTint(v);
    for (int i=0; i<8 && result.a<.992; i++) {
        float t = (float(i)+offset)/8;
        float3 point = float3(p,0.)+run*t*(.69+.31*t);
        float mass = massAt(vapour,point,v.eye.w);
        if (mass<-.06) continue;
        mass += .082*turbulence(vapour,point*7.4)+.042*turbulence(vapour,point.yzx*17.1);
        float density = smoothstep(-.044,.135,mass);
        if (density<=0) continue;
        float alpha = 1.-exp2(-density*(10.+9.*t)*path/8.);
        float shadow = max(0.,massAt(vapour,point+light*.105,v.eye.w)+.025);
        if (v.solar.y < .42) shadow += .66*max(0.,massAt(vapour,point+light*.29,v.eye.w)+.02);
        float beam = exp2(-13.*shadow-3.*max(0.,mass));
        float3 c = mix(shade,lit,.12+.34*point.z+.62*beam);
        c += lit*(.12+1.45*glow)*beam*(1.-.7*density);
        result += (1.-result.a)*alpha*float4(c,1.);
    }
    return result;
}

// Two folded curtains centred over survey north. Distance determines
// their apparent height and compression against the curved horizon.
inline float3 aurora(float3 d, float time, float pixelAngle) {
    float2 north = float2(.235,-.972);
    float2 p = float2(dot(d.xz,float2(-north.y,north.x)),dot(d.xz,north)+.27*d.y);
    float r = length(p);
    if (r<.05 || d.y<0.) return 0;
    float2 axis = p/r, tangent = float2(axis.y,-axis.x);
    // Fade unresolved rays to their mean energy in wide views and probes.
    float pitch = pixelAngle/r;
    float coarse = 1.-smoothstep(.25,.90,91.*pitch);
    float fine = 1.-smoothstep(.25,.90,270.*pitch);
    float3 light = 0;
    for (int i=0;i<2;i++) {
        // A broad fold drifts slowly. Smaller curls sweep along its edge,
        // moving neighbouring field lines together in magnetic azimuth.
        float2 a = axis+float(i)*7.7;
        float t = i==0 ? time : -1.13*time;
        float broad = noise(a*2.6+t*float2(.038,-.021));
        float curl = noise(a*7.3+t*float2(-.079,.042))-.5;
        float ripple = noise(a*21.+t*float2(.19,.05))-.5;
        float bend = .55*(broad-.5)+.28*curl+.08*ripple;
        float2 strands = a+tangent*(.082*(broad-.5)+.042*curl+.012*ripple);
        float distance = (i==1 ? 305. : 645.)*exp(bend);
        float height = d.y/r*distance+distance*distance/12742.;
        float activity = noise(strands*5.+t*float2(.18,-.07));
        float power = (.14+.57*smoothstep(.15,.9,activity))*(.57+.43*axis.y);
        float h = (height-96.-14.*broad+11.*power)*.01;
        float rise = max(h,0.);
        // Short waves of excitation travel up the green rays. The diffuse
        // red emission higher up responds on the slower timescale of a fold.
        float pulse = noise(strands*16.+t*float2(-.38,.21));
        float wave = noise(strands*38.+float2(1.27,.44)*(time-.72*rise));
        float ray = noise(strands*91.+t*float2(.70,-.39));
        float threadLight = noise(strands*270.+t*float2(-1.21,.55));
        float silk = .23+.32*pulse+.90*mix(.30,ray*ray,coarse)+.50*mix(.30,threadLight*threadLight,fine);
        silk *= .68+.70*smoothstep(.21,.8,wave);
        float body = smoothstep(-.085,.065,h)*exp(-rise*(4.85-2.65*pulse));
        float fringe = exp(-abs(h+.022)*19.);
        float high = smoothstep(.14,.78,h)*exp(-rise*(2.18-1.18*broad));
        float3 green = float3(.072,1.,.44)*body;
        float3 rose = float3(1.,.072,.41)*(.72*silk*pulse*fringe+high*(.39+1.42*broad)*(.55+.73*pulse));
        light += (green*silk+rose)*power*.43;
    }
    return light*smoothstep(.01,.085,d.y)*smoothstep(.05,.31,r);
}

inline float2 cloudPosition(float3 ray,constant View& v) {
    return cumulusBase(v.eye.xyz,ray)-v.eye.w*float2(.009,.003);
}

inline float3 cloudLight(float3 rim,constant View& v,bool sunny=false) {
    float3 lit=mix(float3(1.),sunColour(v),.5+.38*(1.-smoothstep(.12,.56,v.solar.y)));
    if(!sunny && v.climate.x<2) lit=mix(1.5f*skyTop(v)+.78f*rim,lit,saturate(v.climate.x-1));
    return lit;
}

#if defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
inline bool cloudBankVisible(constant View& v) {
    if(v.weather.x<=.04 || v.climate.z>=1) return false;
    return v.climate.x>=1 || (v.weather.x>=.98 && (v.weather.w==0 || v.weather.z==5));
}

// Only the broad cloud volume is shared. Resample the current camera
// each frame, including during a turn, without reprojecting old clouds.
kernel void cloudBank(constant View& v [[buffer(0)]],depth2d<float> depth [[texture(1)]],
                      texture3d<float> vapour [[texture(4)]],texture2d<half,access::write> field [[texture(8)]],
                      uint2 tile [[threadgroup_position_in_grid]],uint i [[thread_index_in_threadgroup]],
                      uint lane [[thread_index_in_simdgroup]],uint group [[simdgroup_index_in_threadgroup]],
                      uint groups [[simdgroups_per_threadgroup]]) {
    if(!cloudBankVisible(v)) return;
    uint2 size=uint2(field.get_width(),field.get_height());
    float2 source=float2(depth.get_width(),depth.get_height());
    float2 stride=source/float2(size);
    // One gather covers two source texels per axis. Include one cell
    // on every side for bilinear sky coverage behind wires and leaves.
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::nearest);
    bool open=false;
    for(uint j=i;j<100;j+=64) {
        float2 cell=float2(tile*8+uint2(j%10,j/10))-.5;
        open|=any(depth.gather(tap,round(cell*stride)/source)==0);
    }
    threadgroup uint visible[4];
    bool sky=simd_any(open);
    if(lane==0) visible[group]=sky;
    threadgroup_barrier(mem_flags::mem_threadgroup);
    bool needed=false;
    for(uint j=0;j<groups;j++) needed|=visible[j]!=0;
    uint2 cell=tile*8+uint2(i%8,i/8);
    if(!needed || any(cell>=size)) return;
    float2 ndc=(2.*(float2(cell)+.5)/float2(size)-1.)*float2(v.right.w,-v.up.w);
    float3 ray=normalize(v.forward.xyz+ndc.x*v.right.xyz+ndc.y*v.up.xyz);
    float3 delta=ray-v.solar.xyz;
    float glow=1./(1.+dot(delta,delta)*(22.-14.*v.weather.y));
    float2 p=cloudPosition(ray,v);
    float3 rim=horizonRadiance(ray,v);
    float4 bank=0;
    if(v.weather.x>=.98) bank=float4(ray.y>0 ? stratus(p,ray,clearSky(ray,v),glow,v,vapour) : rim,1.);
    else if(ray.y>.005) bank=cumulus(cumulusBase(v.eye.xyz,ray),ray,cloudLight(rim,v),glow,v,vapour);
    field.write(half4(bank),cell);
}
#endif

inline float3 skyRadiance(float3 ray, float pixelAngle, constant View& v, texture3d<float> vapour,
                          float4 bank=float4(0,0,0,-1), bool sunny=false, bool discVisible=true) {
    float3 rim = valleyAir(ray,horizonRadiance(ray,v),v);
    float h = ray.y;
    if (h<=0) return rim;
    float3 base = mix(rim,clearSky(ray,v),smoothstep(0.f,.038f,h));
    bool night = !sunny && v.climate.x < 1;
    bool curtains = v.weather.w>0 && night && v.weather.z != 5;
    float haze = curtains ? v.weather.y*.38 : v.weather.y;
    float visibility = exp2(-(.054+.135*haze)*(1.-h)/(h+.022))*smoothstep(.0,.055,h);
    float2 p = cloudPosition(ray,v);
    float3 delta = ray-v.solar.xyz;
    float r2 = dot(delta,delta);
    float glow = 1./(1.+r2*(22.-14.*haze));
    float3 deck = 0;
    float ceiling = sunny || curtains ? 0 : smoothstep(.46,.98,v.weather.x);
    float mist = sunny || curtains ? 0 : v.climate.z;
    if (ceiling>0 && mist<1)
        deck = mix(base,bank.a>=0 && v.weather.x>=.98 ? bank.rgb : stratus(p,ray,base,glow,v,vapour),visibility);
    if (mist>0) {
        float fog = turbulence(vapour,float3(p*.16,v.eye.w*.002));
        float3 veil = mix(rim,base,visibility*(.72+.47*fog));
        ceiling = mix(ceiling,1.f,mist);
        deck = mix(deck,veil,mist/ceiling);
    }
    if (ceiling>=1) return deck;
    float cover = sunny ? 0 : smoothstep(.04,.46,v.weather.x);
    // The sun and the moon both subtend about half a degree. Filter
    // the limb over a pixel, preserving its size as the camera zooms.
    float edge = max(.00012,.55*pixelAngle);
    float disc = discVisible && v.skyLight.beam.r>0 ? 1.-smoothstep(.00465-edge,.00465+edge,sqrt(r2)) : 0.f;
    float3 source = sunColour(v);
    if (night) {
        float2 star = ray.xz/(1.+h)*330.;
        float seed = hash(floor(star));
        float pixel = max(.065,pixelAngle*330./(1.+h));
        float radius = length(fract(star)-.5);
        float sparkle = saturate((seed-.987)*77.)*(1.-smoothstep(.025,.1+pixel*.65,radius));
        float moon = visibility*(1.-v.climate.x);
        base += moon*sparkle*min(1.,.078/pixel);
        float halo = .58/(1.+r2*620.)+1.6/(1.+r2*7400.);
        if (v.skyLight.beam.r>0) base += moon*float3(.045,.061,.096)*(disc*34.+halo+.014*glow);
        if (curtains) base += visibility*aurora(ray,v.solar.w,pixelAngle);
        if (v.weather.x>.04) {
            float2 offset=.16f*ray.xz*rsqrt(.10f+h*h);
            float mass = massAt(vapour,float3(cumulusBase(v.eye.xyz,ray)+offset,.12),v.eye.w);
            float3 silver = .42*rim+.48*skyTop(v)+source*(.11+.37*glow+.22*(1.-smoothstep(-.04,.18,mass)));
            base = mix(base,silver,visibility*smoothstep(-.092,.12,mass)*cover*(curtains ? .51 : 1.));
        }
        return mix(base,deck,ceiling);
    }
    float direct = smoothstep(-.02,.05,v.solar.y)*(1.-haze*.87)*smoothstep(1.21,1.4,v.climate.x);
    float aureole = .23/(1.+r2*1100.)+.51/(1.+r2*17000.);
    base += visibility*direct*source*(aureole+24.*disc);
    float2 upper = float2x2(.8,.6,-.6,.8)*(ray.xz/(.22+h)-v.eye.w*float2(.002,.0007));
    float sweep = turbulence(vapour,float3(upper*.41,1.));
    float3 filament = float3(upper*float2(.52,2.7),.34)+.42*sweep;
    float veil = sweep+turbulence(vapour,filament)+.55*turbulence(vapour,filament*3.7);
    float3 lit = cloudLight(rim,v,sunny);
    base = mix(base,lit,visibility*(.14+.16*v.weather.x)*smoothstep(.04,.54,veil));
    if (cover>0 && h>=.01) {
        float4 cloud = bank.a>=0 ? bank : cumulus(cumulusBase(v.eye.xyz,ray),ray,lit,glow,v,vapour);
        base += (cloud.rgb-base*cloud.a)*(visibility*cover);
    }
    return mix(base,deck,ceiling);
}
