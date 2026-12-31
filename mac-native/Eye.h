#pragma once

#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
inline float displayNoise(uint2 pixel) {
    uint bits=(pixel.x*0x9e3779b9u)^(pixel.y*0x85ebca6bu);
    bits=(bits^(bits>>16))*0x7feb352du;
    bits=(bits^(bits>>15))*0x846ca68bu;
    return float(bits>>8)*(1.f/16777216.f);
}
#endif

// Only the TV develop pipeline specialises the clear daytime sky.
#if defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
constant bool clearDay [[function_constant(4)]];
#else
constant bool clearDay=false;
#endif

// One linear-light response for the scene, reflections, spray and smoke.
// The three curve coefficients and previous exposure occupy one float4.
struct EyeResponse {
    float4 curve;
    float4 gain;
};

// Each thread meters four positions. A single group samples a 32 x 16
// field before adding sparks, lightning or snowflakes, giving narrow
// bright openings less influence on the meter during movement.
kernel void adapt(texture2d<half,access::read> scene [[texture(0)]],
                  depth2d<float,access::read> depth [[texture(1)]],
                  device EyeResponse& exposure [[buffer(0)]], constant float4& eye [[buffer(1)]],
                  constant float3& balance [[buffer(3)]],
#if defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
                  device uint4& rainDraw [[buffer(2)]],
#endif
                  uint i [[thread_index_in_threadgroup]]) {
    threadgroup float4 readings[128];
    float night = eye.y;
    float3 limits = mix(float3(.008,.56,1.3),float3(.00016,.17,.65),night);
    float2 extent=float2(scene.get_width(),scene.get_height());
    float3 response=float3(.2126,.7152,.0722)*balance;
    float4 reading=0;
    for(uint j=i;j<512;j+=128) {
        float2 uv=(float2(j%32,j/32)+.5f)/float2(32,16);
        uint2 p=uint2(extent*uv);
        float weight=1.-dot(uv-.5,uv-.5);
        float level=dot(float3(scene.read(p).rgb),response);
        if(depth.read(p)==0) {
            level=eye.z;
            weight*=.18;
        }
        // A square-root mean gives illuminated walls a say in the
        // exposure without letting the flame itself dominate it.
        float sample=clamp(level,limits.x,1.8f);
        reading+=weight*float4(log2(sample),1.,smoothstep(limits.y,limits.z,level),sqrt(sample));
    }
    readings[i]=reading;
    for (uint delta=64; delta>0; delta>>=1) {
        threadgroup_barrier(mem_flags::mem_threadgroup);
        if (i<delta) readings[i] += readings[i+delta];
    }
    if (i==0) {
#if defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
        rainDraw=uint4(4,0,0,0);
#endif
        float logMean = readings[0].x / readings[0].y;
        float bright = readings[0].z / readings[0].y;
        float shade = (1.-smoothstep(-5.6,-3.4,logMean))*(1.-smoothstep(.015,.11,bright));
        float day = clamp((log2(.18)-logMean)*.32-.17*smoothstep(.03,.34,bright),-.50,.85)+.52*shade;
        float field = 2*log2(readings[0].w/readings[0].y);
        float dark = clamp(.62*(log2(.006)-field),-3.5,2.8);
        float target = mix(day,dark,night);
        float stops=target;
        if(eye.x>0) {
            float old=exposure.curve.w;
            float rate=target<old ? 3.8 : mix(1.55,.38,night);
            float amount=(1.-exp(-rate*eye.x))*(1.-saturate(eye.w));
            stops=mix(old,target,amount);
        }
        float3 curve=mix(float3(4.,.60,.83),float3(2.45,.93,1.12),night);
        exposure.curve=float4(curve,stops);
        exposure.gain=float4(balance*exp2(stops),.72*smoothstep(.13,1.12,stops));
    }
}

inline float3 film(float3 colour,constant EyeResponse& eye,float night) {
    colour=max(colour*eye.gain.rgb,0.);
    float grey=dot(colour,float3(.2126,.7152,.0722));
    // Open the shadows when the whole field is dim. Keep a black
    // surface black and retain the highlight beyond an opening.
    if(eye.gain.w>0) {
        float lift=1.+eye.gain.w*(.072f/(.072f+grey));
        colour*=lift;
        grey*=lift;
    }
    // At low luminance colour discrimination fades. Preserve the
    // luminance and let each illuminant supply its own colour.
    colour=mix(colour,float3(grey),.34f*night*(1-smoothstep(0.f,.025f,grey)));
    // A single luminance response holds middle grey and black in place.
    // Its positive toe keeps dark wood legible. Equal leading terms let
    // the shoulder approach display white without clipping the channels.
    float shoulder=eye.curve.x*grey;
    float scale=(shoulder+eye.curve.y)/(1.+grey*(shoulder+eye.curve.z));
    colour*=scale;
    float y=grey*scale;
    // Preserve the chromaticity of ordinary stone, paint and cloth. As a
    // saturated highlight approaches the gamut boundary, fit the colour
    // along a line of constant luminance and hue toward its neutral point.
    float peak=max(colour.r,max(colour.g,colour.b));
    float room=max(0.f,1.f-y);
    float over=peak-y-.66f*room;
    if(over>0) {
        float shoulder=.34f*room;
        // The chroma removed by the shoulder is over²/(shoulder+over).
        // Scale once along the same hue line, avoiding a second division.
        float removed=over*over/((shoulder+over)*(peak-y));
        colour=mix(colour,float3(y),removed);
    }
    return colour;
}

#include "Contact.h"

// Accumulate the loss of diffuse and direct light before display mapping.
// The overhead moving map shelters weather and supplies a soft ground shadow.
inline float2 localVisibility(float3 p,float shine,Contact contact,constant View& v,depth2d<float> moving,
                              constant VehicleField& wheels
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                              ,thread float3& colour,float ambient,float3 source
#endif
                              ) {
    float light=1-contact.loss*(1-.62*shine);
    if(wheels.grid.z>0) light*=vehicleContact(p,contact.upward,wheels);
    if(contact.upward>.7f) light*=1-tyreInk(p,wheels);
    float open=1;
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    // The cached scene includes the direct light visible at each point.
    // A moving occluder can remove that contribution only. It cannot
    // cast another shadow in the shade or across other lamps or a mirror.
    if(v.weather.z>=4) {
        float2 shelter=movingShelter(p,contact.upward,v,moving);
        light*=mix(1.f,shelter.x,.62f*ambient);
        open=shelter.y;
    } else if(any(source>0)) {
        float shadow=0;
        if(v.lantern.w!=0) {
            float3 delta=v.lantern.xyz-p;
            uint kind=uint(abs(v.lantern.w))&3u;
            if(delta.y>.5f) shadow=lanternShade(delta,moving,0,kind==2 ? .147f : .094f);
        } else if(v.skyLight.beam.r>0 && v.sun.y>0) {
            float3 coord=lightSpace(p,v);
            float fade=1-smoothstep(.78f,1.f,max(abs(coord.x),abs(coord.y)));
            coord.z+=.00012f;
            if(fade>0) shadow=(1-sunVisibility(coord,moving))*fade;
        }
        colour-=min(colour,source)*shadow;
    }
#else
    if(v.weather.z>=4) {
        float2 shelter=movingShelter(p,contact.upward,v,moving);
        light*=shelter.x;
        open=shelter.y;
    } else if(v.lantern.w!=0) {
        float3 delta=v.lantern.xyz-p;
        uint kind=uint(abs(v.lantern.w))&3u;
        float r=lampRadius[kind], distance=length(delta);
        if(distance<r && delta.y>.5) {
            float influence=(1-smoothstep(.46*r,r,distance))*(1-.55*shine);
            float shadow=lanternShade(delta,moving,0,kind==2 ? .147f : .094f);
            light*=1-shadow*influence*mix(.34,.62,v.lightRight.w);
        }
    } else if(v.skyLight.beam.r>0 && v.sun.y>0) {
        float3 coord=lightSpace(p,v);
        float fade=1.-smoothstep(.78,1.,max(abs(coord.x),abs(coord.y)));
        if(fade>0) light*=1.-(1.-sunVisibility(coord,moving))*fade*mix(.53,.23,v.weather.x);
    }
#endif
    return float2(light,open);
}

#if defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
// Evaluate soft shade at half source dimensions. All depth taps still
// come from the original scene. Place each SIMD quad on a 2 x 2 group
// of receivers, including at the padded edge of the last group.
kernel void localShade(constant View& v [[buffer(0)]],
                       constant VehicleField& wheels [[buffer(1)]],
                       texture2d<half,access::read> scene [[texture(0)]],
                       depth2d<float> depth [[texture(1)]],depth2d<float> moving [[texture(2)]],
                       texture2d<uint,access::write> contacts [[texture(3)]],
                       uint2 tile [[threadgroup_position_in_grid]],uint i [[thread_index_in_threadgroup]]) {
    uint2 cell=tile*8+uint2(((i>>1)&6u)+(i&1u),((i>>3)&6u)+((i>>1)&1u));
    uint2 size=uint2(depth.get_width(),depth.get_height());
    uint2 at=min(cell*2,size-1);
    float2 pixel=float2(at)+.5;
    float2 scale=1./float2(size);
    // The SE gather also contains the centre depth. Its two axial
    // neighbours seed both the contact estimate and the bevel normal.
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::nearest);
    float4 se=depth.gather(tap,(pixel+.5)*scale);
    float z=.04/max(1.e-6,se.w);
    Contact contact=contactShade(depth,z,pixel,scale,float2(cell),v,se.zx);
    if(any(cell*2>=size)) return;
    float visibility=1;
    if(z<62.) {
        float2 uv=(2.*pixel*scale-1.)*float2(v.right.w,-v.up.w);
        float3 p=v.eye.xyz+z*(v.forward.xyz+v.right.xyz*uv.x+v.up.xyz*uv.y);
        half3 c=scene.read(at).rgb;
        float shine=smoothstep(.25,.86,float(max(c.r,max(c.g,c.b))));
        visibility=localVisibility(p,shine,contact,v,moving,wheels).x;
    }
    contacts.write(uint4(as_type<uint>(half2(z,1-visibility)),0,0,0),cell);
}

// Test the actual receiver depth per displayed pixel. A shadow under a
// wheel cannot leak onto the spokes or onto the far side of a window.
inline float visibilityAt(texture2d<uint> contacts,float2 pixel,float z,float pitch) {
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::nearest);
    float2 cell=(pixel-.5)*.5;
    float2 uv=(floor(cell)+1.)/float2(contacts.get_width(),contacts.get_height());
    // Both channels need the same four texels. Gather one word per
    // neighbour and unpack the original two halves without quantising.
    uint4 samples=contacts.gather(tap,uv);
    half4 a=as_type<half4>(samples.xy),b=as_type<half4>(samples.zw);
    half4 loss=half4(a.yw,b.yw);
    if(all(loss==0.h)) return 1.f;
    half4 depths=half4(a.xz,b.xz);
    half2 f=half2(fract(cell));
    half4 weights=half4(1.h-f.x,f.x,f.x,1.h-f.x)*half4(f.y,f.y,1.h-f.y,1.h-f.y);
    // At a grazing angle even the two closest paving samples can be
    // metres apart. Trust a plane that interpolates to the receiver,
    // then reject foreign depths at a discontinuity.
    half limit=half(.024+z*(.001+7.*pitch));
    half plane=abs(dot(weights,depths)-half(z));
    weights*=saturate(1.h-min(plane,abs(depths-half(z)))/limit);
    return 1.f-float(dot(weights,loss)/max(.125h,dot(weights,half4(1))));
}
#endif

// One thread integrates a column of air. Each plane holds the fraction
// of the ray scattered in direct light, then the total scattered fraction.
// Quadratic spacing keeps the first planes in a porch, the last across a quad.
constant float airRange=112.;
kernel void inscatter(constant View& v [[buffer(0)]],
                      texture3d<half,access::write> field [[texture(0)]],
                      depth2d<float> sun [[texture(1)]],depth2d<float> district [[texture(2)]],
                      depth2d<float> moving [[texture(3)]],texture3d<float> vapour [[texture(4)]],
                      uint2 cell [[thread_position_in_grid]]) {
    uint2 size=uint2(field.get_width(),field.get_height());
    if(any(cell>=size)) return;
    float2 uv=(float2(cell)+.5)/float2(size);
    float2 ndc=(uv-.5)*float2(2,-2);
    float3 ray=normalize(v.forward.xyz+v.right.xyz*ndc.x*v.right.w+v.up.xyz*ndc.y*v.up.w);
    float3 axis=float3(dot(ray,v.lightRight.xyz),dot(ray,v.lightUp.xyz),dot(ray,v.sun.xyz));
    float3 nearOrigin=lightSpace(v.eye.xyz,v);
    float3 nearStep=axis/float3(41,41,160);
    float3 farOrigin=lightProjection(v.eye.xyz,v.district,v);
    float3 farStep=axis/(max(41.f,v.district.w)*float3(1,1,4));
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::linear,compare_func::greater_equal);
    uint planes=field.get_depth()-1;
    // The moving map faces down during precipitation and follows a lamp
    // at night. Only its directional projection can eclipse the sun.
    bool solar=v.weather.z<4 && v.lantern.w==0;
    uint steps=v.weather.x>=.97f ? 2 : planes>8 ? 4 : 3;
    float extinction=v.air.w;
    // The broad cloud columns vary slowly across this 112 m volume.
    float nearCloud=cloudTransmission(v.eye.xyz,v);
    float farCloud=cloudTransmission(v.eye.xyz+airRange*ray,v);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    float seed=displayNoise(cell);
#else
    float seed=fract(52.982*fract(dot(float2(cell),float2(.06711,.00584))));
#endif
    float2 path=0;
    float start=0;
    field.write(half4(0),uint3(cell,0));
    for(uint i=1;i<=planes;i++) {
        float fraction=float(i)/float(planes);
        float end=airRange*fraction*fraction;
        float middle=.5*(start+end);
        float3 p=v.eye.xyz+ray*middle;
        // The district origin is ten metres above the local terrain.
        // Dry air clears with height. In mist, denser pockets drift with
        // the same wind as the precipitation and lower cloud deck.
        float height=max(0.f,p.y-v.district.y+7.f);
        float density=exp2(-.037*height-.015*middle)*(1-smoothstep(76.,airRange,middle));
        if(planes>8 || v.weather.z==3) {
            float gust=v.weather.z==5 ? 2.46f : v.weather.z==6 ? .42f : .84f;
            float3 wind=p-float3(1,0,.32)*gust*v.eye.w;
            float cloud=turbulence(vapour,wind*float3(.004,.008,.004));
            density*=1.+cloud*(.41+.96*v.weather.y);
        }
        // Stratify the substeps without changing their phase from frame
        // to frame. The 34 m transition stays within the near shadow map
        // even at the end of its six-metre recentering interval.
        float stride=(end-start)/float(steps);
        float t=start+stride*(.09+.82*fract(seed+.618034*i));
        float lit=0;
        for(uint k=0;k<steps;k++,t+=stride) {
            if(t<34.) {
                float3 a=nearOrigin+nearStep*t;
                float2 at=.5+float2(.5,-.5)*a.xy;
                float clear=sun.sample_compare(tap,at,a.z);
                if(solar) clear*=moving.sample_compare(tap,at,a.z);
                lit+=clear;
            } else {
                float3 b=farOrigin+farStep*t;
                float edge=max(abs(b.x),abs(b.y));
                float sample=district.sample_compare(tap,.5+float2(.5,-.5)*b.xy,b.z);
                lit+=mix(sample,1.f,smoothstep(.87f,1.f,edge));
            }
        }
        // Beer-Lambert over this segment, weighted once by the
        // transmittance through all the segments nearer to the eye.
        float opacity=1-exp(-extinction*density*(end-start));
        float cloud=mix(nearCloud,farCloud,middle/airRange);
        path+=(1-path.y)*opacity*float2(cloud*lit/float(steps),1.f);
        field.write(half4(half2(path),0,0),uint3(cell,i));
        start=end;
    }
}

// Recover each pixel's own path, never a neighbouring surface depth.
// Replace a share of the isotropic air light with a forward scattering
// lobe. A shaded path loses haze even if the wall behind it is sunlit.
inline float3 throughAir(float3 colour,float3 ray,float d,float2 uv,constant View& v,
                         texture3d<half> field,bool sunny=false) {
#if !defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    if(!sunny && (v.lightRight.w>0 || v.weather.x>=.97)) return colour;
#endif
    if(d<.25f || d>=v.forward.w) return colour;
    constexpr sampler linearAir(coord::normalized,address::clamp_to_edge,filter::linear);
    float count=float(field.get_depth());
    float layer=(.5+(count-1)*sqrt(saturate(d/airRange)))/count;
    float2 path=float2(field.sample(linearAir,float3(uv,layer),level(0)).rg);
    // Molecular scattering is broad. Hazy air has a more pronounced
    // forward peak. Both phase functions integrate to 4 pi. The direct
    // illuminance already contains the Lambertian factor of 1/pi.
    float cosine=dot(ray,v.sun.xyz);
    float g=.63f+.12f*v.weather.y;
    float lobe=1+g*g-2*g*cosine;
    float molecular=.75f*(1+cosine*cosine);
    float aerosolPhase=(1-g*g)*rsqrt(lobe)/lobe;
    float phase=mix(molecular,aerosolPhase,.58f+.33f*v.weather.y);
    float3 direct=v.skyLight.beam*(.25f*phase*path.x);
    // aerialLight already applied extinction and the broad horizon
    // colour. Replace just the local scattering with the shadowed dome.
    float3 diffuse=(v.skyLight.zenith+v.skyLight.ground)*(.32f*path.y);
    float3 removed=min(.35f*colour,horizonTint(v)*path.y);
    float fade=smoothstep(.25f,1.65f,d)*(1-smoothstep(.57f*v.forward.w,v.forward.w,d));
    return colour+fade*(direct+diffuse-removed);
}
