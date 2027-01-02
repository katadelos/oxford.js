#include <metal_stdlib>
#include "Lighting.h"
using namespace metal;
#include "MaterialAtlas.h"

#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
struct MirrorPlane { float4 equation, frame; };
#endif

struct View {
    float4 eye, right, up, forward, sunOrigin, field, town, horizon, labels, sun, weather, lightRight, lightUp, probe;
    float4 district, lantern, roofOrigin, air, climate, solar;
    SkyLight skyLight;
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    float4 priorProbe;
    MirrorPlane panes[4];
    float4 clipPlane;
    float4 mirrorWeights;
    float4 bounce;
#endif
};
// Switch-on controls output. The same pre-exposure as the sky then
// applies to the burner, its lit surfaces and scattering in the air.
inline float lampGain(constant View& v) {
    return v.lightRight.w*v.skyLight.direct.w;
}
struct Vertex {
    packed_float3 position;
    char4 normal;
    uchar4 colour;
    half2 uv;
};
struct Pose {
    packed_float3 x, y, z, offset;
    uchar4 tint;
    uchar flags, bake;
    ushort label;
};
// A page may begin either array immediately after an odd count of
// 32-bit indices. Read complete records with four-byte aligned vectors.
typedef uint4 ArchiveWords __attribute__((aligned(4)));
typedef uint2 ArchivePair __attribute__((aligned(4)));
struct VertexRecord { ArchiveWords geometry; ArchivePair surface; };
struct PoseRecord { ArchiveWords x, y, z; ArchivePair surface; };
static_assert(sizeof(VertexRecord)==sizeof(Vertex) && alignof(VertexRecord)==4, "24-byte vertex");
static_assert(sizeof(PoseRecord)==sizeof(Pose) && alignof(PoseRecord)==4, "56-byte pose");

inline Vertex archiveVertex(device const VertexRecord *vertices,uint i) {
    VertexRecord r=vertices[i];
    return {packed_float3(as_type<float3>(r.geometry.xyz)), as_type<char4>(r.geometry.w),
            as_type<uchar4>(r.surface.x), as_type<half2>(r.surface.y)};
}

inline Pose archivePose(device const PoseRecord *poses,uint j) {
    PoseRecord r=poses[j];
    float4 a=as_type<float4>(r.x), b=as_type<float4>(r.y), c=as_type<float4>(r.z);
    uchar4 detail=as_type<uchar4>(r.surface.y);
    return {packed_float3(a.xyz),packed_float3(a.w,b.xy),packed_float3(b.zw,c.x),packed_float3(c.yzw),
            as_type<uchar4>(r.surface.x),detail.x,detail.y,ushort(r.surface.y>>16)};
}

struct Surface {
    float4 clip [[position]];
    float3 world;
    float3 normal;
    half3 tint;
    float2 uv;
    uint kind [[flat]];
    uint label [[flat]];
    uint bake [[flat]];
    float3 local;
};

float elevation(float2 p, constant View& v, device const ushort *samples) {
    float4 grid = v.field;
    uint base = 0;
    float2 cell = (p-grid.xy)*0.25;
    if (any(cell < 0) || any(cell > grid.zw-1)) {
        base += uint(grid.z)*uint(grid.w);
        grid = v.town;
        cell = (p-grid.xy)*0.25;
        if (any(cell < 0) || any(cell > grid.zw-1)) {
            base += uint(grid.z)*uint(grid.w);
            grid = v.horizon;
            cell = clamp((p-grid.xy)*0.05, float2(0), grid.zw-1);
        }
    }
    uint2 i = min(uint2(cell), uint2(grid.zw)-2);
    float2 s = cell-float2(i);
    uint stride = uint(grid.z);
    uint k = base+i.y*stride+i.x;
    float b=samples[k+1], c=samples[k+stride];
    if (grid.x == v.horizon.x)
        return mix(mix(float(samples[k]),b,s.x),mix(c,float(samples[k+stride+1]),s.x),s.y)*0.01-24;
    // Both triangles meet at b and c. Fetch just the third corner of
    // the containing triangle, including for street-level fragments.
    bool north=s.x+s.y<=1;
    float a=samples[north ? k : k+stride+1];
    float2 weight=north ? s : 1-s.yx;
    float h=a+(b-a)*weight.x+(c-a)*weight.y;
    return h*(1.0/256.0)-32;
}

#include "Botany.h"

inline float3 placed(float3 local,Pose model) {
    return float3(model.offset)+float3(model.x)*local.x+float3(model.y)*local.y+float3(model.z)*local.z;
}

float3 locate(Vertex vert, Pose model, constant View& v, device const ushort *samples) {
    float3 local = vert.position;
    if((model.flags&3)==1 && model.tint.w!=7) return placed(local,model);
    if (model.flags & 2) {
        float3 x=model.x, y=model.y;
        local.xy += float2(vert.uv)*(rsqrt(max(float2(dot(x,x),dot(y,y)),1e-10))-float2(1/1.2,1/1.8));
    }
    float3 p = placed(local,model);
    if (!(model.flags & 1)) p.y += elevation(p.xz,v,samples);
    if(model.tint.w==7 && (model.flags&24))p=growth(p,local,model,v);
    return p;
}

float4 project(float3 p, constant View& v) {
    float3 q = p-v.eye.xyz;
    return float4(dot(q,v.right.xyz)/v.right.w, dot(q,v.up.xyz)/v.up.w, 0.04, dot(q,v.forward.xyz));
}

float3 lightProjection(float3 p,float4 origin,constant View& v) {
    float3 q=p-origin.xyz;
    float halfWidth=max(41.f,origin.w), depth=max(160.f,4*origin.w);
    return float3(dot(q,v.lightRight.xyz)/halfWidth,dot(q,v.lightUp.xyz)/halfWidth,dot(q,v.sun.xyz)/depth+.5f);
}

float3 lightSpace(float3 p, constant View& v) {
    return lightProjection(p,v.sunOrigin,v);
}

inline float4 casterProjection(float3 p,constant View& v) {
    return v.sunOrigin.w<0 ? lanternProjection(p,v.lantern.xyz) : float4(lightSpace(p,v),1);
}

vertex float4 sunVertex(uint i [[vertex_id]], uint j [[instance_id]],
                       constant View& v [[buffer(0)]], device const VertexRecord *vertices [[buffer(1)]],
                       device const PoseRecord *poses [[buffer(2)]], device const ushort *samples [[buffer(3)]], device const Shoot *twigs [[buffer(6)]]) {
    Vertex vert = archiveVertex(vertices,i);
    Pose model = placement(vert,j,poses,twigs);
    if (!(model.flags & 4)) return float4(2,2,2,1);
    return casterProjection(locate(vert,model,v,samples),v);
}

// A greenhouse roof transmits daylight but shelters the ground below.
// Check each pose, as a box batch can mix several pairs of finishes.
vertex float4 roofVertex(uint i [[vertex_id]],uint j [[instance_id]],constant View& v [[buffer(0)]],
                         device const VertexRecord *vertices [[buffer(1)]],device const PoseRecord *poses [[buffer(2)]],
                         device const ushort *samples [[buffer(3)]],device const Shoot *twigs [[buffer(6)]]) {
    Vertex vert=archiveVertex(vertices,i);
    Pose model=placement(vert,j,poses,twigs);
    uint tag=model.tint.w;
    bool pane=tag==6 || tag==15 || tag==24 || tag==25 || tag==26 ||
              (tag>=64 && ((tag&7)==4 || ((tag>>3)&7)==4));
    if(!(model.flags&4) && !pane) return float4(2,2,2,1);
    return casterProjection(locate(vert,model,v,samples),v);
}

struct Leaf {
    float4 clip [[position]];
    float2 uv;
    uint label [[flat]];
    uint threshold [[flat]];
};

vertex Leaf leafVertex(uint i [[vertex_id]], uint j [[instance_id]],
                       constant View& v [[buffer(0)]], device const VertexRecord *vertices [[buffer(1)]],
                       device const PoseRecord *poses [[buffer(2)]], device const ushort *samples [[buffer(3)]], device const Shoot *twigs [[buffer(6)]]) {
    Vertex p=archiveVertex(vertices,i);
    Pose m=placement(p,j,poses,twigs);
    float4 clip=m.flags&4 ? casterProjection(locate(p,m,v,samples),v) : float4(2,2,2,1);
    return {clip,float2(p.uv),m.label,leafThreshold(m)};
}

fragment void leafMask(Leaf leaf [[stage_in]], texture2d_array<half> plants [[texture(5)]]) {
    plantSample(plants,leaf.label,leaf.uv,leaf.threshold);
}

#include "Rooms.h"

inline float3 placedNormal(float3 n,Pose m) {
    float3 x=m.x,y=m.y,z=m.z;
    float3 normal;
    // Most architectural placements are upright. Keep the cofactors
    // (including reversed handedness) even for non-uniform scaling.
    if(x.y==0 && z.y==0 && y.x==0 && y.z==0) {
        normal=float3(y.y*(n.x*z.z-n.z*x.z),n.y*(x.x*z.z-x.z*z.x),y.y*(n.z*x.x-n.x*z.x));
    } else {
        normal=n.x*cross(y,z)+n.y*cross(z,x)+n.z*cross(x,y);
    }
    return normalize(normal+float3(0,1e-10,0));
}

// City marks only complete unit boxes with the matching 0..1 face chart.
// Use spare bits of the flat exposure word. A 16 cm facing, unlike a
// freestanding pier, is split into bands at each opening (core/facade.js).
constant uint boxChart=0x800000u;
constant uint facingBand=0x400000u;

inline uint boxFace(Vertex vert,Pose model) {
    if(vert.normal.w!=2) return 0;
    float3 depth=model.z;
    bool facing=vert.normal.y==0 && abs(dot(depth,depth)-.16f*.16f)<.000032f;
    return boxChart | (facing ? facingBand : 0u);
}

// A stock section is unit scale and shared by boards of different
// lengths. Recover metres after placement. Swept grain (17,18,28)
// already has the carpenter's UVs in the two packed half words.
inline float2 surfaceUV(Vertex vert,Pose m) {
    if(m.tint.w!=32+19) return float2(vert.uv);
    float2 span(length(float3(m.x)),length(float3(m.z)));
    float seed=.95f*fract(dot(float3(m.offset),float3(.731,.293,.857)));
    return float3(vert.position).xz*span+float2(1.49,.69)*seed;
}

#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
#include "Edges.h"
#include "Skylight.h"
#endif

// City has checked every instance of these batches. Keep the ordinary
// architectural path independent of room selection, height-field fetches,
// adjustable sections and wind animation. All positions and normals retain
// the same precision and handedness as the general building path.
vertex Surface rigidBuilding(uint i [[vertex_id]],uint j [[instance_id]],
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                             uint base [[base_vertex]],
#endif
                             constant View& v [[buffer(0)]],device const VertexRecord *vertices [[buffer(1)]],
                             device const PoseRecord *poses [[buffer(2)]]) {
    Pose m=archivePose(poses,j);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    Vertex vert=archiveVertex(vertices,i-base);
    float eased=base ? easeBox(vert,m,v) : 0.f;
#else
    constexpr float eased=0;
    Vertex vert=archiveVertex(vertices,i);
#endif
    float3 p=placed(vert.position,m);
    float3 n=placedNormal(float3(vert.normal.xyz),m);
    half3 dye=half3(vert.colour.xyz)*half3(m.tint.xyz)*(1.0h/255.0h)*(1.0h/255.0h);
    uint finish=uint(m.tint.w)<<8 | uint(m.bake) | boxFace(vert,m);
    return {project(p,v),p,n,dye*dye,surfaceUV(vert,m),0,0,finish,float3(eased,0,0)};
}

// Native road pages already contain world-space points, cut at the
// survey triangles. Their RGB bytes carry millimetre chainage.
vertex Surface roadVertex(uint i [[vertex_id]],constant View& v [[buffer(0)]],
                          device const VertexRecord *vertices [[buffer(1)]]) {
    Vertex vert=archiveVertex(vertices,i);
    float3 p=vert.position;
    float3 n=normalize(float3(vert.normal.xyz)+float3(0,1e-10,0));
    float along=float(as_type<uint>(vert.colour)&0xffffffu)*(1.f/1024)-1024;
    return {project(p,v),p,n,half3(vert.uv.x,0,0),float2(along,vert.uv.y),8,0,0,float3(0)};
}

// Each specimen has a single, level site transform. Keep bark opaque
// during visibility testing and reserve alpha coverage for the crown.
vertex Surface woodVertex(uint i [[vertex_id]],constant View& v [[buffer(0)]],
                          device const VertexRecord *vertices [[buffer(1)]],device const PoseRecord *poses [[buffer(2)]]) {
    Vertex vert=archiveVertex(vertices,i);
    Pose m=archivePose(poses,0);
    float3 p=placed(vert.position,m);
    float3 n=placedNormal(float3(vert.normal.xyz)/127,m);
    half3 dye=half3(vert.colour.xyz)*half3(m.tint.xyz)*(1.h/255.h)*(1.h/255.h);
    float2 uv=(m.label&0x4000) ? float2(float(m.bake)/85,float(m.flags>>5)/3) : float2(vert.uv);
    return {project(p,v),p,n,dye*dye,uv,7,m.label,0,float3(0)};
}

vertex Surface sprayVertex(uint i [[vertex_id]],constant View& v [[buffer(0)]],
                           device const VertexRecord *vertices [[buffer(1)]],device const PoseRecord *poses [[buffer(2)]]) {
    Vertex vert=archiveVertex(vertices,i);
    Pose m=archivePose(poses,0);
    m.flags=8;
    float3 p=growth(placed(vert.position,m),vert.position,m,v);
    float3 n=placedNormal(float3(vert.normal.xyz)/127,m);
    half3 dye=half3(vert.colour.xyz)*half3(m.tint.xyz)*(1.h/255.h)*(1.h/255.h);
    half3 tint=sprayTint(dye*dye,vert.position);
    return {project(p,v),p,n,tint,float2(vert.uv),7,m.label,m.bake,float3(0)};
}

// A blade has one site transform and one shoot transform. Its colour,
// leaf atlas and wind are independent of architectural surface codes.
vertex Surface shootVertex(uint i [[vertex_id]],uint j [[instance_id]],
                           constant View& v [[buffer(0)]],device const VertexRecord *vertices [[buffer(1)]],
                           device const PoseRecord *poses [[buffer(2)]],device const Shoot *twigs [[buffer(6)]]) {
    Vertex vert=archiveVertex(vertices,i);
    Pose m=shootPose(archivePose(poses,0),twigs[j]);
    m.flags=8;
    float3 p=growth(placed(vert.position,m),vert.position,m,v);
    float3 n=placedNormal(float3(vert.normal.xyz),m);
    half3 dye=half3(vert.colour.xyz)*half3(m.tint.xyz)*(1.h/255.h)*(1.h/255.h);
    return {project(p,v),p,n,dye*dye,float2(vert.uv),7,m.label,m.bake,float3(0)};
}

vertex Surface building(uint i [[vertex_id]], uint j [[instance_id]],
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                        uint base [[base_vertex]],
#endif
                        constant View& v [[buffer(0)]], device const VertexRecord *vertices [[buffer(1)]],
                        device const PoseRecord *poses [[buffer(2)]], device const ushort *samples [[buffer(3)]], device const Shoot *twigs [[buffer(6)]]) {
#if !defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    constexpr uint base=0;
    constexpr float eased=0;
#endif
    Vertex vert = archiveVertex(vertices,i-base);
    Pose m = placement(vert,j,poses,twigs);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    float eased=base ? easeBox(vert,m,v) : 0.f;
#endif
    uint kind = m.tint.w;
    half3 dye = half3(vert.colour.xyz)*half3(m.tint.xyz)*(1.0h/255.0h)*(1.0h/255.0h);
    // Level masonry, timber and fittings have neither a flexible
    // section nor face-specific finish, room, road or texture metadata.
    if((m.flags&0xfb)==1 && !m.label && !vert.colour.w && kind<64 && (kind<6 || kind>8)) {
        float3 p=placed(vert.position,m);
        float3 normal=placedNormal(float3(vert.normal.xyz),m);
        uint bake=uint(m.bake) | boxFace(vert,m);
        return {project(p,v),p,normal,dye*dye,surfaceUV(vert,m),kind,0,bake,float3(eased,0,0)};
    }
    float3 p = locate(vert,m,v,samples);
    float3 x=m.x, y=m.y, z=m.z, n=float3(vert.normal.xyz)/127;
    float3 normal = placedNormal(n,m);
    // The web archive distinguishes an inferred face pair from a
    // specified bond. Face 4 is glass, whereas bond 4 is lime render.
    if (kind >= 64) {
        uint face = abs(n.y)<.1 ? (kind >> (abs(n.x)>.5 ? 0 : 3)) & 7 : 0;
        kind = face == 4 ? 6 : face == 3 ? 12 : face;
    }
    if (vert.colour.w) {
        dye = half3(vert.colour.xyz)*(1.0h/255.0h);
        kind = vert.colour.w == 2 ? 6 : dye.r>.45h ? 37 : 35;
    }
    uint bake=m.bake, label=m.label;
    float2 uv=surfaceUV(vert,m);
    half3 tint=dye*dye;
    if(kind==7) {
        bake=leafThreshold(m);
        if(bake&sprayMask) tint=sprayTint(tint,vert.position);
        if(label&0x4000) { uv=float2(float(m.bake)/85,-float(m.flags>>5)/3.); bake=0; }
        return {project(p,v),p,normal,tint,uv,kind,label,bake,float3(eased,0,0)};
    }
    if((label&0x8000) && kind!=16 && !(m.flags&24)) {
        // The texture convention belongs to the map, separately from
        // the artist's UV chart. Keep the interpolated chart unwrapped.
        uv*=float2(1+(bake&15),1+(bake>>4));
        bake=0;
    }
    if(kind==8) {
        // Preserve sub-centimetre stationing before interpolation. The
        // material supplies the tint of the road, freeing these bytes.
        tint.x=vert.uv.x;
        uv.x=dot(float3(vert.colour.xyz),float3(1,256,65536))*(1.f/1024)-1024;
    }
    if(m.flags&16) {
        bake|=label<<24;
        label=kind=0;
    } else {
        uint chamber=0;
        if(m.flags&8) {
            chamber=label>>3;
            if(!kind && abs(normal.y)<.15) kind=6;
            uint power=((bake>>3)<<6)|((label&7)<<3)|(m.flags>>5);
            bake=(bake&7)|(kind==6 ? (power<<18) : 0);
            label=0;
        } else if(m.flags&32) {
            bool side=abs(n.x)>.5, flat=abs(n.y)>.5;
            float2 size(length(side ? z : x),length(flat ? z : y));
            // Magdalen Bridge carries botanicRoads[1] above the survey
            // strip. Only the crown of the 10.2 m x .372 m roadbed in
            // botanicBridge.js inherits its granite setts. Use a single
            // station along the grade through all 145 separate blocks.
            if(!kind && n.y>.99 && abs(size.y-10.2)<.001 && abs(y.y-.372)<.001) {
                float2 bank=z.xz/10.2;
                float2 along=float2(bank.y,-bank.x);
                float2 start=float2(658.30387,299.00482);
                float2 centre=float3(m.offset).xz-start;
                float station=dot(centre,along);
                if(station>0 && station<134.74 && abs(dot(centre,bank))<.01) {
                    kind=8;
                    tint.x=half(1.+10.08/64);
                    uv=float2(dot(p.xz-start,along),dot(p.xz-start,bank));
                }
            }
            if(!kind && (m.flags&64) && size.x>=.256 && abs(y.y)>=.256 && abs(n.y)<.1) {
                // Same inference as wallVertex on uncategorised boxes.
                if(tint.r>.216h && tint.g<tint.r*.54h && tint.b<tint.g*.87h) kind=2;
                else if(tint.r>.235h && tint.g>tint.r*.54h && tint.g<tint.r*.94h && tint.b<tint.g*.88h)
                    kind=tint.r>.65h && tint.g>tint.r*.82h ? 12 : 1;
                else if(tint.r<.09h && tint.g>=tint.r && tint.b>1.09h*tint.r && size.x>=.29 && size.x<=14 &&
                        abs(y.y)>=.48 && abs(y.y)<=6 && length(side ? x : z)<=.121) kind=6;
            }
            if(kind==0 || kind==33 || kind==34 || kind==35 || kind==37 || kind==51 || kind==57) {
                float3 local=vert.position;
                uv=(side ? local.zy : flat ? local.xz : local.xy)*size;
                if(size.y>size.x) { size=size.yx; uv=uv.yx; }
                // Both extents are constant across this unlabelled face.
                // Preserve all eight exposure bits for the light pass.
                label=as_type<uint>(half2(size*.5));
                bake|=boxChart|(uint(32767*fract(dot(float3(m.offset),float3(.731,.293,.857))))<<8);
            }
        }
        if(!label && !(m.flags&10) && !vert.colour.w && kind!=6) bake|=boxFace(vert,m);
        if(kind==6 && abs(normal.y)<.9) {
            float3 centre=m.offset;
            float3 delta=p-centre;
            if(m.flags&1) centre.y-=elevation(centre.xz,v,samples);
            else delta.y-=elevation(p.xz,v,samples);
            if(vert.colour.w==2) delta-=.5*x+.7*y;
            float2 offset(dot(delta.xz,float2(normal.z,-normal.x)),delta.y);
            float2 size(length(abs(n.x)>.5 ? z : x),length(y));
            uint key=roomChoice(centre,size,uv.x<0,chamber,offset);
            bake=(bake&~128u)|(key<<7);
            // Retain the leadwork grid in uv and carry metre offsets in
            // the two unused tint channels. No extra varyings on masonry.
            tint.xy=half2(offset);
        }
    }
    return {project(p,v),p,normal,tint,uv,kind,label,bake,float3(eased,0,0)};
}

// Use the survey's own NE–SW diagonal, including under every road strip.
vertex Surface terrain(uint i [[vertex_id]], constant View& v [[buffer(0)]],
                       device const ushort *samples [[buffer(3)]],
                       constant float2 &spacing [[buffer(9)]]) {
    float step = spacing.x;
    // Keep the surveyed facets beneath the street. Stretch just the
    // outer 24 rows to carry the skyline all the way to the haze cut.
    float2 tile=float2(i%321,i/321)-160;
    float2 inner=clamp(tile,-136.f,136.f);
    float rim=spacing.y;
    float2 plan=(floor(v.eye.xz/step)+inner)*step+(tile-inner)*rim;
    // Match terrain.gridShader's five survey samples. At the transition
    // to the valley rim the two spans can have different lengths.
    float2 span=mix(float2(step),float2(rim),smoothstep(135.,137.,abs(tile)));
    float2 cell=(plan-v.field.xy)*.25f,reach=span*.25f;
    float h,dx,dz;
    // The four-metre Oxford grid and its whole-step rim share survey
    // posts. Only half steps and grid boundaries need interpolation.
    if(all(cell>=reach) && all(cell+reach<v.field.zw) && all(fract(reach)==0)) {
        uint stride=uint(v.field.z);
        uint k=uint(cell.y)*stride+uint(cell.x),a=uint(reach.x),b=uint(reach.y)*stride;
        h=float(samples[k])*(1.f/256)-32;
        dx=(float(samples[k-a])-float(samples[k+a]))*(1.f/256);
        dz=(float(samples[k-b])-float(samples[k+b]))*(1.f/256);
    } else {
        h=elevation(plan,v,samples);
        dx=elevation(plan-float2(span.x,0),v,samples)-elevation(plan+float2(span.x,0),v,samples);
        dz=elevation(plan-float2(0,span.y),v,samples)-elevation(plan+float2(0,span.y),v,samples);
    }
    float3 p=float3(plan.x,h,plan.y);
    float3 n=normalize(float3(dx/span.x,2,dz/span.y));
    return {project(p,v),p,n,half3(0.188h,0.226h,0.095h),float2(0),10,0,0,float3(0)};
}

inline float3 hashSeed(float2 p) {
    return fract(p.xyx*float3(.1031,.103,.0973));
}
inline float hashValue(float3 h) {
    h += dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
}
float hash(float2 p) {
    return hashValue(hashSeed(p));
}
float noise(float2 p) {
    float2 i = floor(p), f = fract(p);
    f = f*f*(3-2*f);
    // The two x seeds belong to a column and the y seed to a row.
    // Keep all four hashes, sharing the six distinct coordinates.
    float3 a=hashSeed(i), b=hashSeed(i+1);
    return mix(mix(hashValue(a),hashValue(float3(b.x,a.y,b.z)),f.x),
               mix(hashValue(float3(a.x,b.y,a.z)),hashValue(b),f.x),f.y);
}

// These are the original road wavelengths. Cache lattice corners, not
// interpolated noise, so wheel marks and gutters remain in world metres.
constant float2 roadRate[] = {float2(.28),float2(1.74),float2(.18),float2(.91),
                             float2(2,14),float2(7,4),float2(.42),float2(4.17)};

kernel void roadLattice(texture2d_array<float,access::write> samples [[texture(0)]],
                        constant float2 &centre [[buffer(0)]],uint3 pos [[thread_position_in_grid]]) {
    float2 first=floor(centre*roadRate[pos.z])-128.f;
    samples.write(hash(first+float2(pos.xy)),pos.xy,pos.z);
}

struct StreetNoise {
    texture2d_array<float> samples;
    float2 centre;

    __attribute__((always_inline)) float at(float2 world,uint layer) const {
        float2 rate=roadRate[layer];
        float2 p=world*rate;
        float2 cell=floor(p)-floor(centre*rate)+128.f;
        // Leave room for the opposite corner. Even outside the cache,
        // the same four hashes are mixed with the same cubic weights.
        if(any(cell<0) || any(cell>=255.f)) return noise(p);
        constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::nearest);
        float4 q=samples.gather(tap,(cell+1.f)/256.f,layer);
        float2 f=fract(p);
        f=f*f*(3-2*f);
        return mix(mix(q.w,q.z,f.x),mix(q.x,q.y,f.x),f.y);
    }
};

float sunVisibility(float3 sun,depth2d<float> depth) {
    constexpr sampler tap(coord::normalized, address::clamp_to_edge, filter::linear, compare_func::greater_equal);
    float2 uv = sun.xy*float2(0.5,-0.5)+0.5;
    // A continuous separable tent. Pair adjacent weights with bilinear
    // comparisons for four taps even between texel centres. The narrower
    // penumbra keeps the second shadow below a projecting string course.
    float size=float(depth.get_width()), pitch=1.f/size;
    float2 at=uv*size-.5f, base=floor(at), f=at-base;
    // The right lobe carries (1 + 2f) / 4 of the total weight. Work
    // with the normalised weights throughout, sharing one reciprocal
    // per axis for both centroids and keeping the full 4 x 4 support.
    float2 right=.25f+.5f*f, left=1-right;
    float2 scale=.125f/(left*right);
    float2 a=(base+scale*right)*pitch;
    float2 b=(base+2-scale*left)*pitch;
    float bias=sun.z+.000052f;
    float lo=mix(depth.sample_compare(tap,a,bias),depth.sample_compare(tap,float2(b.x,a.y),bias),right.x);
    float hi=mix(depth.sample_compare(tap,float2(a.x,b.y),bias),depth.sample_compare(tap,b,bias),right.x);
    return mix(lo,hi,right.y);
}

float shadowAt(float3 p,float3 n,constant View& v,depth2d<float> depth) {
    float3 sun=lightSpace(p+n*(53.f/depth.get_width()),v);
    float edge=max(abs(sun.x),abs(sun.y));
    if(edge>=1) return 1;
    float visibility=sunVisibility(sun,depth);
    if(edge<=.8f) return visibility;
    return mix(visibility,1.f,smoothstep(.80f,1.f,edge));
}

#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
// A cubic B-spline has the same width at a texel centre and halfway
// between texels. Broaden into the existing tent for detached shadows.
inline float4 shadowWeights(float4 x,float spread) {
    float4 outer=2-abs(x),inner=max(outer-1,0.f);
    float4 cubic=(outer*outer*outer-4*inner*inner*inner)*(1.f/6);
    return mix(cubic,.25f*outer,spread);
}

// The close projection spans 82 m across and 160 m along the sun.
// Gather four blocks around the receiver. Compare against the receiver
// plane at each texel, including on pitched roofs and oblique paving.
inline float penumbra(float3 sun,float3 n,constant View& v,depth2d<float> depth) {
    constexpr sampler point(coord::normalized,address::clamp_to_edge,filter::nearest);
    float size=float(depth.get_width()), pitch=1/size;
    float2 uv=.5f+sun.xy*float2(.5f,-.5f);
    float2 pixel=uv*size-.5f, centre=floor(pixel)+1;
    float2 slope=float2(-dot(n,v.lightRight.xyz),dot(n,v.lightUp.xyz));
    slope*=(82.f/160)*pitch/max(.11f,dot(n,v.sun.xyz));
    float4 x=float4(-1,0,1,2)-fract(pixel.x),y=float4(-1,0,1,2)-fract(pixel.y);
    float4 ref=sun.z+.000012f+slope.x*x;
    float4 nw=depth.gather(point,(centre-1)*pitch);
    float4 ne=depth.gather(point,(centre+float2(1,-1))*pitch);
    float4 sw=depth.gather(point,(centre+float2(-1,1))*pitch);
    float4 se=depth.gather(point,(centre+1)*pitch);
    float4 gaps[] = {
        float4(nw.wz,ne.wz)-(ref+slope.y*y.x),float4(nw.xy,ne.xy)-(ref+slope.y*y.y),
        float4(sw.wz,se.wz)-(ref+slope.y*y.z),float4(sw.xy,se.xy)-(ref+slope.y*y.w)
    };
    float4 weight=2-abs(x);
    float separation=0, block=0;
    for(uint i=0;i<4;i++) {
        float4 w=weight*(2-abs(y[i]));
        separation+=dot(w,max(gaps[i],0.f));
        block+=dot(w,step(0.f,gaps[i]));
    }
    if(block==0) return 1;
    if(block>=15.999f) return 0;
    // Blocker separation in metres times the solar angular radius.
    // Thin cloud scatters the residual beam into a broader source.
    float gap=160*separation/max(.25f,block);
    float radius=gap*(.00465f+.007f*v.air.z)*size/82;
    float spread=smoothstep(0.f,1.5f,radius);
    float4 wx=shadowWeights(x,spread),wy=shadowWeights(y,spread);
    float4 sum=0;
    for(uint i=0;i<4;i++) sum+=wy[i]*step(0.f,gaps[i]);
    float visibility=saturate(1-dot(wx,sum));
    if(radius<=1.3f) return visibility;
    // Reuse hardware PCF across a wider disc only on detached edges.
    // Limit the filter to the neighbourhood covered by the blocker
    // search. Its phase is fixed in light space while the eye moves.
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::linear,compare_func::greater_equal);
    constexpr float2 disc[]={{.36,.15},{-.15,.36},{-.36,-.15},{.15,-.36},
                             {.77,.33},{.33,-.77},{-.77,-.33},{-.33,.77}};
    float wide=0;
    for(uint i=0;i<8;i++) {
        float2 offset=disc[i]*min(radius,2.35f);
        wide+=depth.sample_compare(tap,uv+offset*pitch,sun.z+.00002f+dot(offset,slope));
    }
    return mix(visibility,wide*.125f,smoothstep(1.3f,2.35f,radius));
}
#endif

float sunlightAt(float3 p,float3 n,float d,constant View& v,depth2d<float> nearMap,
                 depth2d<float> farMap,float3 skyline,float h,texture3d<float> lightField) {
    // Fade before the tight map's edges, even when the eye has walked
    // six metres from the last grid centre. Keep the long cast shadow
    // continuous across the change of texel size.
    float blend=1,nearLight=1;
    if(d<40.f) {
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
        float3 a=lightSpace(p+n*(23.f/nearMap.get_width()),v);
#else
        float3 a=lightSpace(p+n*(53.f/nearMap.get_width()),v);
#endif
        float edge=max(abs(a.x),abs(a.y));
        if(edge<.99f) {
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
            nearLight=penumbra(a,n,v,nearMap);
#else
            nearLight=sunVisibility(a,nearMap);
#endif
            if(d<=27.f && edge<=.78f && (nearLight<=0 || v.sun.y>=.38f)) return nearLight;
            // The same increasing cubic governs both boundaries. Choose
            // the larger normalised distance before evaluating it once.
            float t=saturate(max((d-27.f)/13.f,(edge-.78f)/(.99f-.78f)));
            blend=t*t*(3-2*t);
        }
    }
    float bias=1.27f*v.district.w/farMap.get_width();
    float3 b=lightProjection(p+n*bias,v.district,v);
    float edge=max(max(abs(b.x),abs(b.y)),abs(2*b.z-1));
    float farLight=1;
    if(edge<1.f) {
        farLight=sunVisibility(b,farMap);
        // At a 7 degree sunset a ten metre roof can screen the sun
        // from 81 metres away, past the close map's caster radius.
        // Retain local detail and add only well-separated occluders.
        if(v.sun.y<.38f && blend<1 && nearLight>0 && farLight<1) {
            constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::nearest);
            float z=farMap.sample(tap,.5f+b.xy*float2(.5f,-.5f));
            float reach=(z-b.z)*max(160.f,4*v.district.w);
            float distant=smoothstep(24.f,39.f,reach)*(1-smoothstep(.24f,.38f,v.sun.y));
            nearLight*=mix(1.f,farLight,distant*(1-smoothstep(.8f,1.f,edge)));
        }
        if(edge<=.8f) return mix(nearLight,farLight,blend);
    }
    float distant=1-skylineMask(skyline,v.sun.xyz,h,.07f,lightField);
    if(edge>=1.f) return mix(nearLight,distant,blend);
    return mix(nearLight,mix(farLight,distant,smoothstep(.8f,1.f,edge)),blend);
}

// The static roof origin already matches the texel centre used to
// render it, including frames when the overhead pass was deferred.
float snowExposure(float3 p, float3 origin, depth2d<float> roof) {
    float2 plan = p.xz-origin.xz;
    float edge = max(abs(plan.x),abs(plan.y));
    if(edge >= 41) return 1;
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::linear,compare_func::greater_equal);
    float z = (p.y-origin.y+.045f)/160+.5f;
    float open = roof.sample_compare(tap,plan/82+.5f,z);
    if(edge<=33.f) return open;
    return mix(open,1.f,smoothstep(33.f,41.f,edge));
}

// The moving actors use this frame's sun centre and the movement
// target's own pitch, independently of the last static roof update.
float movingExposure(float3 p,float3 origin,depth2d<float> moving) {
    origin.xz=planCentre(origin,moving);
    return snowExposure(p,origin,moving);
}

// A flake may drift sideways between the edge of a blind and the
// pavement. A high lamp head therefore cannot leave a hard dry circle
// in the snow five metres below it. Keep the sill directly below dry.
float streetShelter(float3 p,float open,constant View& v,depth2d<float> roof) {
    if(open>=1) return 1;
    float2 uv=.5f+(p.xz-v.roofOrigin.xz)/82.f;
    constexpr sampler point(coord::normalized,address::clamp_to_edge,filter::nearest);
    float height=(roof.sample(point,uv)-.5f)*160.f+v.roofOrigin.y-p.y;
    // The four side comparisons average at most one. When the central
    // opening already exceeds their upper bound no drift can add snow.
    float spread=smoothstep(.25f,4.4f,height);
    if(open>=spread) return open;
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::linear,compare_func::greater_equal);
    float z=(p.y-v.roofOrigin.y+.135f)/160+.5f;
    float radius=clamp(height*.105f,.08f,.78f)/82.f;
    float2 a=float2(.27,.96)*radius,b=float2(a.y,-a.x);
    float side=roof.sample_compare(tap,uv-a,z)+roof.sample_compare(tap,uv+a,z)
              +roof.sample_compare(tap,uv-b,z)+roof.sample_compare(tap,uv+b,z);
    return max(open,.25f*side*spread);
}

#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
// Find sheltered margins beside a wall or doorstep from the static
// overhead map. A continuous roof over a market aisle has no such edge.
float streetMargin(float3 p,float3 origin,depth2d<float> roof) {
    float2 q=p.xz-origin.xz;
    float falloff=1-smoothstep(25.f,34.f,max(abs(q.x),abs(q.y)));
    if(falloff<=0) return 0;
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::linear,compare_func::greater_equal);
    float2 uv=.5f+q/82.f;
    float z=(p.y-origin.y+.23f)/160.f+.5f;
    float exposed=roof.sample_compare(tap,uv,z);
    if(exposed<=0) return 0;
    float spread=(.68f+.58f*noise(p.xz*2.27f))/82.f;
    float edge=0;
    for(int i=0;i<2;i++) {
        float2 a=(i==0 ? float2(.135f,.032f) : float2(.275f,.31f))*spread;
        float2 b=float2(-a.y,a.x);
        float visible=roof.sample_compare(tap,uv-a,z)+roof.sample_compare(tap,uv+a,z)
                     +roof.sample_compare(tap,uv-b,z)+roof.sample_compare(tap,uv+b,z);
        edge+=(i==0 ? .51f : .22f)*(4-visible);
    }
    return falloff*exposed*saturate(edge);
}
#endif

// A horse compresses the middle of the lane, with the wheels wearing
// two narrower grooves. Follow the surveyed offset, so both wheelways
// bend with the road and retain the same gauge through a widening.
float wheelWear(float2 p,float width,float across,float blur,float drift,float grain,bool tram,StreetNoise lattice) {
    float wide=smoothstep(4.1f,6.3f,width);
    float split=clamp(.236f*width,1.54f,3.5f)*wide;
    float run=across-split;
    // Turn and grain displace the wheel by at most .270 m. The
    // outer rut ends at .708+.410 m, and the old track reaches
    // .196+.140+.680+.112+.083 m plus its filter. Keep the tram
    // groove independent of the wheel tracks over a widening.
    if(abs(run)>max(1.39f,1.22f+blur) && (!tram || abs(across-.61f)>.20f+blur)) return 0;
    float turn=lattice.at(p,2)-.5f;
    float track=abs(run+.45f*turn+.058f*drift+.016f*grain);
    float gauge=mix(.07f,.708f,smoothstep(1.45f,2.6f,width));
    float rut=abs(track-gauge);
    float edge=.045f+blur+.038f*grain;
    float tyre=1-smoothstep(.033f-edge,.055f+edge,rut);
    float old=abs(abs(run-.28f*turn+.196f)-.68f);
    float passing=1-smoothstep(.04f-edge,.112f+edge,old);
    float rail=tram ? 1-smoothstep(.055f-edge,.11f+edge,abs(across-.61f)) : 0;
    float path=1-smoothstep(.21f,.98f,track);
    float churn=.29f*path+.28f*(1-smoothstep(.10f,.41f,rut));
    float cut=max(.63f*tyre+.38f*passing,.86f*rail);
    float lip=smoothstep(.056f,.104f,rut)*(1-smoothstep(.104f,.178f,rut));
    float worn=(churn+cut-.24f*lip)*(.78f+.55f*drift+.43f*grain);
    return saturate(worn)*(1-smoothstep(.19f,.46f,blur));
}

// Footfall on the flags. Toe and heel compress the crust separately.
// Read the run from the stone's bed rather than the world axes.
float bootMarks(float2 p,float2 uv,float width,float grain) {
    float2 along=dfdx(p)*dfdy(uv.y)-dfdy(p)*dfdx(uv.y);
    float span=dot(along,along);
    if(span<1.e-20f)return 0;
    along*=rsqrt(span);
    float2 side=float2(-along.y,along.x);
    float print=0;
    for(uint i=0;i<2;i++) {
        float2 at=p*1.78f+float(i)*.5f;
        float2 cell=floor(at)+10.57f*float(i);
        float2 seed=float2(hash(cell),hash(cell+5.23f));
        float2 q=(fract(at)-.5f)*.562f-(seed-.5f)*.252f;
        float2 foot=float2(dot(q,along),dot(q,side));
        foot.y+=foot.x*(seed.y-.5f)*.72f+grain*.023f;
        foot.x*=seed.x>.5f ? 1 : -1;
        float toe=length((foot-float2(.045,0))*float2(.638,1))-.052f;
        float heel=length((foot+float2(.087,0))*float2(.927,1.07))-.042f;
        float soft=.012f+width*.41f;
        print=max(print,(1-smoothstep(-soft,soft,min(toe,heel)))*seed.y);
    }
    return print*(1-smoothstep(.018f,.105f,width));
}

// The same north-up field identifiers, crop colours and town mask as
// landscape/v2/fieldSurface. Interpolate the colours, never their IDs.
uint fieldCode(device const uint *survey, uint2 p) {
    device const ushort *grid = reinterpret_cast<device const ushort *>(survey + 16);
    uint tile = grid[(p.y >> 5) * survey[8] + (p.x >> 5)];
    return grid[2 * survey[10] + tile * 1024 + (p.y & 31) * 32 + (p.x & 31)];
}

float4 swatch(device const uint *table, uint stride, uint2 p, float2 f) {
    uint i = p.x + p.y * stride;
    return mix(mix(unpack_unorm4x8_to_float(table[i]),unpack_unorm4x8_to_float(table[i+1]),f.x),
               mix(unpack_unorm4x8_to_float(table[i+stride]),unpack_unorm4x8_to_float(table[i+stride+1]),f.x),f.y);
}

inline float2 surveyMetres(float2 world,device const uint *survey) {
    device const float *frame = reinterpret_cast<device const float *>(survey);
    return float2(frame[0],frame[1]) + float2x2(frame[2],-frame[3],frame[3],frame[2]) * world;
}

float3 surveyedGround(float2 world, float distance, float pixel, device const uint *survey,
                       texture2d_array<half> pages, device const uint *overview) {
    device const float *frame = reinterpret_cast<device const float *>(survey);
    float2 at = surveyMetres(world,survey);
    float2 cell = at / 128;
    float4 layer = 0;
    float2 tile = floor(cell);
    float side = float(pages.get_width());
    float2 pageUV = (fract(cell)*(side-8)+4)/side;
    constexpr sampler tap(coord::normalized, address::clamp_to_edge, filter::linear);
    float coarse = max(smoothstep(384.,510.,distance),smoothstep(3.,8.,pixel));
    if (coarse < 1) {
        float span = round(sqrt(float(pages.get_array_size())));
        uint2 slot = uint2(tile - span * floor(tile / span));
        layer = float4(pages.sample(tap,pageUV,slot.x+uint(span)*slot.y,level(0)));
    }
    if (coarse > 0) {
        int2 k = int2(tile) + int2(210,114);
        if (all(k>=0) && all(k<int2(296,276))) {
            uint id = reinterpret_cast<device const ushort *>(overview)[k.x+k.y*296];
            if (id) {
                // The file's four-column strips abut vertically. The
                // one-texel border keeps all bilinear taps in this page.
                float2 p = (pageUV + float2(id&3u,id>>2u))*(side*.25f)-.5f;
                layer = mix(layer,swatch(overview+296*276/2,uint(side),uint2(p),fract(p)),coarse);
            }
        }
    }
    if (layer.a>0) layer.rgb = pow(saturate(layer.rgb / max(0.01,layer.a)), 2.2);
    if (layer.a >= 1) return layer.rgb;
    // Neither the regional fields nor the town survey contribute inside
    // the central street atlas. Preserve partial coverage at a path edge.
    float radius = length(world);
    float3 lawn = float3(.19,.205,.078);
    if (radius<=280.) return mix(lawn,layer.rgb,layer.a);
    float2 uv = (at - float2(frame[4],frame[5])) / frame[6] - 0.5;
    float2 limit = float2(survey[8],survey[9])*32-2;
    uint2 cell0 = uint2(clamp(floor(uv),float2(0),limit));
    float2 t = fract(uv);
    uint4 code(fieldCode(survey,cell0),fieldCode(survey,cell0+uint2(1,0)),
               fieldCode(survey,cell0+uint2(0,1)),fieldCode(survey,cell0+1));
    device const uint *palette = survey+16+survey[11];
    uint pick=code[uint(t.x>.5)+2*uint(t.y>.5)];
    float4 tint=unpack_unorm4x8_to_float(palette[code.x&255]);
    float confidence=1;
    if(any(code!=pick)) {
        tint=mix(mix(tint,unpack_unorm4x8_to_float(palette[code.y&255]),t.x),
                 mix(unpack_unorm4x8_to_float(palette[code.z&255]),unpack_unorm4x8_to_float(palette[code.w&255]),t.x),t.y);
        float4 match=select(float4(0),float4(1),code==pick);
        confidence=mix(mix(match.x,match.y,t.x),mix(match.z,match.w,t.x),t.y);
    }
    // The day-180 swatch records the crop stage in alpha. A grazing close
    // has no drills. A cut field has swaths and a turning strip at its edge.
    float turn=1-smoothstep(.47,.93,confidence);
    float marks=0;
    if(tint.a>0 && pixel<5.2) {
        float angle=float(pick>>8)*.01231997119;
        float2 axis=float2(cos(angle),sin(angle));
        float across=dot(at,axis),along=dot(at,float2(-axis.y,axis.x));
        float landing=across+.21*sin(.043*along)+.09*sin(.113*along);
        float pattern=.102*tint.a*sin(.491*landing)*(1-smoothstep(1.35,5.2,pixel));
        if(pixel<1.82) {
            float swath=1-smoothstep(.023,.092,abs(tint.a-150./255.));
            float drill=smoothstep(.18,.43,tint.a)*(1-swath);
            pattern+=(.15*swath+.17*drill)*cos(1.57*landing)*(1-smoothstep(.49,1.82,pixel));
            if(pixel<.118 && drill>0)
                pattern+=drill*(.094+.136*smoothstep(.77,.98,tint.a))*cos(across*25.1327412)*(1-smoothstep(.037,.118,pixel));
            if(turn>0) pattern=mix(pattern,.089*tint.a*cos(1.83*along)*(1-smoothstep(.48,1.61,pixel)),turn);
        } else pattern*=1-turn;
        marks=pattern*smoothstep(.35,.78,confidence);
    }
    float3 rural=pow(tint.rgb,2.2)*(1+marks-.075*turn);
    float3 land=mix(lawn,rural,smoothstep(.0,.08,tint.g)*smoothstep(280.,880.,radius));
    float2 mask = (at+float2(7750,7500))/16000;
    if (all(mask >= 0) && all(mask < 1)) {
        uint side = survey[13];
        float2 p = clamp(mask*side-0.5, float2(0),float2(side-1));
        uint2 xy = min(uint2(p),uint2(side-2));
        float4 town = swatch(survey+16+survey[12],side,xy,p-float2(xy));
        land = mix(land,float3(.074,.106,.044),smoothstep(.035,.49,town.g)*smoothstep(600.,1050.,radius));
        float3 yard = mix(float3(.31,.26,.19),float3(.082,.064,.052),smoothstep(.045,.38,town.b));
        float2 edge = abs(at-float2(300,400));
        land = mix(land,yard,town.r*(1-smoothstep(2210.,2490.,max(edge.x,edge.y)))*smoothstep(280.,880.,radius));
    }
    return mix(land,layer.rgb,layer.a);
}

struct Fabric { uchar4 tint; half2 uv; };
struct Keyframe { packed_short3 position; short pad; char4 normal; };
struct Placement { float4 position, rotation, phase, harness; };
constant uint coachmanView = 64;

float3 turn(float3 p,float4 q) {
    return p+2*cross(q.xyz,cross(q.xyz,p)+q.w*p);
}
float3 actorPoint(float3 local,constant Placement& model) {
    // Apply the collar load above the planted shoes of the gait clips.
    // Include the far end of each rein in the same neck and kingbolt
    // movement, leaving the coachman's hands and the trace eyes fixed.
    float4 h=model.harness;
    if(any(h!=float4(0))) {
        bool cab=h.x>0;
        float along=cab?local.z:local.x;
        float x=along-abs(h.x);
        float shoulder=smoothstep(-.46f,.43f,x);
        float weight=smoothstep(.20f,1.19f,local.y)*smoothstep(-1.48f,-.82f,x);
        float neck=smoothstep(.38f,.98f,x)*smoothstep(.96f,1.61f,local.y)*h.z;
        along+=weight*h.y*mix(.036f,.060f,shoulder)-neck*(local.y-1.58f);
        local.y+=neck*(x-.52f)-weight*.026f*max(0.f,h.y*(2*shoulder-1));
        if(h.w!=0) {
            float pivot=cab?1.38f:1.26f;
            float angle=h.w*smoothstep(cab?1.67f:2.39f,abs(h.x),along);
            float d=along-pivot, side=cab?local.x:-local.z;
            float c=cos(angle),s=sin(angle);
            along=pivot+d*c-side*s;
            if(cab) local.x=side*c+d*s;
            else local.z=-side*c-d*s;
        }
        if(cab) local.z=along;
        else local.x=along;
    }
    return model.position.xyz+turn(local*model.position.w,model.rotation);
}
vertex Surface streetActor(uint i [[vertex_id]], constant View& v [[buffer(0)]],
                           device const Keyframe *a [[buffer(1)]], device const Keyframe *b [[buffer(2)]],
                           device const Fabric *colours [[buffer(4)]], constant Placement& model [[buffer(5)]]) {
    // The rigid carriage and its fittings have one key. Only the
    // running gear and an opening door need a second pose stream.
    float3 local=float3(a[i].position),n=float3(a[i].normal.xyz);
    if(model.phase.x!=0) {
        local=mix(local,float3(b[i].position),model.phase.x);
        n=mix(n,float3(b[i].normal.xyz),model.phase.x);
    }
    local*=1.f/2048;
    float3 p=actorPoint(local,model);
    half3 dye=half3(colours[i].tint.xyz)/255.0h;
    uint finish=uint(colours[i].tint.w)<<8;
    uint mask=(uint(model.phase.y)<<16)|finish|uint(a[i].normal.w);
    // Material coordinates are metres, including the 1:8 packed airship.
    uint kind=model.phase.z>0 ? coachmanView : 11u;
    return {project(p,v),p,turn(n,model.rotation),dye*dye,float2(colours[i].uv),kind,uint(a[i].pad),mask,local*model.position.w};
}
vertex float4 actorSun(uint i [[vertex_id]], constant View& v [[buffer(0)]],
                        device const Keyframe *a [[buffer(1)]],device const Keyframe *b [[buffer(2)]],
                        constant Placement& model [[buffer(5)]]) {
    float3 local=float3(a[i].position);
    if(model.phase.x!=0) local=mix(local,float3(b[i].position),model.phase.x);
    float3 p=actorPoint(local*(1.f/2048),model);
    return v.lantern.w!=0 && v.weather.z<4 ? lanternProjection(p,v.lantern.xyz) : float4(lightSpace(p,v),1);
}

// Translucent decals and fake contact marks share the actor glass draw.
vertex float4 actorRoof(uint i [[vertex_id]],constant View& v [[buffer(0)]],
                        device const Keyframe *a [[buffer(1)]],device const Keyframe *b [[buffer(2)]],
                        constant Placement& model [[buffer(5)]]) {
    if((uint(a[i].normal.w)&127u)>=64u) return float4(2,2,2,1);
    float3 local=float3(a[i].position);
    if(model.phase.x!=0) local=mix(local,float3(b[i].position),model.phase.x);
    return float4(lightSpace(actorPoint(local*(1.f/2048),model),v),1);
}

fragment void weatherPane(Surface s [[stage_in]]) {
    if(s.kind==16 || (s.kind==11 && (s.bake&127u)>=64u)) discard_fragment();
}

#include "Wardrobe.h"
#include "Sky.h"
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
#include "Bounce.h"
#endif

struct StreetView {
    texturecube<half> street;
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    texturecube<half> previous;
    texture2d_array<half> walkers;
#endif
};

struct SceneLight {
    half4 scene [[color(0)]];
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    half4 direct [[color(1)]];
    half4 coverage [[color(2)]];
#endif
};

inline SceneLight sceneLight(half4 scene,float3 source) {
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    return {scene,half4(half3(max(0.f,source)),scene.a),half4(1,0,0,scene.a)};
#else
    return {scene};
#endif
}

#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
// Undo the camera reflection and project into its cropped, off-axis frame.
inline float2 mirrorUV(float3 point,MirrorPlane pane,constant View& v) {
    float3 direction=reflect(point,pane.equation.xyz);
    float z=dot(direction,v.forward.xyz);
    float2 ndc=float2(dot(direction,v.right.xyz)/v.right.w,dot(direction,v.up.xyz)/v.up.w)/max(.001f,z);
    return .5f+float2(.5f,-.5f)*(ndc-pane.frame.xy)/pane.frame.zw;
}

// Both RGB and distance are premultiplied by coverage. Recover the
// footprint before comparing depth or a roof edge moves towards the eye.
inline float mirrorCoverage(texture2d_array<half> views,float2 uv,uint layer) {
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::linear);
    float4 depths=float4(views.gather(tap,uv,layer,int2(0),component::w));
    float2 f=fract(uv*float2(views.get_width(),views.get_height())-.5f);
    float4 mask=select(float4(0),float4(1),depths>0);
    return mix(mix(mask.w,mask.z,f.x),mix(mask.x,mask.y,f.x),f.y);
}

// Compare distance along the outgoing leg only, so that people behind
// a reflected shopfront remain hidden even when the eye is well back.
inline float4 movingImage(float3 p,float3 ray,float3 paneNormal,constant View& v,
                          texture2d_array<half> walkers,float4 hit,float3 limits,float roughness) {
    int layer=-1;
    float best=.09f;
    for(int i=0;i<4;i++) {
        float4 plane=v.panes[i].equation;
        float error=abs(dot(plane,float4(p,1)));
        if(dot(paneNormal,plane.xyz)>.999f && error<best) { layer=i; best=error; }
    }
    if(layer<0) return hit;
    MirrorPlane pane=v.panes[layer];
    float4 plane=pane.equation;
    float3 virtualEye=v.eye.xyz-2*dot(plane,float4(v.eye.xyz,1))*plane.xyz;
    float3 start=p-virtualEye;
    float leg=length(start);
    float aligned=1-smoothstep(.048f,.09f,best);
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::linear);
    float blend=layer==0 ? v.mirrorWeights.x : layer==int(v.mirrorWeights.z) ? v.mirrorWeights.y : 0.f;
    float wallWeight=0,wallLimit=60;
    if(blend>0) {
        // The wave in the sheet subtends a fixed angle. Do not feed the
        // depth of a passing foreground object back into its own UV.
        uint slice=layer==0 ? 4 : 5;
        float2 at=mirrorUV(start+ray*12.f,pane,v);
        float edge=min(min(at.x,at.y),min(1-at.x,1-at.y));
        if(edge>0) {
            float4 wall=float4(walkers.sample(tap,at,slice,level(0)));
            if(wall.a>0) {
                float coverage=mirrorCoverage(walkers,at,slice);
                wall/=max(.001f,coverage);
                wallLimit=wall.a-leg;
                // Scatter bright details over the angular width of the deposit.
                float2 spread=.029f*roughness*roughness/(float2(v.right.w,v.up.w)*pane.frame.zw);
                float2 crossTap=float2(spread.x,-spread.y);
                float4 blur=float4(walkers.sample(tap,at+spread,slice,level(0)))+
                            float4(walkers.sample(tap,at-spread,slice,level(0)))+
                            float4(walkers.sample(tap,at+crossTap,slice,level(0)))+
                            float4(walkers.sample(tap,at-crossTap,slice,level(0)));
                float scatter=.68f*smoothstep(.09f,.23f,roughness);
                wall.rgb=mix(wall.rgb,blur.rgb*.25f,scatter);
                wallWeight=coverage*aligned*smoothstep(0.f,1.f,blend)*smoothstep(0.f,.04f,edge)
                          *smoothstep(.01f,.08f,wallLimit);
                hit=mix(hit,float4(wall.rgb,1),wallWeight);
            }
        }
    }
    float2 uv=mirrorUV(start+ray*max(3.f,leg),pane,v);
    if(any(uv<0) || any(uv>1)) return hit;
    float4 person=float4(walkers.sample(tap,uv,uint(layer),level(0)));
    if(person.a<=0) return hit;
    float coverage=mirrorCoverage(walkers,uv,uint(layer));
    if(coverage<.01f) return hit;
    person/=coverage;
    float t=person.a-leg;
    float3 stop=float3(limits.xy,wallLimit);
    float3 tests=1-smoothstep(stop-.15f,stop+.06f,float3(t));
    float visible=smoothstep(-.02f,.06f,t)*mix(mix(tests.x,tests.y,limits.z),tests.z,wallWeight);
    visible*=aligned;
    visible*=1-smoothstep(22.f,28.f,length(p+t*ray-v.eye.xyz));
    return mix(hit,float4(person.rgb,1),coverage*visible);
}
#endif

#include "Fabrics.h"
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
#include "Weathering.h"
#endif
#include "Glass.h"
#include "Masonry.h"
#include "Roads.h"
#include "Finishes.h"
#include "Reflectance.h"
#include "Eye.h"
#include "Flight.h"
#include "Weather.h"
#include "Water.h"
#include "Exhaust.h"

// Let Metal reject occluded stone, roads and terrain before shading.
// Only textured cut-outs and actor fabric need to discard fragments.
constant bool masked [[function_constant(0)]];
constant bool actorPass [[function_constant(1)]];
constant uint materialKind [[function_constant(2)]];
constant bool dryDay [[function_constant(3)]];
fragment SceneLight surface(Surface s [[stage_in]], constant View& v [[buffer(0)]],
                       depth2d<float> depth [[texture(0)]], texture2d<half> signs [[texture(1)]],
                       texture2d_array<half> materials [[texture(2)]], texture2d_array<half> plants [[texture(5)]], device const uint *survey [[buffer(6)]],
                       texture2d_array<half> pages [[texture(6)]], device const float4 *lamps [[buffer(7)]],
                       texturecube<half> sharp [[texture(3)]], device const ushort *heights [[buffer(3)]],
                       device const uint *streetPages [[buffer(8)]], texture3d<float> lightField [[texture(8)]],
                       device const uint *overview [[buffer(9)]],
                       depth2d<float> overhead [[texture(10)]],depth2d<float> district [[texture(11)]],
                       depth2d<float> lamplight [[texture(14)]],
                       texture2d_array<half> roadRims [[texture(15)]],
                       texture2d_array<half> roadHeights [[texture(16)]],
                       texture2d_array<float> roadSamples [[texture(17)]],
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                       texture2d<half> response [[texture(18)]], texturecube<half> environment [[texture(19)]],
                       texturecube<half> previous [[texture(20)]], texture2d_array<half> walkers [[texture(21)]],
                       texturecube<half> previousEnvironment [[texture(22)]],
                       depth2d_array<float> skylineDepth [[texture(23)]], constant SkyAperture& skyOrigin [[buffer(17)]],
                       texture2d_array<half> moments [[texture(24)]], texture3d<half> returns [[texture(25)]],
#endif
                       constant float2 &roadCentre [[buffer(16)]],
                       texture2d_array<half> fabrics [[texture(12)]], device const FabricRect *atlas [[buffer(12)]],
                       device const float *trainLights [[buffer(13)]],
                       constant float4 &rotation [[buffer(15)]]) {
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    StreetView street{sharp,previous,walkers};
#else
    StreetView street{sharp};
#endif
    // Specialise out the world material branches and their samplers on
    // travellers, and the tailoring and saloon branches on the city.
    // The rigid pass has neither labels nor joint metadata. One flat
    // word carries its surface and exposure, so the linker can discard
    // the other two flat attributes and the actor's local coordinates.
    bool rigid=materialKind==255;
    bool shoot=materialKind==254;
    bool wood=materialKind==253;
    bool spray=materialKind==252;
    if(rigid) {
        s.kind=(s.bake>>8)&255;
        s.bake&=boxChart|facingBand|255u;
        s.label=0;
    } else if(wood) {
        s.kind=7;
        s.bake=0;
    } else if(materialKind==8) {
        // roadVertex emits survey strips without labels or bake codes.
        s.kind=8;
        s.bake=s.label=0;
    } else if(actorPass) {
        // The driver, reins and whip share a clip. Hide the head around
        // the eye, retaining the hands on the box and the full shadow.
        if(s.kind==coachmanView) {
            float3 offset=s.world-v.eye.xyz;
            if(offset.y>-.22f && dot(offset.xz,offset.xz)<.25f) discard_fragment();
        }
        s.kind=11;
    } else if(materialKind) s.kind=materialKind;
    bool box=!actorPass && (s.bake&boxChart) &&
             (s.kind<=4 || (s.kind>=12 && s.kind<=14) || (s.kind>=32 && s.kind<=32+lastFinish));
    float2 extent=float2(as_type<half2>(s.label));
    bool metric=box && s.label!=0;
    if(box) s.label=0;
    // Several layers of a crown can cover the same pixel. Test the cut
    // edge before looking up the survey or constructing the surface frame.
    // The triplanar bark sheets have no cut edge.
    bool paintedLight=!rigid && (s.kind==25 || s.kind==26);
    bool labelled=masked && s.label && !paintedLight;
    bool bark=(wood || labelled) && s.kind==7 && (s.label&0x4000);
    float3 rgb=float3(s.tint);
    if(wood) {
        if(s.label && !bark) rgb*=float3(plantSample(plants,s.label,s.uv,0,false).rgb);
    } else if(actorPass && s.label) {
        half4 pigment=fabricSample(s,fabrics,atlas);
        if(masked && pigment.a<.34h) discard_fragment();
        rgb*=float3(pigment.rgb);
    } else if(shoot || spray || (labelled && !bark)) {
        if(shoot || spray || s.kind==7) {
            uint threshold=shoot ? s.bake&255 : spray ? s.bake|sprayMask : s.bake;
            half4 leaf=plantSample(plants,s.label,s.uv,threshold);
            bool blade=shoot || (!spray && (s.label&0x8000));
            if(blade || (threshold&sprayMask)) {
                // Keep the radial normal for sky exposure. Resolve both
                // sides of the leaf before looking up the sun just once.
                float3 delta=v.eye.xyz-s.world;
                float d=max(.01f,length(delta));
                float3 eye=delta/d,axis=normalize(s.normal);
                float snow=!dryDay && v.weather.z==6 ? v.climate.y : 0;
                float wet=!dryDay && (v.weather.z==4 || v.weather.z==5) ? v.climate.y : 0;
                float h=s.world.y-elevation(s.world.xz,v,heights);
                float3 beam,skyline;
                float3 sky=daylight(axis,v.skyLight,beam);
                beam*=cloudTransmission(s.world,v);
                float vault=1;
                float3 ambient=streetIrradiance(float3(s.world.x,h,s.world.z),axis,axis,sky,beam,snow,
                                                 skyline,vault,v.sun.xyz,streetPages,lightField,true,v.skyLight);
                float open=snowExposure(s.world+.073f*axis,v.roofOrigin.xyz,overhead);
                ambient*=1-(1-open)*(.24f+.38f*saturate(axis.y))*vault;
                LeafLight leafTerms=leafLight(s.tint,leaf,blade,axis,eye,d,ambient,wet*open,snow*open,v);
                float3 colour=float3(leafTerms.indirect);
                if(beam.r>0 && any(leafTerms.direct>0.h)) {
                    float3 toward=dot(axis,v.sun.xyz)>0 ? axis : -axis;
                    float lit=sunlightAt(s.world,toward,d,v,depth,district,skyline,h,lightField);
                    colour+=beam*float3(leafTerms.direct)*lit;
                }
                float3 source=colour-float3(leafTerms.indirect);
                if(!dryDay && v.lightRight.w>0) {
                    float3 face=blade && dot(axis,eye)<0 ? -axis : axis;
                    colour+=eveningLight(s.world,face,eye,float3(leafTerms.pigment),0,0,v.lightRight.w,
                                         lampGain(v),lamps,v.roofOrigin.xyz,overhead,v.lantern.w,lamplight,source);
                }
                return sceneLight(half4(half3(aerialLight(colour,-eye,d,s.world.y,v)),
                                  ambientShare(float3(leafTerms.indirect),colour)),source*airTransmission(d,s.world.y,v));
            }
            rgb*=float3(leaf.rgb);
        } else rgb=lettering(s,v,signs);
    }
    float3 ray=s.world-v.eye.xyz;
    float d = max(0.01,length(ray));
    float3 n = normalize(s.normal);
    // The far side of a valley still faces the sky at a grazing angle.
    if(s.kind!=10 && dot(n,ray)>0) n = -n;
    float h = s.world.y-elevation(s.world.xz,v,heights);
    uint tag=finishIndex(s.kind);
    if(metric && (tag==1 || tag==2)) tag+=16;
    if(metric && tag==25) tag=28;
    bool thatch=tag==4 && rgb.r>.21 && rgb.b<.64*rgb.g;
    bool roof=thatch || (n.y>.33 && (tag==4 || tag==6 || tag==7 ||
              (s.kind==0 && h>2.8 && n.y<.985 && float(s.tint.r)<.36 && float(s.tint.g)<.245 && float(s.tint.b)<.23)));
    bool cutRoof=n.y>.33 && (tag==11 || tag==15 || tag==22);
    float3 along=abs(n.y)>.985 ? float3(1,0,0) : normalize(float3(n.z,0,-n.x));
    float2 plane = float2(dot(s.world,along),s.world.y);
    if((roof || cutRoof) && abs(n.y)<.985) plane.y /= length(n.xz);
    else if(abs(n.y)>.74) plane=s.world.xz;
    if(tag==29) plane=s.uv;
    else if((tag>=17 && tag<=19) || tag==28)
        plane=s.uv+(metric ? float2(1.49,.69)*(float((s.bake>>8)&32767)/32768.) : float2(0));
    float2 dx=dfdx(plane),dy=dfdy(plane);
    float3 px=dfdx(s.world),py=dfdy(s.world);
    float2 ux=dfdx(s.uv),uy=dfdy(s.uv);
    float2 footprint=abs(dx)+abs(dy);
    float width = max(0.0001,max(footprint.x,footprint.y));
    // Let the linker drop the lamp walks, wet reflections and snowfall
    // from dry daylight without changing material response or geometry.
    float night = dryDay ? 0 : v.lightRight.w;
    float wet = !dryDay && (v.weather.z==4 || v.weather.z==5) ? v.climate.y : 0;
    float snow = !dryDay && v.weather.z==6 ? v.climate.y : 0;
    bool carriage=!rigid && (s.kind==8 || s.kind==18 || s.kind==19);
    bool rail=metric && h<.08 && h>-.025 && n.y>.85 && min(extent.x,extent.y)<.115 && max(extent.x,extent.y)>.35;
    Road road={0,0,0,s.kind==5 ? .59f : .32f,rail ? 1.f : 0.f};
    float roughness=substrate[tag].x;
    float subpixelVariance=0;
    bool glass = paintedLight || (!rigid && s.kind==6 && abs(n.y)<0.9);
    if(glass && !paintedLight && !labelled) rgb=s.tint.z*float3(.5,.81,1.);
    float3 axis = n;
    // The weather grain is separate from each material's own wash.
    // Keep its gradients outside the per-pixel slope and height tests.
    bool lowPaving=s.kind==5 || rail || (s.kind==0 && h<.42);
    bool weatherGrain=(snow>0 && axis.y>.31 && !glass && s.kind!=9) || (wet>0 && lowPaving);
    StreetNoise lattice{roadSamples,roadCentre};
    constexpr sampler scan(coord::normalized,address::repeat,filter::linear,mip_filter::linear,max_anisotropy(4));
    float2 grainUV=plane*.43;
    gradient2d grainStep(dfdx(grainUV),dfdy(grainUV));
    float grain=0;
    if(!actorPass && (carriage || (!rigid && s.kind==20) || weatherGrain))
        grain=float(materials.sample(scan,grainUV,0,grainStep).r)-.5;
    if(bark) {
        float3 w=n*n;
        w*=w;
        uint k=(s.label&0x3fff)-1;
        float3 x=float3(plants.sample(plantFilter,s.world.zy*s.uv,k).rgb);
        float3 y=float3(plants.sample(plantFilter,s.world.xz*s.uv,k).rgb);
        float3 z=float3(plants.sample(plantFilter,s.world.xy*s.uv,k).rgb);
        rgb*=(x*w.x+y*w.y+z*w.z)/(w.x+w.y+w.z);
    } else if (!labelled && !rigid && s.kind == 9) {
        // The sediment and its shadow remain in the static colour pass.
        // Resolve the moving surface against the complete street below.
        rgb=float3(.028,.076,.055);
    } else if (!labelled && !rigid && s.kind == 10) {
        rgb = surveyedGround(s.world.xz,d,width,survey,pages,overview);
    } else if (!rigid && !labelled && s.kind==20) {
        quarryFloor(s,footprint,grain,materials,rgb,n,roughness);
    } else if (!labelled && carriage) {
        road=carriageway(s.world.xz,s.uv,s.kind,float(s.tint.x),px.xz,py.xz,ux,uy,
                         ray/d,d,v.skyLight.beam.r>0 ? v.sun.xyz : float3(0),grain,materials,
                         roadRims,roadHeights,lattice,rgb,n,roughness
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                         ,moments,subpixelVariance
#endif
                         );
    }
    float3 sun=v.skyLight.beam.r>0 ? v.sun.xyz : float3(0);
    float wheel=road.wheel;
    bool wall = ((s.kind>=1 && s.kind<=4) || (s.kind>=12 && s.kind<=14)) && abs(n.y)<.23 && h>-.1;
    half3 roll=0;
    // Project the curved turn of the bevel as cut stone. Using a wall
    // chart on the changing tangent would slide whole courses across it.
    if(box && s.local.x>0 && dot(s.normal,s.normal)<.99998f) wall=false;
    if(box && d<59) roll=half3(arris(s.uv,extent,ux,uy,px,py,axis,d,s.kind,tag,wall && (s.bake&facingBand))*(1.f-s.local.x));
    if (!rigid && s.kind==17) {
        riparian(rgb,n,roughness,s.world,abs(px)+abs(py),s.uv,materials,survey,pages,overview,d);
    } else if(!rigid && (s.kind==21 || s.kind==22)) {
        if(d<106) {
            float2 widthM=abs(px.xz)+abs(py.xz);
            earthenBed(rgb,n,roughness,s.world.xz,widthM,s.kind==21,1-smoothstep(54.,106.,d),materials);
        }
    } else if (!rigid && s.kind==10) {
        groundFinish(rgb,n,roughness,s.world.xz,surveyMetres(s.world.xz,survey),
                     px.xz,py.xz,-ray/d,d,materials,roadHeights);
    } else if (wall) {
        masonryFinish(rgb,n,along,plane,float2x2(dx,dy),s.kind,d,h,materials,s.bake,ray/d,roughness,sun,road.shade
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                      ,moments,subpixelVariance
#endif
                      );
    } else if (s.label==0 && !glass && s.kind!=11 && s.kind!=7 && !carriage && s.kind!=20 && s.kind!=9 &&
               d<(roof || cutRoof || (tag>=9 && tag<=14) ? 535 : 82)) {
        float reach=1-smoothstep(25.,82.,d);
        if(roof) {
            roofFinish(rgb,n,roughness,along,plane,float2x2(dx,dy),tag,d,-ray/d,materials,
                       sun,road.shade,s.world,abs(px)+abs(py));
        } else if((s.kind==5 || tag==8 || tag==16 || (s.kind==0 && h<.42 && !rail)) && n.y>.92) {
            road.depression=pavingFinish(rgb,n,roughness,plane,float2x2(dx,dy),s.uv,reach,-ray/d,
                                         materials,s.kind==5 || tag==8,float2x2(ux,uy));
        } else if(scannedFitting(tag)) {
            fittingFinish(rgb,n,roughness,s.world,px,py,-ray/d,tag,materials
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                          ,moments,subpixelVariance
#endif
                          );
        } else if(tag==27) {
            leafFinish(rgb,n,roughness,s.world,abs(px)+abs(py),materials);
        } else if(tag==29) {
            endGrainFinish(rgb,plane,dx,dy,reach,materials);
        } else if((tag>=17 && tag<=19) || tag==28) {
            float edge=length(float3(roll));
            float wear=edge*(.38+.36*(1-smoothstep(.1,.94,h))+.37*float((s.bake>>6)&1));
            timberFinish(rgb,n,roughness,plane,dx,dy,px,py,tag,reach,-ray/d,wear,materials);
        } else if(tag>0 || s.kind<=4 || (s.kind>=12 && s.kind<=14)) {
            // Keep the same mineral on the return without projecting
            // another field of courses through a lintel or soffit.
            if(tag==0 && s.kind>0)
                tag=s.kind==2 ? 11 : s.kind==3 ? 10 : s.kind==4 || s.kind==12 ? 12 :
                    s.kind==13 ? 13 : s.kind==14 ? 14 : 9;
            if(reach>0) cutFinish(rgb,n,roughness,s.world,abs(px)+abs(py),h,tag,s.bake,reach,-ray/d,materials);
            if(reach<1 && (cutRoof || (s.kind>=41 && s.kind<=46))) {
                // Individually modelled slates, tiles and wall stones
                // already have their own arrises. Continue the wash only.
                float2 rate=cutRoof ? float2(.196,.112) : float2(.213);
                float2 wash=wallScan(materials,plane*rate,footprint*rate,0).rg;
                float broad=(1-reach)*(1-smoothstep(235.f,535.f,d));
                rgb*=1+broad*(.84*(wash.r+.012)+.39*wash.g);
                roughness=mix(substrate[tag].x-.09*wash.g,roughness,reach);
            }
        } else {
            uint layer=s.kind==5 ? 13 : 5;
            if(!weatherGrain) grain=float(materials.sample(scan,grainUV,0,grainStep).r)-.5;
            float rate=1/metres[layer];
            float4 cut=wallScan(materials,plane*rate,footprint*rate,layer)*reach;
            float3 pigment=wallPigment(materials,plane*rate,footprint*rate,layer).rgb;
            float3 tangent=abs(n.y)>.74 ? float3(1,0,0) : along;
            n=normalize(n-(tangent*cut.b+cross(n,tangent)*cut.a)*.18);
            rgb*=max(float3(.1),1+.54*cut.r+grain*.19+.15*cut.g+.65*pigment);
        }
    }
    if(box && dot(roll,roll)>1e-5h) rollEdge(n,axis,float3(roll),-ray/d);
    float upward=smoothstep(.47,.94,n.y);
    // Ordinary panes replace the diffuse surface with transmitted room
    // light and a reflection. Only a visible interior or a lead came
    // consumes ambient illumination. Painted glass uses it until dusk.
    bool clearPane=glass && !paintedLight;
    bool needsDiffuse=!glass || (paintedLight ? night<1 :
        (s.uv.x<0 || (d<78 && width<.104f && abs(n.y)<.15f && dot(ray/d,n)<-.015f)));
    // The visible hemisphere at an upright face starts in front of it.
    // A narrow projecting sill occludes the immediate return, not the
    // whole wall below. Keep the shorter test for horizontal deposits.
    float reach=mix(.238f,.073f,smoothstep(.17f,.76f,abs(axis.y)));
    float open=needsDiffuse ? snowExposure(s.world+axis*reach,v.roofOrigin.xyz,overhead) : 1.f;
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    if(!actorPass && !labelled && !rail && axis.y>.85f && h<.85f && d<34.f &&
       (carriage || lowPaving || s.kind==20 || tag==8 || tag==16)) {
        float margin=streetMargin(s.world,v.roofOrigin.xyz,overhead);
        if(margin>0) trackedDirt(rgb,n,roughness,s.world.xz,float2x2(px.xz,py.xz),materials,margin,.93f);
    }
#endif
    if(s.kind==5 || carriage) open=streetShelter(s.world,open,v,overhead);
    float2 exposure=float2(open);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    if(!actorPass && !labelled && !glass && !rail)
        exposure=weatherFace(s,axis,n,px,py,h,d,tag,open,v,overhead,materials,rgb,roughness);
#endif
    float deposit=0;
    if(s.kind!=11 && s.kind!=9 && !glass) {
        wet*=exposure.x;
        if(snow>0 && axis.y>.31 && exposure.y>0) {
            // A light dusting catches the top of a stone sill. Street
            // traffic wears through it, but a steep slate sheds it.
            float drift=lattice.at(s.world.xz,6)-.5;
            float powder=drift+.51*grain;
            float slope=smoothstep(.435,.93,n.y+.25*powder);
            float cover=.936+.14*powder;
            float traffic=0;
            if(carriage || s.kind==5) {
                float churn=powder;
                if(d<58) {
                    float close=1-smoothstep(.055,.25,width);
                    float rime=lattice.at(s.world.xz,7)-.5;
                    churn+=rime*close*.52;
                }
                traffic=wheel;
                if(s.kind==5 && d<19)
                    traffic=.47*bootMarks(s.world.xz,s.uv,width,grain)*(1-smoothstep(8.,19.,d));
                cover=(carriage && road.sealing>.4 ? .72 : .842)+.41*churn-.74*traffic+.26*road.depression;
                powder+=.25*churn;
            }
            deposit=saturate(slope*cover)*exposure.y*snow;
            // A settled layer buries the short relief of the underlying
            // blocks. Retain the large pitch and a wind-combed crust.
            float3 crust=billow(s.world.xz*float2(3.1,5.6));
            float fine=1-smoothstep(.025f,.096f,width);
            float3 slopeNoise=float3(crust.y,0,crust.z)*(.057f*fine);
            n=normalize(mix(n,axis-slopeNoise,.8f*deposit));
            float3 powderTint=float3(.825,.862,.917)-float3(.32,.40,.46)*saturate(traffic);
            rgb=mix(rgb,powderTint*(1+.087*powder+.043*fine*(crust.x-.5f)),deposit);
        }
        rgb*=1-wet*(.10f+.34f*rainUptake(s.kind,tag,road.sealing));
    }
    // Broaden the microfacet distribution by the normal variation
    // inside the pixel, after relief, worn edges and snow deposition.
    float3 nx=dfdx(n),ny=dfdy(n);
    float variance=min(.12f,.16f*(dot(nx,nx)+dot(ny,ny))+.5f*subpixelVariance*(1-deposit));
    float3 beam,skyline;
    float3 diffuse=daylight(n,v.skyLight,beam);
    beam*=cloudTransmission(s.world,v);
    float vault=1;
    float3 ambient = streetIrradiance(float3(s.world.x,h,s.world.z),axis,n,diffuse,beam,snow,
                                      skyline,vault,v.sun.xyz,streetPages,lightField,needsDiffuse,v.skyLight);
    ambient *= 1-(1-open)*(.24+.38*max(0.f,n.y))*vault;
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    if(needsDiffuse && d<23.f) ambient=wallReturn(s.world,n,ambient,v,returns);
    if(needsDiffuse && !actorPass)
        ambient=architecturalSky(s.world,axis,n,ambient,diffuse,v,skylineDepth,skyOrigin);
#endif
    float cosineSun=dot(n,v.sun.xyz);
    float direct=saturate(cosineSun);
    float lit = 1;
    // A beam stopped by the saloon roof cannot cast an exterior shadow
    // on the lining. Retain the full sky and street bounce above.
    float inside=0,admission=1;
    if(actorPass && (s.bake>>16)!=0 && !(s.bake&0x80000000u) && d<90) {
        inside=saloonMask(s.local,trainLights+16*((s.bake>>16)-1));
        uint id=(s.bake>>8)&127;
        if(inside>0 && beam.r>0 && (id<29 || id>31)) {
            float3 localSun=turn(v.sun.xyz,float4(-rotation.xyz,rotation.w));
            admission=mix(1.f,.74f*coachWindow(s.local,localSun),inside);
        }
    }
    if(tag==27) {
        direct+=saturate(-cosineSun)*(.092f*open)*(1-deposit);
    } else if(!rigid && s.kind==7 && s.bake>0) {
        // Diffuse transmission through a backlit crown.
        float front=saturate(dot(ray/d,v.sun.xyz));
        direct+=saturate(-cosineSun)*(.21+.6*pow(front,4.))*(1-snow);
    } else if(s.kind!=7 && s.kind!=11) ambient *= 1-.36*float(s.bake&7)/7.;
    // Test after leaf transmission so an unlit blade skips both shadow
    // maps. The sky and room returns on clear glass never use direct.
    if((!clearPane || s.uv.x<0) && needsDiffuse && direct>0 && beam.r>0 && (admission>0 || d>49)) {
        lit=sunlightAt(s.world,axis,d,v,depth,district,skyline,h,lightField);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
        lit=fineSun(s.world,axis,lit,v,skylineDepth,skyOrigin);
#endif
    }
    lit*=1-.87*road.shade*(1-deposit);
    float3 indirect=rgb*ambient;
    float3 source=rgb*beam*direct*lit;
    float3 colour=indirect+source;
    float lampGloss=glass ? 1.f : wet*upward*.59f;
    if(actorPass) {
        bool seated=(s.bake>>16)==0 && (s.bake&0x8000u);
        if((s.bake&0x80000000u) || seated) {
            if(seated) s.bake=((s.bake>>8)&63)|((s.bake&7)<<6);
            if(d<55) {
                colour=tailoring(s,rgb,colour,n,-ray/d,wet,ambient,beam*direct*lit,v.sun.xyz,
                                 max(length(px),length(py)),variance,lampGloss,indirect);
                source=max(0.f,colour-indirect);
            }
        } else if(s.bake>>8) {
            colour=coachwork(s,rgb,n,-ray/d,d,ambient,beam*lit,wet,v,trainLights,materials,street,rotation,inside,admission,lampGloss);
            source=min(source*admission,max(0.f,colour-indirect));
        }
    }
    // Treat coatings as a share of the light returned by the material.
    // The specialist leaf, garment, glass and river models own their lobes.
    if(!actorPass && !glass && s.kind!=7 && s.kind!=9) {
        float weight=1-(roof || cutRoof ? smoothstep(165.f,365.f,d) : smoothstep(65.f,110.f,d));
        if(weight>0) {
            FinishLight finish=lightFinish(rgb,n,-ray/d,s.world,ambient,beam*lit,direct,
                                           roughness,variance,wet,deposit,open,tag,v,
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                                           response,environment,sharp,previousEnvironment,previous,
#endif
                                           skyline,h,lightField);
            indirect=mix(indirect,finish.indirect,weight);
            source=mix(source,finish.direct,weight);
            colour=mix(colour,finish.indirect+finish.direct+finish.reflected,weight);
            lampGloss=max(lampGloss,finish.gloss*weight);
        }
    }
    if(glass) { indirect=0; source=0; }
    if(paintedLight) colour=paintedLights(s,n,ray/d,ambient,beam*direct*lit,v,street,signs);
    else if(!rigid && glass) colour=glazing(s,n,along,ray/d,d,width,ambient,materials,v,street,skyline,h,lightField,lamps,
                                            float2x2(ux,uy),float2x2(dx,dy),beam*direct*lit);
    else if(wet>0 && (carriage || lowPaving) && upward>.35 && d<85) {
        // Rain darkens the entire stone but a level reflection forms
        // only in the low pockets. Worn crowns and iron rails glint
        // separately, and loose aggregate drains quickly.
        float2 st=s.world.xz;
        float level=lattice.at(st,3)+grain*.43+.28*wheel+road.depression;
        float pool=smoothstep(.77,1.16,level)*wet*road.sealing;
        float polish=saturate(1-roughness+.24*wheel);
        float shine=road.sealing*(.11+.37*polish)+.46*road.rail;
        float2 wave=float2(lattice.at(st,4),lattice.at(st,5))-.5;
        float3 puddle=float3(wave.x*.019,1,wave.y*.019);
        float3 sheen=normalize(mix(n,axis,.42+.21*polish)+float3(wave.x,0,wave.y)*.068);
        float3 normal=normalize(mix(sheen,puddle,smoothstep(.08,.8,pool)));
        float3 incident=ray/d;
        float cosine=dot(normal,incident);
        float3 direction=incident-2*cosine*normal;
        float blur=clamp(.87-.13*polish-.52*pool-.26*road.rail,.21,.91);
        float4 hit=streetHit(s.world,direction,blur,v,street,float3(0));
        float3 mirror=hit.rgb;
        if(hit.a<1) {
            float sky=1-skylineMask(skyline,direction,h,.14,lightField);
            mirror=mix(reflectionSky(direction,blur,sky,v),mirror,hit.a);
        }
        float grazing=pow(1-saturate(abs(cosine)),3.2);
        float returnLight=(.037+.54*grazing)*saturate(shine+.79*pool)*upward;
        float reflection=wet*returnLight*(1-smoothstep(59.,85.,d));
        colour=mix(colour,mirror,reflection);
        indirect*=1-reflection;
        source*=1-reflection;
        lampGloss=wet*upward*clamp(.11+.48*shine+.58*pool+.27*wheel,.06,.86);
        n=normal;
    }
    // The ordinary pane stores signed room offsets in tint.xy.
    if(night>0) colour += eveningLight(s.world,n,-ray/d,clearPane ? float3(.34,.37,.39) : rgb,lampGloss,
                                      s.kind==0 ? s.bake>>24 : 0,night,lampGain(v),lamps,v.roofOrigin.xyz,overhead,
                                      v.lantern.w,lamplight,source);
    if(s.kind==9) return sceneLight(half4(half3(colour),1),0);
    return sceneLight(half4(half3(aerialLight(colour,ray/d,d,s.world.y,v)),ambientShare(indirect,colour)),
                      source*airTransmission(d,s.world.y,v));
}

struct Sky { float4 clip [[position]]; float3 ray; };
vertex Sky skyVertex(uint i [[vertex_id]],constant View& v [[buffer(0)]]) {
    float2 uv = float2(i==1 ? 3 : -1,i==2 ? 3 : -1);
    return {float4(uv,0,1),v.forward.xyz+v.right.xyz*uv.x*v.right.w+v.up.xyz*uv.y*v.up.w};
}

#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
// Empty probe pixels contribute actual sky to rough reflections. A
// distance of zero still tells sharp glass to trace the distant skyline.
[[early_fragment_tests]]
fragment half4 probeSky(Sky s [[stage_in]],constant View& v [[buffer(0)]],
                        texture3d<float> vapour [[texture(4)]]) {
    float3 ray=normalize(s.ray);
    float3 light=v.skyLight.ground;
    if(ray.y>-.075f) {
        float3 sky=skyRadiance(ray,2.f/768,v,vapour,float4(0,0,0,-1),false,false);
        light=mix(light,sky,smoothstep(-.075f,.025f,ray.y));
    }
    return half4(half3(light),0);
}
#endif

#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
#include "Temporal.h"
#endif

fragment half4 develop(Sky s [[stage_in]],constant View& v [[buffer(0)]], constant float2& pixelSize [[buffer(1)]],
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                       texture2d<half> litSource [[texture(16)]],
                       texture2d<half> coverage [[texture(17)]],
                       constant float4& shutter [[buffer(6)]],
#endif
                       texture2d<half> scene [[texture(0)]],depth2d<float> depth [[texture(1)]],
                       depth2d<float> moving [[texture(2)]], depth2d<float> sun [[texture(3)]],
                       texture3d<float> vapour [[texture(4)]], depth2d<float> roof [[texture(10)]],
                       depth2d<float> panes [[texture(15)]],
                       constant AircraftSunlight& craft [[buffer(5),function_constant(inFlight)]],
                       depth2d<float> aircraft [[texture(11),function_constant(inFlight)]],
                       depth2d<float> district [[texture(12),function_constant(inFlight)]],
#if defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
                       texture2d<uint> contacts [[texture(6)]],
                       texture2d<half> clouds [[texture(8)]],
#endif
                       constant VehicleField& wheels [[buffer(3)]],
                       texture3d<half> sunlight [[texture(13)]],
                       constant EyeResponse& exposure [[buffer(2)]]) {
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::linear);
    constexpr sampler nearest(coord::normalized,address::clamp_to_edge,filter::nearest);
    float2 size=float2(scene.get_width(),scene.get_height());
    float2 scale = 1./size;
    float2 uv = s.clip.xy*pixelSize;
    float2 pixel = uv*size;
    float air,z;
    half3 base;
    half ambientFraction [[maybe_unused]];
    bool border;
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    // Light is already averaged over all four samples, including black
    // for open sky. Fill only the uncovered area with the live sky.
    uint2 at=uint2(s.clip.xy);
    half4 texel=scene.read(at);
    base=texel.rgb;
    float covered=float(coverage.read(at).r);
    air=1-covered;
    border=air>0;
    ambientFraction=texel.a/half(max(.0625f,covered));
    z=.04f/max(1.e-6f,depth.read(at));
    pixel=s.clip.xy;
    // The dashboard and the chase car are stationary in the frame.
    // Keep them out of the sweep, and reject taps across depth edges.
    if(shutter.w>0 && !border && z>shutter.w && z<72.f) {
        float2 span=(shutter.xy-(uv-.5f)*shutter.z)*size/z;
        float reach=length(span);
        if(reach>.35f) {
            float2 stepUV=span*scale*min(1.f,2.f/reach);
            half weight=half(.26f*smoothstep(.35f,1.3f,reach)*smoothstep(shutter.w,shutter.w+1.f,z));
            half3 centre=base;
            for(int i=-1;i<=1;i+=2) {
                float2 q=uv+float(i)*stepUV;
                if(abs(depth.sample(nearest,q)*z-.04f)<.004f)
                    base+=weight*(scene.sample(tap,q,level(0)).rgb-centre);
            }
        }
    }
#else
    bool native=all(abs(size*pixelSize-1.)<.00001);
    if(native) {
        // At rest the cache and display share texel centres. Look on
        // both sides of a diagonal contour. Filter the foreground and
        // its sky coverage together, so a spire has no black fringe.
        uint2 at=uint2(s.clip.xy);
        float4 nw=depth.gather(nearest,(s.clip.xy-.5)*scale);
        float4 se=depth.gather(nearest,(s.clip.xy+.5)*scale);
        float d=se.w;
        z=.04/max(1.e-6,d);
        air=float(d==0);
        float4 sky=select(float4(0),float4(1),float4(nw.xz,se.zx)==0);
        border=air>0 || any(sky>0);
        half4 texel=scene.read(at);
        base=texel.rgb;
        ambientFraction=texel.a;
        pixel=s.clip.xy;
        float2 turn=sky.zw-sky.xy;
        if(turn.x!=0 && turn.y!=0) {
            // A straight transom, or a one-pixel bar with sky on both
            // sides, keeps its width. A stair in an oblique edge shares
            // a little of its area with the two opposing neighbours.
            float2 offset=turn*(1-2*air)*scale;
            half3 side=scene.sample(nearest,uv+float2(offset.x,0),level(0)).rgb;
            half3 end=scene.sample(nearest,uv+float2(0,offset.y),level(0)).rgb;
            base=base*.76h+(side+end)*.12h;
            air=.24f+.52f*air;
        }
    } else {
        float2 centre=floor(pixel-.5)+1.;
        float2 f=pixel+.5-centre;
        float4 depths=depth.gather(nearest,centre*scale);
        z=.04/max(1.e-6,f.y<.5 ? (f.x<.5 ? depths.w : depths.z) : (f.x<.5 ? depths.x : depths.y));
        // The bilinear sky fraction only varies across silhouettes.
        // A fully covered street or a clear window onto the sky has
        // exact coverage without reconstructing four weights.
        bool4 sky=depths==0;
        border=any(sky);
        air=float(all(sky));
        if(border && air==0) {
            float4 open=select(float4(0),float4(1),sky);
            air=mix(mix(open.w,open.z,f.x),mix(open.x,open.y,f.x),f.y);
        }
        half4 texel=scene.sample(tap,uv,level(0));
        base=texel.rgb;
        ambientFraction=texel.a;
    }
#endif
    float3 colour = float3(base);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    // The same interleaved gradient across the entire display leaves
    // coherent diagonal rows in a pan, especially over snow and sky.
    float grain = displayNoise(uint2(s.clip.xy));
#else
    float grain = fract(52.982*fract(dot(s.clip.xy,float2(.06711,.00584))));
#endif
    float3 luma [[maybe_unused]] = float3(.22,.67,.11);
#if defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
    // A pair of hardware gradients identifies the local tangent without
    // reading all four diagonals. Keep thin, axis-aligned bars sharp.
    half brightness=dot(base,half3(luma));
    half2 slope=half2(dfdx(brightness),dfdy(brightness));
    half change=max(abs(slope.x),abs(slope.y));
#endif
    // Reuse the ray normalisation to convert forward depth to metres.
    float rayLength2=dot(s.ray,s.ray), inverseLength=rsqrt(rayLength2);
    float3 ray=s.ray*inverseLength;
    if (border) {
        if (air>0.) {
            float4 bank=float4(0,0,0,-1);
#if defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
            if(!clearDay && cloudBankVisible(v) && pixelSize.y*clouds.get_height()>=.49)
                bank=float4(clouds.sample(tap,uv,level(0)));
#endif
            colour+=air*skyRadiance(ray,2.*v.up.w*pixelSize.y,v,vapour,bank,clearDay);
        }
    }
#if defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
    else if(change>.019h) {
        half2 along=half2(-slope.y,slope.x)/change;
        float2 span=float2(along)*scale*.61;
        half3 a=scene.sample(tap,uv+span,level(0)).rgb;
        half3 b=scene.sample(tap,uv-span,level(0)).rgb;
        colour=float3(mix(base,a*.5h+b*.5h,.48h*smoothstep(.019h,.205h,change)));
    }
#elif !defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    else {
        // Estimate the edge tangent in scene light. Limit coverage to
        // oblique contrasts so lead lines and straight reveals stay crisp.
        half3 a=scene.sample(tap,uv+scale*float2(.62,.62),level(0)).rgb;
        half3 b=scene.sample(tap,uv-scale*float2(.62,.62),level(0)).rgb;
        half3 c=scene.sample(tap,uv+scale*float2(.62,-.62),level(0)).rgb;
        half3 d=scene.sample(tap,uv-scale*float2(.62,-.62),level(0)).rgb;
        half2 diagonal=half2(dot(a-b,half3(luma)),dot(c-d,half3(luma)));
        half2 gradient=half2(diagonal.x+diagonal.y,diagonal.x-diagonal.y);
        half largest=max(abs(gradient.x),abs(gradient.y));
        half contrast=largest/(.13h+dot(base,half3(luma)));
        if(contrast>.075h) {
            half2 along=half2(-gradient.y,gradient.x)/largest;
            half slant=min(abs(along.x),abs(along.y));
            float2 step=float2(along)*scale*.78f;
            half3 p=scene.sample(tap,uv+step,level(0)).rgb;
            half3 q=scene.sample(tap,uv-step,level(0)).rgb;
            half strength=(.17h+.48h*slant)*smoothstep(.075h,.66h,contrast);
            colour=float3(mix(base,.5h*(p+q),strength));
        }
    }
#endif
    if (z<62.) {
#if defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
        // A photograph can have more pixels than the live scene whose
        // contact field it reuses. Reconstruct in that scene's space.
        float2 extent=2.*float2(contacts.get_width(),contacts.get_height());
        if(abs(extent.x-float(scene.get_width()))<=1.) extent=float2(scene.get_width(),scene.get_height());
        colour*=visibilityAt(contacts,uv*extent,z,2.*v.up.w/extent.y);
        if (!clearDay && (v.weather.z==4 || v.weather.z==5) && z<15. && panes.sample(nearest,uv)<=.04f/z) {
            float3 p=v.eye.xyz+z*s.ray;
            float3 splash=impact(p,s.ray,z,pixel,scale,v,depth,roof);
            if(any(splash>0)) colour+=splash*movingExposure(p,v.sunOrigin.xyz,moving);
        }
#else
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
        Contact contact=contactShade(depth,z,pixel,scale,s.clip.xy,v,scene,colour,float(ambientFraction)*(1-air));
#else
        Contact contact=contactShade(depth,z,pixel,scale,s.clip.xy,v);
#endif
        float3 p=v.eye.xyz+z*s.ray;
        float shine=smoothstep(.25,.86,max(colour.r,max(colour.g,colour.b)));
        float2 shade=localVisibility(p,shine,contact,v,moving,wheels
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                                     ,colour,float(ambientFraction),float3(litSource.sample(tap,uv,level(0)).rgb)
#endif
                                     );
        colour*=shade.x;
        if ((v.weather.z==4 || v.weather.z==5) && z<15. && shade.y>0. && panes.sample(nearest,uv)<=.04f/z)
            colour+=shade.y*impact(p,s.ray,z,pixel,scale,v,depth,roof);
#endif
    }
    if(wheels.headlamps[0].w>0) {
        float3 delta=z*s.ray;
        float3 n=cross(dfdy(delta),dfdx(delta));
        if(z<62.f) {
            n*=rsqrt(max(1.e-18f,dot(n,n)));
            if(dot(n,s.ray)>0) n=-n;
            colour+=roadLamps(v.eye.xyz+delta,n,colour,wheels,v,depth)*(1-smoothstep(48.f,62.f,z));
        }
    }
    if(inFlight && !border)
        colour*=aircraftShade(s.ray,z,pixel,scale,v,craft,aircraft,depth,sun,district);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    {
        // The flash is brief enough to fall between two static draws.
        // Illuminate the diffuse return without washing out lamps or sky.
        if(v.lightUp.w>0)
            colour+=colour*float(ambientFraction)*(1-air)*v.lightUp.w*float3(1.73,2.08,2.64);
#else
    if(clearDay || (v.lightRight.w==0 && v.weather.x<.97) || v.lantern.w!=0 || v.lightUp.w>0.) {
#endif
        float metres=z*(rayLength2*inverseLength);
        colour=throughAir(colour,ray,metres,uv,v,sunlight,clearDay);
        if(!clearDay && v.lantern.w!=0)
            colour+=lampMist(v.lantern.xyz-v.eye.xyz,project(v.lantern.xyz,v),ray,
                             metres,v.lantern.w,v.air.w,lampGain(v),depth);
        if(!clearDay && v.lightUp.w>0.) colour+=lightning(ray,metres,v);
    }
    // The gas lamp halo above is depth tested. Keep sunlit signs,
    // reflections and the edges of shop windows optically distinct.
    colour=film(colour,exposure,clearDay ? 0.f : v.lightRight.w);
    // Dither in local linear-light increments before hardware sRGB encoding.
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    colour += (grain-.5)*(.00023+.0045*sqrt(max(colour,0.)));
#else
    colour += (grain-.5)*(.0003+.007*sqrt(max(colour,0.)));
#endif
    return half4(half3(colour),1);
}

#include "Survey.h"
#include "Cellar.h"

#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
// Combine the variance within the four child texels with the variance
// between their mean slopes. Store the trace of the covariance only,
// since the mineral BRDF is isotropic. Level zero represents a 2x2 cut.
kernel void mineralVariance(texture2d_array<half,access::read> mineral [[texture(0)]],
                            texture2d_array<half,access::read> child [[texture(1)]],
                            texture2d_array<half,access::write> result [[texture(2)]],
                            constant uint& level [[buffer(0)]],uint3 cell [[thread_position_in_grid]]) {
    uint layer=cell.z;
    if(layer==0 || (layer>=pigmentBase && layer<roadBase) || layer>=roomArtBase) return;
    float second=0;
    float2 mean=0;
    for(uint i=0;i<4;i++) {
        uint2 p=cell.xy*2+uint2(i&1,i>>1);
        float2 slope;
        if(layer>=roadBase) {
            uint size=mineral.get_width(level) >> 1;
            uint2 u=uint2(1,0),v=u.yx;
            float2 x=float2(mineral.read((p+u)%(mineral.get_width(level)),layer,level).a,
                            mineral.read((p+v)%(mineral.get_width(level)),layer,level).a);
            float2 y=float2(mineral.read((p-u)%(mineral.get_width(level)),layer,level).a,
                            mineral.read((p-v)%(mineral.get_width(level)),layer,level).a);
            float relief=layer==roadBase ? .012f*.25f : layer==roadBase+1 ? .026f*.25f : .036f*.311f;
            slope=(x-y)*(.5f*relief*float(size));
        } else {
            slope=2*(float2(mineral.read(p,layer,level).ba)-128.f/255);
        }
        mean+=slope;
        second+=dot(slope,slope);
        if(level>0) second+=float(child.read(p,layer,level-1).r);
    }
    result.write(half4(half(max(0.f,.25f*second-.0625f*dot(mean,mean)))),cell.xy,layer,level);
}
#endif
