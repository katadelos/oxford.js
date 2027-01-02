#pragma once
#include <metal_stdlib>
using namespace metal;

constexpr sampler probeFilter(coord::normalized, address::clamp_to_edge, filter::linear);

struct SkyLight {
    float3 rim, glow, top;
    float4 direct; // Disc tint and pre-exposure per cd/m².
    float3 zenith, ground, beam;
    float3 side, forward, diagonal, cross;
    float4 sky;
};

// Evaluate the irradiance polynomial integrated in Atmosphere.swift.
// The ground occupies the lower cosine-weighted hemisphere. Keep the
// direct solar disc out of the sky coefficients and shadow it separately.
inline float3 daylight(float3 n,constant SkyLight& light,thread float3& beam) {
    beam=light.beam;
    float toward=dot(n.xz,light.sky.xy);
    float3 sky=light.zenith*(.5f+.5f*n.y)+light.side*(1-n.y*n.y);
    sky+=toward*(light.forward+toward*light.diagonal+n.y*light.cross);
    return max(0.f,sky)+light.ground*(.5f-.5f*n.y);
}

inline float skylineMask(float3 lookup,float3 ray,float height,float blur,texture3d<float> lightField);

// src/lighting/transport.js. The height is measured in survey metres
// above grade. The directory is a separate buffer, as in the WebGPU path.
// Keep the two probe outputs in the caller so a specialised surface pass
// can eliminate the unused pane, weather and skylight calculations.
__attribute__((always_inline)) inline float3 streetIrradiance(float3 p, float3 axis, float3 n, float3 ambient,
                               float3 beam, float powder, thread float3 &skyline, thread float &vault,
                               float3 sunDir, device const uint *streetPages, texture3d<float> lightField,
                               bool needsDiffuse, constant SkyLight& light) {
    skyline = 0;
    if(p.y>=22.f) return ambient;
    float2 q = (p.xz+1.25f*axis.xz)/128;
    uint2 page = uint2(int2(floor(q))+256);
    if(any(page>=512u)) return ambient;
    uint entry = streetPages[page.x+512u*page.y];
    if(!entry) return ambient;
    uint scale = entry>>24;
    float2 cell = fract(q)*float(scale);
    uint slot = (entry&0xffffffu)+uint(cell.x)+uint(cell.y)*scale;
    float2 origin = float2(slot&31u,(slot>>5)&31u)*9;
    float2 uv = (origin+.5f+fract(cell)*8)/288;
    float layer = float(slot>>10)*10;
    float dz = 1.f/float(lightField.get_depth());
    skyline = float3(uv,(layer+9.5f)*dz);
    // A distant clear pane still needs the skyline address if the street
    // probe misses, but has no visible room or lead to receive bounce.
    if(!needsDiffuse) return ambient;
    float z=layer+clamp((p.y-1.f)/7.f,0.f,2.f)+.5f;
    float4 visibility = lightField.sample(probeFilter,float3(uv,z*dz),level(0));
    float2 blocker = visibility.gb-128.f/255;
    float coverage=1-visibility.r;
    float blocked = saturate(coverage+dot(n.xz,blocker));
    // The bake stores the signed first moment of the obstructed horizon.
    // Subtract more than the mean when the bright side of the sky is
    // hidden. Bound the correction by both the open and blocked areas.
    float open=(1-.91f*blocked)*(1-.37f*visibility.a);
    float limit=min(open,1-open);
    float lost=clamp(dot(blocker,light.sky.xy),-limit,limit);
    float3 lower=light.ground*(.5f-.5f*n.y);
    float3 upper=max(0.f,ambient-lower);
    float3 occluded=clamp(upper*open-light.forward*(lost*saturate(1+n.y)),float3(0),upper);
    // The street beneath an arch can return snow light even when the
    // soffit sees no sky. Separate its diffuse and solar contributions.
    // The lowest skyline plane is the horizon seen from the pavement.
    if(n.y<.995f && coverage>0) {
        float groundSky=(1-.85f*coverage)*(1-.42f*visibility.a);
        float3 groundBeam=0;
        if(beam.r>0 && sunDir.y>0)
            groundBeam=beam*(sunDir.y*(1-skylineMask(skyline,sunDir,1.f,.19f,lightField)));
        float3 full=light.zenith+light.beam*max(0.f,sunDir.y);
        lower*=(light.zenith*groundSky+groundBeam)/max(.00001f,full);
    }
    half3 sky=half3(occluded+lower);
    // Bounce is accumulated in half precision. A zero multiplier
    // contributes nothing even on a silhouette with a tiny moment.
    half weight=half(blocked*saturate(1+n.y));
    if(weight>0) {
        float4 scattered=lightField.sample(probeFilter,float3(uv,(z+3)*dz),level(0));
        float inverse=1.f/max(coverage,1.f/255);
        float4 bounce=saturate(scattered*inverse);
        half3 reflectance=half3(bounce.rgb);
        if(powder>0) reflectance=mix(reflectance,half3(.76h),.16h*half(powder));
        half3 pigment=weight*reflectance;
        // An opposing wall sees a vertical sky and the paving beneath
        // it, independently of the normal on this stone or roof pitch.
        half3 diffuse=half3((light.zenith+light.ground)*.5f+light.side)*half(.67f-.32f*visibility.a);
        half3 sun=0;
        float low=max(0.f,bounce.a-.12f);
        if(beam.r>0 && sunDir.y>low) {
            float4 projected=lightField.sample(probeFilter,float3(uv,(z+6)*dz),level(0));
            // The directional samples were multiplied by 3 in the bake.
            // 1/max(3*coverage,.012) == min(inverse,250)/3, including
            // the interval between 1/255 and .004 at nearly open probes.
            float2 slope=sunDir.xz*sunDir.xz;
            float norm=rsqrt(max(1e-6f,slope.x+slope.y))/3.f;
            float gain=min(inverse,250.f)*norm;
            float tilt=.22f*dot(n.xz,sunDir.xz);
            float high=bounce.a+.25f;
            float exposure=sunDir.y<high ? smoothstep(low,high,sunDir.y) : 1.f;
            float2 facing=select(projected.zw,projected.xy,sunDir.xz>=0);
            float sunward=saturate(dot(facing,slope)*gain-tilt)*exposure;
            sun=half3(beam)*half(sunward);
        }
        sky+=pigment*(diffuse+sun*.55h);
    }
    // Only the last seven metres of the field crossfade to the open sky.
    // Below 15 m both the bounce and the vault have their full weights.
    float shelter=.45f*visibility.a;
    if(p.y>15.f) {
        float fade=smoothstep(15.f,22.f,p.y);
        shelter*=1-fade;
        sky=mix(sky,half3(ambient),half(fade));
    }
    vault*=1-shelter;
    return float3(sky);
}

inline float skylineMask(float3 lookup, float3 ray, float height, float blur, texture3d<float> lightField) {
    if(lookup.z==0 || height>=19.2f) return 0;
    // Each RGBA8 channel is at most one, so even a full-height wall
    // falls below a steep reflection ray above the eaves. Keep a small
    // roundoff allowance on both smoothstep boundaries.
    float envelope=1;
    if(height>1.f) {
        envelope=1-smoothstep(1.f,19.2f,height);
        if(envelope<.01999f || ray.y>envelope+blur+.00001f) return 0;
    }
    float4 roof = lightField.sample(probeFilter,lookup,level(0));
    float2 pair = select(roof.zw,roof.xy,ray.xz>=0);
    float2 weights = ray.xz*ray.xz;
    float top = dot(pair,weights)/max(.001f,weights.x+weights.y)*envelope;
    return smoothstep(.02f,.24f,top)*(1-smoothstep(-blur,blur,ray.y-top));
}

// The browser's lightArchive directory is dense in central Oxford. In the
// valley a second level addresses only occupied rectangles, in 256 m pages.
constant uint roomBase = 512*512 + 256*256;
inline float4 lightCell(float2 position, device const float4* lamps) {
    float2 at = position*.125f;
    int2 i = int2(floor(at)), cell = i+256;
    float4 header;
    if(all(cell>=0) && all(cell<512)) {
        header = lamps[cell.y*512+cell.x];
    } else {
        int2 page = (i>>5)+128;
        if(any(page<0) || any(page>=256)) return 0;
        int2 block = int2(lamps[512*512+page.y*256+page.x].zw);
        if(!block.y) return 0;
        int2 size = int2((block.x>>10)&31,block.x>>15)+1;
        int2 sub = (i&31)-int2(block.x&31,(block.x>>5)&31);
        if(any(sub<0) || any(sub>=size)) return 0;
        header = lamps[sub.y*size.x+sub.x-block.y];
    }
    if(header.w<0) {
        int2 child = int2(fract(at)*2);
        header=lamps[int(-header.w)+child.y*2+child.x];
    }
    return header;
}

// A Welsbach mantle is a selective emitter. Give the cream-white
// mantles a slight green bias, keeping the open flame amber. The globe,
// street, mist and reflections share the same linear chromaticities.
constant constexpr float3 smallMantle(1,.755f,.371f);
constant constexpr float3 largeMantle(1,.824f,.468f);
constant constexpr float3 carbonArc(1,.91f,.76f);
constant constexpr float3 openFlame(1,.32f,.052f);
constexpr float3 lampIntensity(float3 tint,float cd) {
    return tint*(cd/(M_PI_F*(.2126f*tint.x+.7152f*tint.y+.0722f*tint.z)));
}
// Preserve the measured units and fixture order of src/lighting/photometry.js.
constant float3 candlepower[] = {
    lampIntensity(smallMantle,35),lampIntensity(largeMantle,60),
    lampIntensity(carbonArc,1200),lampIntensity(openFlame,15)
};
constant float lampRadius[] = {21,28,30,14};
// src/lighting/photometry.js packs the enclosure in two fractional
// bits after the signed lamp index and burner. Radius in metres,
// transmission, upward and downward intensities respectively.
constant float4 lampOptics[] = {
    {.045,1,.16,1},{.082,.86,.036,1.13},{.155,.78,.68,1},{.105,.88,.025,1.76}
};
inline float4 enclosure(float code) {
    return lampOptics[uint(4.f*fract(abs(code)))];
}
// Centres of the baker's eight azimuth bins per quadrant.
constant float2 patchAxis[] = {
    {.995185,.098017},{.956940,.290285},{.881921,.471397},{.773010,.634393},
    {.634393,.773010},{.471397,.881921},{.290285,.956940},{.098017,.995185}
};
// The four strongest returns around the lantern are patches of actual
// walls, quantised by the offline baker in tools/lanterns.rs. Their solid
// angle and pigment give even a shadowed side street a little colour.
inline float3 lampBounce(float4 patches,float3 delta,float3 n) {
    float3 scatter=0;
    for(uint i=0;i<4;i++) {
        uint code=uint(patches[i]);
        if(code<512u) continue;
        float d=.5f*float((code>>3u)&63u);
        float2 axis=patchAxis[code&7u];
        if(i&1u) axis=float2(-axis.y,axis.x);
        if(i&2u) axis=-axis;
        float3 v=delta+float3(axis.x*d,-.45f,axis.y*d);
        float r2=dot(v,v);
        float solid=max(0.f,dot(v.xz,axis))*max(0.f,dot(v,n));
        float3 c=float3((code>>9u)&31u,(code>>14u)&31u,code>>19u)/31.f;
        scatter+=c*c*(solid/(max(.04f,r2)*(r2+1.f+.29f*d*d)));
    }
    return scatter;
}

inline float lampVisibility(device const float4 *azimuth, float angle, float distance) {
    uint sector=uint(int(floor(angle))&31);
    uint packed=uint(azimuth[sector>>4u][(sector>>2u)&3u])>>((sector&3u)*6u);
    // Four six-bit ranges share each archive word. Most neighbouring
    // sectors can be interpolated with a single device read.
    uint next=packed>>6u;
    if((sector&3u)==3u) {
        uint following=(sector+1u)&31u;
        next=uint(azimuth[following>>4u][(following>>2u)&3u]);
    }
    float2 range=.5f*float2(uint2(packed,next)&63u);
    float2 clear=1-smoothstep(range+.35f,range+1.7f,float2(distance));
    return mix(clear.x,clear.y,fract(angle));
}

// The suspended arc has a cap above the globe. Approximate its downward
// distribution separately from the much smaller, side-glazed lanterns.
// The argument is the elevation sine from the receiver to the source.
inline float lampBeam(uint kind,float up,float4 optics) {
    if(optics.y<1.f) return optics.y*mix(optics.z,optics.w,smoothstep(-.65f,.56f,up));
    if(kind==2) return .045f+.59f*smoothstep(-.38f,.88f,up);
    return mix(.16f,1.f,smoothstep(-.55f,.06f,up));
}

inline float3 roomRadiance(float code,bool chapel,float dusk,float gain,device const float4* lamps) {
    float4 room=lamps[roomBase+uint(code*1024+.5f)];
    float until=chapel ? 21.5f : room.w;
    float hour=20.f+smoothstep(.58f,1.f,dusk);
    return room.rgb*((1-smoothstep(until,until+.15f,hour))*gain);
}

inline float2 planCentre(float3 origin,depth2d<float> roof) {
    float pitch=82.f/float(roof.get_width());
    return round(origin.xz/pitch)*pitch;
}

// The azimuth field captures the long walls. In the last few metres
// before the receiver, trace through the plan depth for short projecting
// obstructions such as shop blinds. A roof above both ends cannot cut
// the beam. Check the ray at the predicted height of the obstruction.
inline float canopyShade(float3 base,float3 delta,depth2d<float> roof) {
    if(delta.y<.25f || any(abs(base.xz)>=40.f)) return 0;
    constexpr sampler point(coord::normalized,address::clamp_to_edge,filter::nearest);
    constexpr sampler pcf(coord::normalized,address::clamp_to_edge,filter::linear,compare_func::greater_equal);
    float2 uv=.5f+(base.xz+.23f*delta.xz)/82.f;
    float height=(roof.sample(point,uv)-.5f)*160.f-base.y;
    float t=height/delta.y;
    if(t<=.19f || t>=.99f) return 0;
    float3 at=base+t*delta;
    float2 test=.5f+at.xz/82.f;
    float blocked=1-roof.sample_compare(pcf,test,(at.y-.15f)/160.f+.5f);
    float fade=1-smoothstep(32.f,40.f,max(abs(base.x),abs(base.z)));
    return blocked*fade*smoothstep(.19f,.37f,t)*(1-smoothstep(.8f,.99f,t));
}

// A downward perspective from the flame. Clip below the glass globe
// and brass foot, so neither can eclipse its own source. At the height
// of the arc standards the square covers 56 m of street.
inline float4 lanternProjection(float3 p,float3 source) {
    float3 q=p-source;
    return float4(.25f*q.x,-.25f*q.z,.42f,-q.y);
}

inline float lanternShade(float3 delta,depth2d<float> depth,float indirect,float radius) {
    if(delta.y<=.44f) return indirect;
    float2 ray=delta.xz/delta.y;
    float edge=max(abs(ray.x),abs(ray.y));
    if(edge>=4) return indirect;
    constexpr sampler point(coord::normalized,address::clamp_to_edge,filter::nearest);
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::linear,compare_func::greater_equal);
    float2 uv=.5f-.125f*ray;
    float receiver=.42f/(delta.y-.019f);
    // With reciprocal depth the apparent gap between the receiver and
    // blocker directly gives the penumbra for a globe of finite radius.
    float blocker=depth.sample(point,uv);
    float footprint=1.f/float(depth.get_width());
    float span=clamp(radius*(blocker-receiver)*(.125f/.42f),.68f*footprint,3.2f*footprint);
    float2 a=span*float2(.87f,.39f), b=float2(-a.y,a.x);
    float clear=depth.sample_compare(tap,uv-a,receiver)+depth.sample_compare(tap,uv+a,receiver)
               +depth.sample_compare(tap,uv-b,receiver)+depth.sample_compare(tap,uv+b,receiver);
    float weight=(1-smoothstep(3.21f,4.f,edge))*smoothstep(.44f,.73f,delta.y);
    return mix(indirect,1-.25f*clear,weight);
}

// Integrate the inverse-square light along just the visible length of
// damp air. The globe's finite radius keeps the centre of the halo soft.
inline float3 lampMist(float3 source,float4 clip,float3 ray,float metres,float code,
                       float density,float gain,depth2d<float> depth) {
    if(clip.w<=.48f) return 0;
    float2 uv=clip.xy/clip.w;
    float edge=max(abs(uv.x),abs(uv.y));
    if(edge>=1.04f) return 0;
    float along=dot(source,ray);
    uint kind=uint(abs(code))&3u;
    // The visible halo belongs to the globe, independently of the light list.
    float radius=kind==2 ? 5.55f : kind==1 ? 2.59f : kind==0 ? 2.04f : 1.67f;
    float3 normal=source-along*ray;
    float r2=dot(normal,normal);
    if(r2>=radius*radius || along<=0) return 0;
    float halfSpan=sqrt(radius*radius-r2);
    float a=max(-halfSpan,-along), b=min(halfSpan,metres-along);
    if(b<=a) return 0;
    // An opaque wall between the eye and the mantle masks its aureole.
    constexpr sampler test(coord::normalized,address::clamp_to_edge,filter::linear,compare_func::greater_equal);
    float seen=depth.sample_compare(test,.5f+uv*float2(.5f,-.5f),.04f/(clip.w-.43f));
    float4 optics=enclosure(code);
    float transverse=sqrt(r2+.034f+optics.x*optics.x);
    float integral=atan2((b-a)*transverse,transverse*transverse+a*b)/transverse;
    float fade=(1-smoothstep(.92f,1.04f,edge))*(1-smoothstep(.04f,1.f,r2/(radius*radius)));
    float3 tint=code<0 ? float3(.14,.92,.9)*candlepower[kind].r : candlepower[kind];
    return tint*(.049f*density*gain*seen*fade*integral*lampBeam(kind,ray.y,optics));
}

inline float3 eveningLight(float3 p,float3 n,float3 eye,float3 dye,float gloss,uint fixture,
                           float dusk,float gain,device const float4* lamps,float3 origin,depth2d<float> roof,
                           float lantern,depth2d<float> lamplight,thread float3& activeBeam) {
    float3 light=0, spill=0;
    if(lantern!=0) activeBeam=0;
    if(fixture==8) light=largeMantle*80;
    if(fixture==9) light=smallMantle*56;
    if(fixture==10) light=carbonArc*400;
    if(fixture==11) light=openFlame*32;
    if(fixture==16) light=float3(.14,.92,.9)*2.5;
    if(fixture==24) light=float3(1,.746,.39)*48;
    float4 row=lightCell(p.xz,lamps);
    if(gloss==1) dye*=.08;
    if(row.w>0 && p.y<row.z) {
        float3 base=p-origin;
        for(uint i=uint(row.x);i<uint(row.y);i++) {
            float4 lamp=lamps[i];
            float3 delta=lamp.xyz-p;
            uint code=uint(abs(lamp.w)), kind=code&3u;
            float4 optics=enclosure(lamp.w);
            float radius=lampRadius[kind], rr=dot(delta,delta);
            if(rr>=radius*radius) continue;
            device const float4* field=lamps+roomBase+1025+3*((code>>2u)-1u);
            float horizontal=length(delta.xz), vis=1;
            if(horizontal>.5f) {
                // Interpolate visibility across azimuths, not blocker ranges.
                // A narrow wall end softens without extending across a lane.
                float a=atan2(-delta.z,-delta.x)*(16/M_PI_F)-.5f;
                vis=lampVisibility(field+1,a,horizontal);
            }
            if(vis<=0.f) continue;
            float distance=sqrt(max(.001f,rr));
            float3 l=delta/distance;
            float incidence=saturate(dot(n,l));
            float cutoff=vis*(1-smoothstep(.58f*radius,radius,distance));
            float shade=0;
            if(incidence>0) {
                bool active=lantern==lamp.w;
                float3 local=delta-n*(.014f+.003f*distance);
                // The perspective map completely replaces the canopy
                // estimate inside its full-strength projection cone.
                bool covered=active && local.y>=.73f && max(abs(local.x),abs(local.z))<=3.21f*local.y;
                if(!covered) shade=canopyShade(base,delta,roof);
                if(active) shade=lanternShade(local,lamplight,shade,optics.x);
            }
            float visibility=1-.84f*shade;
            float beam=visibility*lampBeam(kind,l.y,optics)/max(.04f,rr+optics.x*optics.x);
            // The baked wall patches face the globe near its own height.
            // The pavement receives the steeper part of the beam.
            float3 bounce=lampBounce(field[0],delta,n)*lampBeam(kind,0.f,optics)*(.55f+.45f*visibility);
            bounce+=float3(.19,.17,.14)*lampBeam(kind,.8f,optics)*visibility*max(0.f,.25f-.55f*n.y)/(10.f+rr);
            float3 intensity=lamp.w<0 ? float3(.14,.92,.9)*candlepower[kind].r : candlepower[kind];
            float glint=0;
            if(gloss==1 && incidence>0) {
                // The specular image of an arc in a sash is the size of
                // the luminous globe. A fixed angular lobe grows until
                // the entire room disappears behind a disc of glare.
                float facing=saturate(dot(reflect(-eye,n),l));
                float span=optics.x*optics.x+.000025f*rr;
                float r2=(1-facing*facing)*rr/span;
                float disc=1-smoothstep(.48f,1.3f,r2);
                float angle=1-saturate(dot(eye,n));
                float f=.044f+.66f*angle*angle*angle*angle*angle;
                float brightness=min(13.f,f*intensity.r/span)*lampBeam(kind,l.y,optics);
                light+=(intensity/intensity.r)*(brightness*cutoff*(1-shade))*(disc+.031f*exp2(-.47f*r2));
            } else if(gloss>0 && incidence>0) {
                float3 halfRay=eye+l;
                float cosine=saturate(dot(n,halfRay)*rsqrt(max(dot(halfRay,halfRay),1e-6f)));
                float exponent=13+110*gloss*gloss;
                float power=exponent/(1+.5f*exponent*optics.x*optics.x/max(.04f,rr));
                glint=.024f*gloss*(power+2)*pow(cosine,power);
            }
            float3 cast=intensity*cutoff*beam*(dye*incidence+glint);
            if(lantern==lamp.w) activeBeam=cast*gain;
            light+=cast+intensity*cutoff*dye*bounce;
        }

        // Integrate the apparent width of each window between the two
        // jambs. The archive orders the panes from the top of the street.
        for(uint i=uint(row.y);i<uint(row.w);i+=2) {
            float4 source=lamps[i];
            float3 delta=source.xyz-p;
            if(delta.y<=0) break;
            float4 pane=lamps[i+1];
            float across=abs(dot(delta.xz,pane.xy));
            float depth=abs(dot(delta.xz,float2(-pane.y,pane.x)));
            float2 outside=float2(max(across-pane.z,0.f),depth);
            float r2=dot(outside,outside);
            if(r2>=5.9f*5.9f) continue;
            float3 room=roomRadiance(source.w,pane.w<0,dusk,gain,lamps);
            if(room.r<=0) continue;
            float blur=.32f+.29f*delta.y+.48f*depth;
            float2 edges=across+float2(pane.z,-pane.z);
            float2 angles=edges*rsqrt(edges*edges+blur*blur);
            float spread=depth/(1.15f+.42f*delta.y);
            float flux=min(.92f,abs(pane.w)/max(1.f,delta.y))*.5f*(angles.x-angles.y)/(1+spread*spread);
            flux*=smoothstep(0.f,.65f,delta.y)*(1-smoothstep(3.f,5.9f,sqrt(r2)));
            float incidence=saturate(dot(n,delta)*rsqrt(max(dot(delta,delta),1e-6f)));
            float sheen=gloss*.18f*max(n.y,0.f)*smoothstep(0.f,.2f,incidence);
            spill+=room*flux*(dye*(.035f+.76f*incidence)+sheen);
        }
    }
    return light*gain+spill;
}
