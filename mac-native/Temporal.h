#pragma once

struct RestoredStreet {
    half4 scene [[color(0)]];
    half4 light [[color(1)]];
    half coverage [[color(2)]];
    float z [[depth(any)]];
};

// Both street buffers are on the display grid. Reproject the last raw
// sample, never a filtered result. Camera motion supplies the subpixel
// displacement without vibrating the lens or resampling current depth.
// The projection uses homogeneous (ray, depth / near) for reversed Z.
fragment RestoredStreet restoreStreet(Sky s [[stage_in]],
                                      constant View& v [[buffer(0)]],
                                      constant View& old [[buffer(18)]],
                                      texture2d<half> coverage [[texture(31)]],
                                      texture2d<half> raw [[texture(26)]],
                                      texture2d<half> beam [[texture(27)]],
                                      depth2d<float> depth [[texture(28)]],
                                      texture2d<half> prior [[texture(29)]],
                                      depth2d<float> oldDepth [[texture(30)]]) {
    uint2 p=uint2(s.clip.xy);
    float z=depth.read(p);
    half4 now=raw.read(p);
    RestoredStreet result={now,beam.read(p),coverage.read(p).r,z};
    if(z==0 || old.forward.w==0 || result.coverage<1.h) return result;
    float3 q=s.ray+(v.eye.xyz-old.eye.xyz)*(z/.04f);
    float forward=dot(q,old.forward.xyz);
    if(forward<=.04f) return result;
    float2 clip=float2(dot(q,old.right.xyz)/old.right.w,dot(q,old.up.xyz)/old.up.w)/forward;
    float2 uv=.5f+clip*float2(.5f,-.5f);
    if(any(uv<=0.f) || any(uv>=1.f)) return result;
    float2 size=float2(raw.get_width(),raw.get_height());
    float2 motion=uv*size-s.clip.xy;
    float shift=dot(motion,motion);
    if(shift<.001f || shift>4096.f) return result;

    // Gather order is SW, SE, NE, NW. Reject a foreground silhouette
    // anywhere in the filter footprint. Interpolate inverse depth to
    // test a sloping plane against its predicted position.
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::linear);
    float4 d=oldDepth.gather(tap,uv);
    float expected=z/forward;
    if(any(abs(d-expected)>.025f*expected)) return result;
    float2 f=fract(uv*size-.5f);
    float sample=mix(mix(d.w,d.z,f.x),mix(d.x,d.y,f.x),f.y);
    float error=abs(sample-expected)/expected;
    if(error>.001f) return result;
    half3 previous=prior.sample(tap,uv,level(0)).rgb;
    // A new highlight, opening or change of illumination takes priority.
    half3 bound=.001h+.28h*now.rgb;
    float weight=.39f*(1-smoothstep(.00012f,.001f,error))*(1-smoothstep(256.f,4096.f,shift));
    result.scene.rgb+=half(weight)*clamp(previous-now.rgb,-bound,bound);
    return result;
}
