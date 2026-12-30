#pragma once

constant bool inFlight [[function_constant(5)]];
struct AircraftSunlight { float4 origin, spar; };

// The crop moves with the aircraft. The spar bounds the filter work
// and estimates the distance to the blocker along the solar ray. The
// shadow itself is cast by the complete posed mesh, including its crew.
inline float3 aircraftShade(float3 ray,float z,float2 pixel,float2 scale,constant View& v,
                            constant AircraftSunlight& craft,depth2d<float> aircraft,
                            depth2d<float> depth,depth2d<float> nearMap,depth2d<float> farMap) {
    float3 p=v.eye.xyz+ray*z;
    float3 delta=p-craft.origin.xyz;
    float2 q=float2(dot(delta,v.lightRight.xyz),dot(delta,v.lightUp.xyz));
    float2 halfSpan=float2(dot(craft.spar.xyz,v.lightRight.xyz),dot(craft.spar.xyz,v.lightUp.xyz));
    float t=clamp(dot(q,halfSpan)/max(.001f,dot(halfSpan,halfSpan)),-1.f,1.f);
    float extent=craft.origin.w, texel=2*extent/aircraft.get_width();
    float travel=dot(t*craft.spar.xyz-delta,v.sun.xyz);
    // The solar disc subtends 0.53 degrees. Broaden the penumbra as
    // the keel lifts off the meadow or the sun approaches the horizon.
    float radius=max(.92f*texel,.00465f*travel);
    float reach=craft.spar.w+radius+texel;
    float2 offset=q-t*halfSpan;
    if(dot(offset,offset)>reach*reach) return 1;

    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::linear,compare_func::greater_equal);
    float bias=texel*.72f;
    float ref=max(0.f,.5f+(dot(delta,v.sun.xyz)+bias)/max(160.f,4*extent));
    float2 uv=.5f+q*float2(.5f,-.5f)/extent;
    float r=.5f*radius/extent;
    // Equal-area disc quadrature, fixed in the light's basis so that
    // turning the chase camera cannot move the lobes across the field.
    constexpr float2 disc[] = {
        {.35f,0},{0,.35f},{-.35f,0},{0,-.35f},
        {.73f,.30f},{.30f,.73f},{-.30f,.73f},{-.73f,.30f},
        {-.73f,-.30f},{-.30f,-.73f},{.30f,-.73f},{.73f,-.30f}
    };
    float open=0;
    for(uint i=0;i<12;i++) open+=aircraft.sample_compare(tap,uv+r*disc[i],ref);
    if(open>=12) return 1;

    // Differentiate reverse depth in the source image, even for a
    // higher-resolution print. Compute a receiver normal only in shade.
    constexpr sampler point(coord::normalized,address::clamp_to_edge,filter::nearest);
    float4 d=depth.gather(point,(floor(pixel)+1)*scale);
    float2 slope=(d.zx-d.w)/max(d.w,1.e-6f);
    float3 dx=v.right.xyz*(2*v.right.w*scale.x)-ray*slope.x;
    float3 dy=v.up.xyz*(-2*v.up.w*scale.y)-ray*slope.y;
    float3 normal=cross(dy,dx);
    normal*=rsqrt(max(dot(normal,normal),1.e-22f));
    float incidence=dot(normal,v.sun.xyz);
    if(incidence<=0) return 1;

    // A sunlit roof, a shaded street and the sky beneath the same hull
    // have different light to lose. Preserve diffuse light and haze.
    float lit=1;
    if(z<41) lit=shadowAt(p,normal,v,nearMap);
    float3 district=lightProjection(p+normal*(1.27f*v.district.w/farMap.get_width()),v.district,v);
    float edge=max(max(abs(district.x),abs(district.y)),abs(2*district.z-1));
    if(edge<1 && lit>0) lit*=mix(sunVisibility(district,farMap),1.f,smoothstep(.8f,1.f,edge));
    float3 beam,fill=daylight(normal,v.skyLight,beam);
    beam*=cloudTransmission(p,v);
    float3 direct=beam*incidence;
    float cover=(1-open/12)*lit*(1-smoothstep(.68f,.97f,v.weather.x))*smoothstep(0.f,.12f,v.sun.y);
    return 1-cover*direct/(fill+direct+.12f*beam);
}
