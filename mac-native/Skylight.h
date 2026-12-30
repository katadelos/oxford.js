#pragma once

// Eight equal solid-angle sectors, staggered in elevation. The overhead
// shelter map supplies the cap. Opposite sectors have the same elevation.
constant float2 skyBearing[] = {
    {.9238795,.3826834},{.3826834,.9238795},{-.3826834,.9238795},{-.9238795,.3826834},
    {-.9238795,-.3826834},{-.3826834,-.9238795},{.3826834,-.9238795},{.9238795,-.3826834}
};
struct SkyFrame { float3 across, up, ray; };
struct SkyAperture { float4 centre, radiance[8]; };
inline SkyFrame sectorFrame(uint i) {
    float2 a=skyBearing[i];
    float2 slope=(i&1u) ? float2(.6,.8) : float2(.9165151,.4);
    return { float3(a.y,0,-a.x), float3(-slope.y*a.x,slope.x,-slope.y*a.y),
             float3(slope.x*a.x,slope.y,slope.x*a.y) };
}

// Snap independently in each projection, not along the survey axes.
// Both stages use the same basis, texel pitch and reversed depth range.
inline float3 skyPosition(float3 p,float3 origin,SkyFrame frame,float pitch) {
    float2 centre=float2(dot(origin,frame.across),-dot(origin,frame.up));
    float2 shift=centre-round(centre/pitch)*pitch;
    float3 q=p-origin;
    return float3(float2(dot(q,frame.across),-dot(q,frame.up))+shift,dot(q,frame.ray));
}

struct SkyProjection {
    float4 clip [[position]];
    uint tile [[viewport_array_index]];
};
vertex SkyProjection skylightVertex(uint i [[vertex_id]],uint j [[instance_id]],
                                   constant View& v [[buffer(0)]],device const VertexRecord *vertices [[buffer(1)]],
                                   device const PoseRecord *poses [[buffer(2)]],device const ushort *samples [[buffer(3)]]) {
    bool dome=v.sunOrigin.w>0;
    uint tile=dome ? (j&7u) : 0u;
    Pose model=archivePose(poses,dome ? j>>3u : j);
    uint tag=model.tint.w;
    // A fine glazing bar can be smaller than a sun-map texel and have
    // no coarse shadow flag. Keep the bar but let the pane transmit.
    bool pane=tag==6 || tag==24 || tag==25 || tag==26 || (model.flags&8) ||
              (tag>=64 && ((tag&7)==4 || ((tag>>3)&7)==4));
    Vertex vert=archiveVertex(vertices,i);
    if(pane || vert.colour.w==2 || tag==7 || tag==8 || tag==9)
        return {float4(2,2,2,1),tile};
    float3 p=locate(vert,model,v,samples);
    SkyFrame basis=dome ? sectorFrame(tile) : SkyFrame{v.lightRight.xyz,v.lightUp.xyz,v.sun.xyz};
    float radius=dome ? v.sunOrigin.w : 10.25f;
    float pitch=2*radius/(dome ? 1152.f : 3456.f);
    float3 at=skyPosition(p,v.sunOrigin.xyz,basis,pitch);
    return {float4(at.xy*float2(1,-1)/radius,.5f+at.z/48.f,1),tile};
}

// Gather order is SW, SE, NE, NW. Reconstruct the height above the
// actual receiver plane at every sample. A sloping roof must not hide
// its own sky or cast a shadow on itself at a low solar elevation.
inline float4 abovePlane(float2 f,float4 gap,float3 n,SkyFrame basis,float pitch) {
    float4 x=float4(0,1,1,0)-f.x, y=float4(1,1,0,0)-f.y;
    return gap*dot(n,basis.ray)+pitch*(x*dot(n,basis.across)-y*dot(n,basis.up));
}

inline float sectorLoss(float3 pos,float3 axis,SkyFrame basis,uint i,float pitch,depth2d_array<float> atlas) {
    constexpr sampler point(coord::normalized,address::clamp_to_edge,filter::nearest);
    float tile=float(atlas.get_width())/3;
    float2 pixel=pos.xy/pitch+(float2(i%3u,i/3u)+.5f)*tile-.5f;
    float2 f=fract(pixel);
    float4 samples=atlas.gather(point,(floor(pixel)+1)/(3*tile),0u);
    float4 gap=(samples-.5f)*48-pos.z;
    float4 cover=smoothstep(.003f,.019f,abovePlane(f,gap,axis,basis,pitch));
    // Match the near field to street probes. A distant spire should
    // not stamp eight distinct silhouettes onto the paving.
    cover*=(1-smoothstep(1.f,2.8f,gap))/(1+2.4f*gap*gap);
    float2 pair=mix(cover.wz,cover.xy,f.y);
    return mix(pair.x,pair.y,f.x);
}

// Integrate the blocked portion of the disc-free sky. Normalisation
// preserves the analytic irradiance exactly when all sectors are open.
inline float3 architecturalSky(float3 p,float3 axis,float3 n,float3 ambient,float3 diffuse,
                               constant View& v,depth2d_array<float> atlas,constant SkyAperture& sky) {
    float4 origin=sky.centre;
    float3 delta=p-origin.xyz;
    float rr=dot(delta,delta);
    if(origin.w<=0 || rr>=225.f || axis.y<-.925f) return ambient;
    float pitch=6*origin.w/float(atlas.get_width());
    float3 incoming=0,lost=0;
    for(uint i=0;i<8;++i) {
        SkyFrame basis=sectorFrame(i);
        float3 dir=basis.ray;
        float weight=dot(n,dir)*smoothstep(.015f,.22f,dot(axis,dir));
        if(weight<=0) continue;
        float3 energy=weight*sky.radiance[i].rgb;
        float3 pos=skyPosition(p,origin.xyz,basis,pitch);
        incoming+=energy;
        lost+=energy*sectorLoss(pos,axis,basis,i,pitch,atlas);
    }
    float3 attenuation=lost/max(.000001f,incoming);
    float3 ground=v.skyLight.ground*(.5f-.5f*n.y);
    float3 upperShare=saturate(1-ground/max(.000001f,diffuse));
    float strength=.72f*(1-smoothstep(100.f,225.f,rr));
    return ambient*(1-strength*upperShare*attenuation);
}

// The tight map adds only nearby occluders. The wider maps retain all
// existing shade from distant buildings, canopies and the skyline.
inline float fineSun(float3 p,float3 axis,float lit,constant View& v,
                     depth2d_array<float> atlas,constant SkyAperture& sky) {
    if(sky.centre.w<=0 || lit<=0 || dot(axis,v.sun.xyz)<=.015f) return lit;
    SkyFrame basis={v.lightRight.xyz,v.lightUp.xyz,v.sun.xyz};
    float size=float(atlas.get_width()),pitch=20.5f/size;
    float3 pos=skyPosition(p,v.sunOrigin.xyz,basis,pitch);
    float edge=max(max(abs(pos.x),abs(pos.y)),abs(pos.z));
    if(edge>=10.f) return lit;
    constexpr sampler point(coord::normalized,address::clamp_to_edge,filter::nearest);
    float2 at=pos.xy/pitch+.5f*size-.5f;
    float2 base=floor(at), f=at-base;
    float blocked=0;
    for(uint j=0;j<4;++j) {
        float2 corner=float2(j&1u,j>>1u)*2-1;
        float4 gap=(atlas.gather(point,(base+corner+1)/size,1u)-.5f)*48-pos.z;
        float2 local=f-corner;
        float4 height=abovePlane(local,gap,axis,basis,pitch);
        float4 weight=saturate(1-abs(float4(0,1,1,0)-local.x)*.5f)*
                      saturate(1-abs(float4(1,1,0,0)-local.y)*.5f);
        // Once the angular diameter of the sun spans several texels
        // the wide contact-hardening filter owns the penumbra.
        float4 spread=gap*(.00465f+.007f*v.air.z);
        float4 cover=smoothstep(.0006f,.002f,height)*(1-smoothstep(pitch,4*pitch,spread));
        blocked+=dot(weight,cover);
    }
    float correction=1-smoothstep(7.5f,10.f,edge);
    return mix(lit,min(lit,saturate(1-.25f*blocked)),correction);
}
