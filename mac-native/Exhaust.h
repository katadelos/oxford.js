#pragma once

struct Plume {
    float4 site; // Release carried by the slipstream and buoyancy, radius in metres.
    float4 mist; // Fractional age, phase, thrust, initial density.
};

struct Steam {
    float4 clip [[position]];
    float2 uv;
    float4 state [[flat]];
    half3 radiance [[flat]];
    half2 light [[flat]];
};

vertex Steam exhaustVertex(uint i [[vertex_id]],uint index [[instance_id]],constant View& v [[buffer(0)]],
                           constant Plume* plumes [[buffer(5)]],device const float4* lamps [[buffer(7)]],
                           depth2d<float> sun [[texture(3)]]) {
    Plume puff=plumes[index];
    float age=puff.mist.x,phase=puff.mist.y;
    float3 p=puff.site.xyz;
    float radius=puff.site.w;
    float4 clip=project(p,v);
    const Steam hidden={float4(-2,-2,-2,1),0,0,0,0};
    if(clip.w<=.1 || any(abs(clip.xy)>clip.w+2.5*radius)) return hidden;
    float3 ray=p-v.eye.xyz;
    float d=length(ray);
    float density=puff.mist.w*pow(1-age,1.66)*smoothstep(.1,max(.3,radius),clip.w);
    float4 sky=v.air;
    density*=airTransmission(d,p.y,v);
    if(density<.002) return hidden;

    float soot=puff.mist.z*pow(1-age,1.7);
    float3 beam;
    float3 ambient=daylight(float3(0,1,0),v.skyLight,beam);
    beam*=cloudTransmission(p,v);
    float lit=shadowAt(p,float3(0,1,0),v,sun);
    float back=saturate(dot(ray/d,v.sun.xyz));
    float3 light=1.27*ambient+beam*lit*(.23+.61*pow(back,6.));
    if(v.lightRight.w>0) {
        float4 row=lightCell(p.xz,lamps);
        if(row.w>0) {
            for(uint j=uint(row.x);j<uint(row.y);j++) {
                float4 lamp=lamps[j];
                float3 delta=p-lamp.xyz;
                float rr=dot(delta,delta);
                uint kind=uint(abs(lamp.w))&3u;
                float beam=lampBeam(kind,-delta.y*rsqrt(max(.01f,rr)),enclosure(lamp.w));
                light+=candlepower[kind]*(.28*beam*lampGain(v)*saturate(1-rr/96.)/(1+rr));
            }
        }
    }
    light+=v.lightUp.w*float3(.62,.71,1.);
    light*=mix(float3(1,.99,.96),float3(.119,.113,.108),soot);

    float2 uv=float2((i&1)*2,(i>>1)*2)-1.;
    float2 size=radius*float2(1,1.21+.235*sin(phase));
    clip.xy+=uv*size/float2(v.right.w,v.up.w);
    float angle=phase+age*(2+sin(phase));
    float2x2 roll=float2x2(cos(angle),sin(angle),-sin(angle),cos(angle));
    float2 direction=float2(dot(v.sun.xyz,v.right.xyz),dot(v.sun.xyz,v.up.xyz));
    return {clip,roll*uv,float4(clip.w,radius,density,phase+age*.52),half3(light),
            half2(roll*direction*(.16*lit*sky.x))};
}

fragment half4 exhaustCloud(Steam parcel [[stage_in]],constant View& v [[buffer(0)]],
                            constant float2& pixelSize [[buffer(1)]],constant EyeResponse& exposure [[buffer(2)]],
                            depth2d<float> depth [[texture(1)]],texture3d<float> vapour [[texture(4)]]) {
    float r2=dot(parcel.uv,parcel.uv);
    if(r2>=1) discard_fragment();
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::nearest);
    float z=.04/max(1.e-6,depth.sample(tap,parcel.clip.xy*pixelSize));
    // Fade through the depth of the parcel at an intersecting chimney,
    // bridge or roof instead of clipping the centre plane against it.
    float chord=max(.001,sqrt(1-r2)*parcel.state.y);
    float visible=saturate(.5+.5*(z-parcel.state.x)/chord);
    if(visible<=0) discard_fragment();
    float3 q=float3(.31*parcel.uv,parcel.state.w);
    float broad=turbulence(vapour,q);
    float fine=turbulence(vapour,q.yzx*3.57+.31*broad);
    float curls=turbulence(vapour,q*10.3+.19*fine);
    float turbulence=.91*broad+.49*fine+.22*curls;
    float volume=smoothstep(.01,.91,.87-sqrt(r2)+turbulence)*(1-smoothstep(.46,1.,r2));
    float3 radiance=float3(parcel.radiance)*(.89+.16*volume+.23*turbulence+dot(parcel.uv,float2(parcel.light)));
    return half4(half3(film(radiance,exposure,v.lightRight.w)),half(parcel.state.z*volume*visible));
}
