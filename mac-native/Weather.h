#pragma once

struct Drop {
    float4 clip [[position]];
    float2 uv;
    half4 colour [[flat]];
    half softness [[flat]];
    half2 seed [[flat]];
};

struct Falling {
    float4 position;
    float4 seed;
    float3 speed;
};

inline float2 stormBearing(float event) {
    float azimuth=.8f+event*2.39996f;
    return float2(sin(azimuth),-cos(azimuth));
}

// A large far volume gives the falling veil its depth. A denser one
// populates the space just outside arm's reach. Wrap a particle only
// after its opacity reaches zero, preserving parallax through a turn.
inline Falling fall(uint id,constant View& v,depth2d<float> moving,depth2d<float> roof) {
    bool snow = v.weather.z==6, storm = v.weather.z==5;
    uint4 h = id*0x9e3779b9u+uint4(0x27d4eb2du,0x165667b1u,0x85ebca6bu,0xc2b2ae35u);
    h = (h^(h>>16))*0x7feb352du;
    h = (h^(h>>15))*0x846ca68bu;
    float4 seed = float4(h^(h>>16))*(1./4294967296.);
    float span = id%8<3 ? 9.5 : 22.5;
    float t = v.eye.w;
    float phase = 6.283185*seed.w;
    float flutter = t*(1.4+1.8*seed.z)+phase;
    float gust = sin(t*.79)+.35*sin(t*1.23+phase);
    float size = fract(seed.w*31.7);
    float3 speed = snow ? float3(.42+.18*seed.w,-.58-.71*size,.13)
                        : float3((storm ? 2.46 : .84)*(.65+.75*seed.x),-4.8-4.4*size,
                                 (storm ? .56 : .14)+.61*seed.y);
    float3 drift = speed*t;
    if (snow) {
        drift.x += .62*gust+.091*sin(flutter);
        drift.z += .17*cos(flutter*.68)+.14*sin(phase+t);
        drift.y += .054*cos(flutter);
    } else {
        drift.xz += float2(.71,.22)*gust;
        speed.xz += float2(.71,.22)*(.79*cos(t*.79)+.4305*cos(t*1.23+phase));
    }
    float3 p = span*(fract(seed.xyz+(drift-v.eye.xyz)/span)-.5);
    float z = dot(p,v.forward.xyz);
    float2 plane = float2(dot(p,v.right.xyz),dot(p,v.up.xyz));
    float2 slope = float2(v.right.w,v.up.w);
    const Falling hidden = {0,0,0};
    if (z<.22 || any(abs(plane)>slope*z+.16)) return hidden;
    float d = length(p);
    float fade = smoothstep(.22,.79,z)*(1.-smoothstep(.36,.5,d/span));
    if (fade<=0) return hidden;
    float3 world = v.eye.xyz+p;
    fade *= snowExposure(world,v.roofOrigin.xyz,roof);
    if(fade>0) fade *= movingExposure(world,v.sunOrigin.xyz,moving);
    return {float4(p,fade),seed,speed};
}

#if defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
// Test a world seed only once. Reserve a contiguous run of visible
// instances per SIMD group in the draw arguments, with no CPU readback.
kernel void precipitationVolume(constant View& v [[buffer(0)]],constant uint& count [[buffer(1)]],
                                device atomic_uint* draw [[buffer(2)]],device Falling* drops [[buffer(3)]],
                                depth2d<float> moving [[texture(2)]],depth2d<float> roof [[texture(10)]],
                                uint id [[thread_position_in_grid]],uint lane [[thread_index_in_simdgroup]]) {
    Falling drop={0,0,0};
    if(id<count) drop=fall(id,v,moving,roof);
    uint live=drop.position.w>0;
    uint n=simd_sum(live),base=0;
    if(n==0) return;
    uint offset=simd_prefix_exclusive_sum(live);
    if(lane==0) base=atomic_fetch_add_explicit(draw+1,n,memory_order_relaxed);
    base=simd_broadcast_first(base);
    if(live) drops[base+offset]=drop;
}
#endif

vertex Drop weatherParticle(uint i [[vertex_id]],uint id [[instance_id]],
                            constant View& v [[buffer(0)]],constant float2& pixelSize [[buffer(1)]],
                            constant EyeResponse& exposure [[buffer(2)]],constant float3& velocity [[buffer(3)]],
                            device const float4* lamps [[buffer(7)]],
#if defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
                            device const Falling* drops [[buffer(4)]]) {
    Falling drop=drops[id];
#else
                            depth2d<float> moving [[texture(2)]],depth2d<float> roof [[texture(10)]]) {
    Falling drop=fall(id,v,moving,roof);
    if(drop.position.w<=0) return {float4(-2,-2,-2,1),0,0,0,0};
#endif
    bool snow=v.weather.z==6,storm=v.weather.z==5;
    float3 p=drop.position.xyz,world=v.eye.xyz+p,speed=drop.speed;
    float4 seed=drop.seed;
    float fade=drop.position.w,z=dot(p,v.forward.xyz),d=length(p);
    float2 plane=float2(dot(p,v.right.xyz),dot(p,v.up.xyz));
    float2 slope=float2(v.right.w,v.up.w);
    float flutter=v.eye.w*(1.4+1.8*seed.z)+6.283185*seed.w;
    float size=fract(seed.w*31.7);
    float texel = 2.*z*v.up.w*pixelSize.y;
    float blur = 1.-smoothstep(.51,2.33,d);
    float radius = snow ? .0055+.0074*size*size : .0018+.0021*size;
    float width = max(radius*(1.+.15*blur),texel*(snow ? 1.22 : 1.05));
    float2 axis;
    float extent;
    if (snow) {
        axis = float2(cos(flutter),sin(flutter));
        extent = width*(.46+.65*abs(sin(flutter*.83)));
        fade *= min(1.,radius/width)*(.58+.36*size)*(.84+.16*sin(flutter*2.));
    } else {
        // Project both ends of the exposure. Rain converges overhead
        // and slants with the wind even as the viewer turns or banks.
        speed -= velocity;
        float2 along = float2(dot(speed,v.right.xyz),dot(speed,v.up.xyz))-plane*(dot(speed,v.forward.xyz)/z);
        float reach = length(along);
        axis = reach>.0001f ? along/reach : float2(0,1);
        extent = width+min(.058,reach*(.0022+.003*seed.w))*(1.-.56*blur);
        fade *= sqrt(min(1.,radius/width))*(.24+.23*seed.w)*(storm ? 1.23 : 1.);
        fade *= 1.+.25*v.lightRight.w;
    }
    float3 ray=p/d;
    float forward=saturate(dot(ray,v.solar.xyz));
    float3 light;
    if(snow) {
        // A tumbling crystal receives both the cold sky and the lower
        // hemisphere of light returned from the snow already on the road.
        float3 normal=normalize(float3(cos(flutter),sin(.83f*flutter),sin(flutter)));
        float3 beam;
        float3 face=daylight(normal,v.skyLight,beam);
        float incidence=abs(dot(normal,v.sun.xyz));
        light=.82f*face+.47f*v.skyLight.zenith+beam*(.61f*incidence+.4f*pow(forward,6.f));
    } else {
        // A curved drop gathers a wide cone of light. Its most intense
        // transmission follows a bright source behind the streak.
        float3 skyRay=normalize(float3(ray.x,abs(ray.y)+.24f,ray.z));
        light=.56f*clearSky(skyRay,v)+.66f*v.skyLight.zenith+.16f*v.skyLight.ground;
        light+=v.skyLight.beam*(.17f+2.42f*pow(forward,11.f));
    }
    light *= .84f+.32f*seed.y;
    if (v.lightRight.w>0) {
        // Individual gas mantles pick out passing flakes in the same
        // eight-metre lighting cells used on the pavement below them.
        float4 row = lightCell(world.xz,lamps);
        if (row.w>0 && world.y<row.z) {
            for (uint j=uint(row.x);j<uint(row.y);j++) {
                float4 lamp = lamps[j];
                float3 delta = lamp.xyz-world;
                float rr = dot(delta,delta);
                uint code=uint(abs(lamp.w)),kind=code&3u;
                float range = lampRadius[kind];
                if (rr>=range*range) continue;
                // A wall occluding the flame also occludes its image
                // in the rain. Use the same azimuth ranges as the street.
                float horizontal=length(delta.xz),visible=1;
                if(horizontal>.5f) {
                    float angle=atan2(-delta.z,-delta.x)*(16/M_PI_F)-.5f;
                    device const float4* field=lamps+roomBase+1025+3*((code>>2u)-1u);
                    visible=lampVisibility(field+1,angle,horizontal);
                    if(visible<=0) continue;
                }
                // Drops crossing the cone between a lantern and the eye
                // return a narrow warm flash over the blue of the street.
                float alignment = saturate(dot(delta,ray)*rsqrt(max(.01f,rr)));
                float glint = snow ? .39f+.27f*alignment : .47f+2.12f*pow(alignment,4.f);
                float power = visible*glint*lampGain(v)*(1.-rr/(range*range))/(2.+rr);
                float3 intensity=lamp.w<0 ? float3(.14,.92,.9)*candlepower[kind].r : candlepower[kind];
                light += intensity*power*lampBeam(kind,delta.y*rsqrt(max(.01f,rr)),enclosure(lamp.w));
            }
        }
    }
    if(v.lightUp.w>0) {
        float2 bearing=stormBearing(floor((v.eye.w+6.f)/10.4f));
        float front=saturate(dot(ray.xz,bearing));
        light+=v.lightUp.w*float3(.67,.78,1.)*(.59f+1.25f*pow(front,8.f));
    }
    float softness=snow ? texel/width : texel/extent;
    float2 pattern=snow ? seed.xz : float2(.6f*sin(flutter+6.28f*seed.x),seed.z);
    float2 uv = float2((i&1)*2,(i>>1)*2)-1.;
    plane += float2(axis.y,-axis.x)*(uv.x*width)+axis*(uv.y*extent);
    return {float4(plane/slope,.04,z),uv,half4(half3(film(light,exposure,v.lightRight.w)),half(fade)),
            half(max(.38*blur,min(1.,softness))),half2(pattern)};
}

fragment half4 weatherDrop(Drop drop [[stage_in]],constant View& v [[buffer(0)]],
                           constant float2& pixelSize [[buffer(1)]],depth2d<float> depth [[texture(1)]],
                           depth2d<float> panes [[texture(15)]]) {
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::nearest);
    float opaque = depth.sample(tap,drop.clip.xy*pixelSize);
    float sheet=panes.sample(tap,drop.clip.xy*pixelSize);
    if (max(opaque,sheet)>drop.clip.z) discard_fragment();
    half2 uv = half2(drop.uv);
    half shape;
    if (v.weather.z==6) {
        // Small clumps break into a denser core and overlapping lobes
        // as they drift into focus. Resolve tiny flakes to a single spot.
        half2 a = uv-half2(.49h,drop.seed.x-.5h);
        half2 b = uv+half2(.47h,drop.seed.y-.5h);
        half2 c = uv+half2(drop.seed.x-.5h,.55h);
        half r2 = dot(uv,uv);
        half clump = min(min(2.1h*r2,3.9h*dot(a,a)),min(4.7h*dot(b,b),5.1h*dot(c,c)));
        half core = mix(clump,r2,drop.softness);
        shape = (1.h-smoothstep(.17h,.98h,core))*(1.h-.35h*r2);
    } else {
        // Oscillation concentrates refracted light into a short part
        // of a resolved streak. Average it away as the streak shrinks.
        half peak=1.h-smoothstep(.04h,.23h+.31h*drop.seed.y,abs(uv.y-drop.seed.x));
        half profile=mix(.65h+.79h*peak,.84h,drop.softness);
        shape = (1.h-uv.x*uv.x)*(1.h-smoothstep(.16h,1.h,abs(uv.y)))*profile;
    }
    return half4(drop.colour.rgb,drop.colour.a*shape);
}

// A bead catches the sky on impact, then the expanding rim distorts the
// reflection. Anchor the rings to wet horizontal surfaces in the street
// even while the underlying masonry and pavement are cached.
inline float3 impact(float3 surface, float3 ray, float z, float2 pixel, float2 scale,
                     constant View& v, depth2d<float> depth, depth2d<float> roof) {
    float2 uv = surface.xz*3.15;
    float2 cell = floor(uv);
    float tick = v.eye.w*(v.weather.z==5 ? 2.53 : 1.42)+hash(cell);
    float age = fract(tick)*2.65;
    if(age>=1.) return 0;
    float phase = floor(tick);
    if(v.climate.y<1 && hash(cell+phase+17.)>v.climate.y) return 0;
    float2 centre = float2(hash(cell+phase),hash(cell.yx-7.22-phase));
    float2 offset=fract(uv)-.5-(centre-.5)*.53;
    float rr=dot(offset,offset);
    if(rr>.0625) return 0;
    if(snowExposure(surface,v.roofOrigin.xyz,roof)<.5) return 0;
    float r=sqrt(rr);
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::nearest);
    float zx = .04/max(1.e-6,depth.sample(tap,(pixel+float2(1,0))*scale));
    float zy = .04/max(1.e-6,depth.sample(tap,(pixel+float2(0,1))*scale));
    float3 dx = (zx-z)*ray+v.right.xyz*(2.*zx*v.right.w*scale.x);
    float3 dy = (zy-z)*ray-v.up.xyz*(2.*zy*v.up.w*scale.y);
    float3 normal = cross(dy,dx);
    if (normal.y<=.74*length(normal)) return 0;
    float spread = clamp(1.45*(length(dx)+length(dy)),.018,.15);
    float ring = 1.-smoothstep(.005,.013+spread,abs(r-.224*age));
    float bead = (1.-smoothstep(.018,.083+spread,r))*(1.-smoothstep(.035,.32,age));
    float amplitude = (.41*ring+bead)*(1.-age)*(.033/(spread+.016));
    // The expanding lip turns a strip of the dome towards the eye.
    float2 tilt=offset*(.21f/max(.003f,r));
    float3 reflected=reflect(normalize(ray),normalize(float3(tilt.x,1,tilt.y)));
    float3 glint=clearSky(reflected,v)+v.lightUp.w*float3(.67,.78,1.);
    return glint*amplitude*.43f*(1-smoothstep(7.f,15.f,z));
}

// A discharge is attached to a bearing and height on the cloud deck.
// Looking away leaves only the illumination of the surrounding air.
inline float3 lightning(float3 ray,float d,constant View& v) {
    float event = floor((v.eye.w+6.)/10.4);
    float2 bearing = stormBearing(event);
    float front = dot(ray.xz,bearing);
    float2 k = float2(ray.y*5.,event);
    float x = dot(ray.xz,float2(-bearing.y,bearing.x));
    float centre = .183*(noise(k)-.5)+.049*(noise(k*4.7)-.5)+.011*(noise(k*35.)-.5);
    float arc = abs(x-centre);
    float stroke = saturate(1.-arc*490.)+.18*exp(-arc*106.);
    stroke += .48*saturate(1.-abs(x-centre-.18*(ray.y-.28)-.012*noise(k*19.))*710.)*
              smoothstep(.07,.24,ray.y)*(1.-smoothstep(.27,.295,ray.y));
    stroke *= smoothstep(.01,.074,ray.y)*(1.-smoothstep(.36,.57,ray.y));
    float arcLight = smoothstep(.57,.95,front)*smoothstep(90.,325.,d)*stroke;
    float glare = .025+.25*smoothstep(2.,140.,d)+.58*pow(saturate(front),12.)*smoothstep(48.,360.,d);
    return v.lightUp.w*float3(.67,.78,1.)*(glare+arcLight*5.);
}
