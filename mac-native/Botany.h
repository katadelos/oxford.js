// The blade angles and tints for one growing tip live in a shared shape
// page. Compose them with the site transform without copying a crown.
struct Shoot {
    ArchiveWords x, y, z;
    uchar4 tint;
};
static_assert(sizeof(Shoot)==52 && alignof(Shoot)==4,"52-byte shoot");

inline Pose shootPose(Pose site,Shoot shoot) {
    float4 a=as_type<float4>(shoot.x),b=as_type<float4>(shoot.y),c=as_type<float4>(shoot.z);
    float3x3 axes=float3x3(float3(site.x),float3(site.y),float3(site.z));
    site.offset=float3(site.offset)+axes*c.yzw;
    site.x=axes*a.xyz;
    site.y=axes*float3(a.w,b.xy);
    site.z=axes*float3(b.zw,c.x);
    site.tint.xyz=shoot.tint.xyz;
    return site;
}

inline Pose placement(Vertex v,uint j,device const PoseRecord* poses,device const Shoot* twigs) {
    if(v.normal.w!=1) return archivePose(poses,j);
    return shootPose(archivePose(poses,0),twigs[j]);
}

// The alpha byte belongs to the planting, not the image. Only crown
// sprays use a quarter sheet. Preserve the original threshold on bark,
// individual folded blades, herbs and other cutouts.
constant uint sprayMask=256;
inline uint leafThreshold(Pose m) {
    bool spray=(m.flags&24)==8 && !(m.label&0xc000) && m.bake!=0;
    return uint(m.bake) | (spray ? sprayMask : 0u);
}

inline half3 sprayTint(half3 tint,float3 local) {
    // Inner twigs receive less light than the crown's outer shell.
    half shell=half(saturate(9*dot(local.xz,local.xz)+1.5f*abs(local.y-.62f)));
    half top=half(saturate((local.y-.24f)*1.32f));
    tint*=half3(1.h+half3(-.11h,-.02h,.04h)*(1.h-shell))*(.62h+.23h*shell+.15h*top);
    return tint;
}

constexpr sampler plantFilter(coord::normalized,address::repeat,filter::linear,mip_filter::linear);
__attribute__((always_inline)) inline half4 plantSample(texture2d_array<half> plants,uint label,
                                                       float2 uv,uint code,bool cutout=true) {
    float2 dx=dfdx(uv),dy=dfdy(uv);
    float span=max(dot(dx,dx),dot(dy,dy));
    float threshold=code&255;
    float limit;
    if(code&sprayMask) {
        // The sheet has two sprays across. Keep at least four texels
        // across each, and give the short axis some weight on a slant.
        // A coarse mip blends gaps into the leaf. Move its cutoff back
        // towards equal projected cover, with less lift on sparse needles.
        float area=max(.5f*span,abs(dx.x*dy.y-dx.y*dy.x));
        float spread=sqrt(area)*(512.f*.8f);
        float lift=threshold<60.f ? 18.f : 30.f-8.f*smoothstep(24.f,64.f,spread);
        threshold+=lift*smoothstep(1.5f,7.f,spread);
        limit=rsqrt(max(1.56f*max(1.f,span/max(1e-12f,area)),64.f*span));
    } else limit=rsqrt(max(1.56f,16.f*span));
    half4 pixel=plants.sample(plantFilter,uv,(label&0x3fff)-1,gradient2d(dx*limit,dy*limit));
    if(cutout && pixel.a*255.h<half(threshold)) discard_fragment();
    return pixel;
}

// As in webgpu/foliage.wgsl, light the radial crown independently of
// which side of a spray is visible. A blade instead carries reflectance,
// transmission and wax in its three channels, not three colour primaries.
struct LeafLight { half3 pigment, indirect, direct; };
__attribute__((always_inline)) inline LeafLight leafLight(half3 tint,half4 leaf,bool blade,float3 n,float3 eye,
                                       float d,float3 ambient,float wet,float snow,constant View& v) {
    float3 sun=v.sun.xyz;
    float mu=dot(n,sun),side=dot(n,eye);
    float direction=-dot(eye,sun);
    float forward=saturate(direction);
    forward*=forward;
    forward*=forward;
    float gloss=saturate(direction+2*mu*side);
    half3 pigment=tint*half(1-.11f*wet);
    half dust=half(snow*smoothstep(.05f,.96f,n.y))*smoothstep(.24h,.86h,leaf.a);
    if(blade) {
        half3 optics=saturate(leaf.rgb/max(.01h,leaf.a));
        half vein=1.h-smoothstep(.09h,.36h,optics.b);
        pigment*=1.h+half3(.49h,.23h,.09h)*vein;
        pigment=mix(pigment,half3(.59h,.69h,.8h),dust);
        half bottom=half(saturate(side<0 ? n.y : -n.y));
        half3 face=pigment*(1.h+half3(-.17h,-.14h,.09h)*bottom);
        half facing=half(side<0 ? -mu : mu);
        half wax=optics.b*half(.64f+.36f*wet);
        half glint=.089h*wax*half(pow(gloss,9.f+66.f*float(wax)))*saturate(facing);
        half3 scatter=half3(1.16h,1.04h,.59h)*half((.24f+.65f*forward)*(1-snow))*optics.g*saturate(-facing);
        half3 indirect=face*half3(ambient)*(.59h*optics.r+.14h*optics.g);
        return {pigment,indirect,face*optics.r*saturate(facing)+pigment*scatter+glint*(1.h-.75h*bottom)};
    }
    pigment=mix(pigment*leaf.rgb,half3(.59h,.69h,.8h),dust);
    half facing=half(mu*(2*smoothstep(-.19f,.19f,side)-1));
    half diffuse=saturate(.91h*facing+.09h);
    half3 direct=half3(diffuse);
    if(d<115) {
        half edge=(1.h-smoothstep(.42h,.96h,leaf.a))*half(1-smoothstep(42.f,94.f,d));
        half back=saturate(-facing)*half((1-smoothstep(65.f,115.f,d))*(1-snow));
        half scatter=half(.21f+.6f*forward)*(1.h+.27h*edge);
        direct+=half3(1.08h,1.04h,.63h)*back*scatter;
        direct+=half(pow(gloss,15.f))*diffuse*(.044h+.13h*edge)*smoothstep(.52h,.91h,leaf.g);
    }
    half3 sky=half3(ambient+v.skyLight.zenith*(.12f*saturate(-n.y)));
    return {pigment,pigment*sky,pigment*direct};
}

__attribute__((always_inline)) inline float3 growth(float3 p, float3 local, Pose m, constant View& v) {
    float2 origin=float3(m.offset).xz;
    float h=length(float3(m.y));
    float t=v.eye.w, weather=v.weather.z;
    float strength=weather==6 ? .72 : weather==5 ? 2.+.24*sin(.93*t) : weather==4 ? 1.4 : 1.;
    float2 wind=float2(.91,.41);
    float gust=.38+.64*sin(dot(p.xz,float2(.121,.054))-.87*t)
                  +.41*sin(dot(p.xz,float2(.067,.092))-.53*t);
    float ripple=sin(dot(p.xz,float2(.53,.38))-1.9*t);
    if(m.flags&16) {
        float tip=saturate(local.y);
        float flex=min(1.6,h)*tip*tip;
        p.xz+=wind*strength*flex*(.11*gust+.081*(ripple+.47*sin(3.1*t-p.z*1.3)));
        if(weather==6)p.y-=tip*min(.16,.94*h);
    } else if(m.flags&8) {
        float flutter=sin(dot(p,float3(1.73,.81,-.92))-5.7*t);
        float tip=saturate(local.y*h*.7);
        float reach=clamp(length(p.xz-origin),.05,2.);
        p.xz+=wind*strength*(tip*(.033*gust+.022*ripple)+.009*flutter*reach);
        p.y+=.012*strength*reach*ripple;
    }
    return p;
}
