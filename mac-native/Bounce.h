#pragma once
#include <metal_raytracing>

// Reconstruct the survey placements on the GPU. One tightly packed
// triangle stream lets the whole neighbourhood share a primitive AS.
kernel void bounceTriangles(constant View& v [[buffer(0)]],
                            device const VertexRecord *vertices [[buffer(1)]],
                            device const PoseRecord *poses [[buffer(2)]],
                            device const ushort *heights [[buffer(3)]],
                            device const uint *indices [[buffer(4)]],
                            device packed_float3 *points [[buffer(5)]],
                            device uchar4 *albedo [[buffer(6)]],
                            constant uint2& batch [[buffer(7)]],uint id [[thread_position_in_grid]]) {
    uint triangle=id+batch.x;
    Pose m=archivePose(poses,id/batch.y);
    uint kind=m.tint.w;
    bool pane=kind==6 || kind==24 || kind==25 || kind==26 ||
              (kind>=64 && ((kind&7)==4 || ((kind>>3)&7)==4));
    bool solid=(m.flags&4) && !(m.flags&8) && kind!=15 && !pane;
    float3 dye=0;
    uint index=3*(id%batch.y);
    for(uint j=0;j<3;j++) {
        Vertex vert=archiveVertex(vertices,indices[index+j]);
        float3 p=solid ? locate(vert,m,v,heights) : v.sunOrigin.xyz;
        points[3*triangle+j]=packed_float3(p);
        dye+=float3(vert.colour.xyz);
    }
    albedo[triangle]=uchar4(uchar3(clamp(dye/3.f*float3(m.tint.xyz)/255.f,0.f,255.f)),uchar(kind));
}

// A world-locked grid integrates indirect radiance from nearby surfaces.
// A ray miss belongs to the existing sky field. No second sky term is
// added. Store the mean and three directional coefficients for relighting
// the painted returns, arch soffits and road with their actual normals.
kernel void traceStreet(constant View& v [[buffer(0)]],
                        raytracing::primitive_acceleration_structure scene [[buffer(1)]],
                        constant float4& origin [[buffer(2)]],
                        device const ushort *heights [[buffer(3)]],
                        device const packed_float3 *points [[buffer(5)]],
                        device const uchar4 *albedo [[buffer(6)]],
                        device const float4 *lamps [[buffer(7)]],
                        depth2d<float> shadows [[texture(0)]],
                        depth2d<float> roof [[texture(1)]],
                        texture3d<half,access::write> field [[texture(2)]],
                        uint3 cell [[threadgroup_position_in_grid]],uint i [[thread_index_in_threadgroup]]) {
    using namespace raytracing;
    float3 p=origin.xyz+float3(cell);
    constexpr uint count=32;
    float y=1-(2*float(i)+1)/count;
    float angle=float(i)*2.39996323f;
    float r=sqrt(1-y*y);
    float3 dir=float3(cos(angle)*r,y,sin(angle)*r);
    ray search(p,dir,.025f,8.f);
    intersector<triangle_data> query;
    query.assume_geometry_type(geometry_type::triangle);
    query.force_opacity(forced_opacity::opaque);
    auto hit=query.intersect(search,scene);
    float3 incident=0;
    float fraction=0;
    float height=p.y-elevation(p.xz,v,heights);
    float ground=y<-.025f && height>0 ? -height/y : 10.f;
    bool floor=ground<8 && (hit.type==intersection_type::none || ground<hit.distance);
    if(floor || hit.type==intersection_type::triangle) {
        float travel=floor ? ground : hit.distance;
        float3 at=p+dir*travel;
        float3 normal=float3(0,1,0),dye=float3(.17f,.149f,.118f);
        if(!floor) {
            uint k=hit.primitive_id;
            float3 a=points[3*k],b=points[3*k+1],c=points[3*k+2];
            normal=normalize(cross(b-a,c-a));
            if(dot(normal,dir)>0) normal=-normal;
            dye=float3(albedo[k].xyz)/255.f;
            dye*=dye;
        }
        float open=snowExposure(at+.13f*normal,v.roofOrigin.xyz,roof);
        if(v.weather.z==6) dye=mix(dye,float3(.74f,.79f,.86f),v.climate.y*open*smoothstep(.55f,.95f,normal.y));
        if(v.weather.z==4 || v.weather.z==5) dye*=1-.3f*v.climate.y*open;
        float3 sun;
        float3 light=daylight(normal,v.skyLight,sun)*(.26f+.58f*open);
        float nl=saturate(dot(normal,v.sun.xyz));
        if(sun.r>0 && nl>0) light+=sun*nl*shadowAt(at,normal,v,shadows)*cloudTransmission(at,v);
        if(v.lightRight.w>0) {
            float4 row=lightCell(at.xz,lamps);
            for(uint j=uint(row.x);j<uint(row.y);j++) {
                float4 lamp=lamps[j];
                float3 to=lamp.xyz-at;
                float d=length(to);
                uint kind=uint(abs(lamp.w))&3;
                float nl=dot(normal,to);
                if(d<.15f || d>lampRadius[kind] || nl<=0) continue;
                ray lampRay(at+.026f*normal,to/d,.02f,d-.12f);
                if(query.intersect(lampRay,scene).type==intersection_type::none)
                    light+=candlepower[kind]*(nl/d*lampBeam(kind,to.y/d,enclosure(lamp.w))*lampGain(v)/(.46f+d*d));
            }
        }
        fraction=1-smoothstep(4.f,8.f,travel);
        incident=min(dye,.82f)*light*fraction;
    }
    float4 sample=float4(incident,fraction)/float(count);
    float4 mean=simd_sum(sample),x=simd_sum(sample*dir.x),up=simd_sum(sample*y),z=simd_sum(sample*dir.z);
    if(i==0) {
        uint3 stride=uint3(0,0,field.get_depth()/4);
        field.write(half4(mean),cell);
        field.write(half4(x),cell+stride);
        field.write(half4(up),cell+2*stride);
        field.write(half4(z),cell+3*stride);
    }
}

inline float3 wallReturn(float3 p,float3 n,float3 ambient,constant View& v,texture3d<half> field) {
    if(v.bounce.w==0) return ambient;
    float3 grid=p+.38f*n-v.bounce.xyz;
    float3 extent=float3(field.get_width(),field.get_height(),field.get_depth()/4);
    float3 edge=min(grid,extent-1-grid);
    float reach=smoothstep(.15f,2.9f,min(edge.x,min(edge.y,edge.z)));
    if(reach<=0) return ambient;
    float3 uv=(grid+.5f)/extent;
    uv.z*=.25f;
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::linear);
    float3 stride=float3(0,0,.25f);
    float4 a=float4(field.sample(tap,uv,level(0)));
    float4 b=float4(field.sample(tap,uv+stride,level(0)));
    float4 c=float4(field.sample(tap,uv+2*stride,level(0)));
    float4 d=float4(field.sample(tap,uv+3*stride,level(0)));
    float4 bounced=max(0.f,a+2*(b*n.x+c*n.y+d*n.z));
    // Bound bleed at thin walls. Exchange part of the broad street
    // estimate rather than adding the same ground light twice.
    float3 returned=min(bounced.rgb,ambient*1.7f+.025f*v.skyLight.zenith+.013f*v.lightRight.w);
    return ambient+reach*.48f*(returned-.28f*ambient*saturate(bounced.a));
}
