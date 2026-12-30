struct FabricRect { ushort x,y,w,h,sheet,wrap,pad0,pad1; };

inline half4 fabricSample(Surface s,texture2d_array<half> images,device const FabricRect *atlas) {
    FabricRect r=atlas[s.label-1];
    float2 uv=s.uv;
    float2 size=float2(r.w,r.h)/2048;
    float2 dx=dfdx(uv)*size,dy=dfdy(uv)*size;
    uv.x=(r.wrap&1) ? fract(uv.x) : saturate(uv.x);
    uv.y=(r.wrap&2) ? fract(uv.y) : saturate(uv.y);
    constexpr sampler cloth(coord::normalized,filter::linear,mip_filter::linear,max_anisotropy(4),lod_clamp(0.f,3.f));
    float2 st=(float2(r.x,r.y)+.5+uv*(float2(r.w,r.h)-1))/2048;
    // The eight-pixel gutter isolates adjacent fabrics in the last mip.
    return images.sample(cloth,st,r.sheet,gradient2d(dx,dy));
}

#include "Masonry.h"
#include "Finishes.h"

inline float3 reflected(float3 p,float3 ray,float roughness,float sky,constant View& v,
                        StreetView street,float3 paneNormal);

// Use the same rigid rotation as the vertex pass. Subtracting adjacent
// world positions loses millimetres on the far side of the survey.
inline float3x3 carriageFrame(float4 q) {
    return float3x3(turn(float3(1,0,0),q),turn(float3(0,1,0),q),turn(float3(0,0,1),q));
}

// Direct sun on a panel must pass through a droplight before the beam
// reaches the ceiling.
inline float coachWindow(float3 p,float3 ray) {
    float run=max(0.f,1.235-sign(ray.x)*p.x)/max(.006,abs(ray.x));
    float sill=p.y+run*ray.y;
    return smoothstep(1.91,2.045,sill)*(1-smoothstep(2.94,3.105,sill))*
           (1-smoothstep(3.8,6.4,run));
}

inline float saloonMask(float3 p,device const float *lamps) {
    return (1-lamps[10])*smoothstep(1.11,1.21,p.y)*(1-smoothstep(1.196,1.302,abs(p.x)))*
           (1-smoothstep(3.59,3.73,p.y))*(1-smoothstep(lamps[9]-.11,lamps[9],abs(p.z-lamps[8])));
}

// The installation varies by car. Evaluate both banks together, keeping
// the signed distance for the direction of light on the panelling.
inline float lampDistance(float z,device const float *lamps) {
    device const packed_float4 *banks=reinterpret_cast<device const packed_float4 *>(lamps);
    float4 a=float4(banks[0])-z,b=float4(banks[1])-z;
    float4 d=select(a,b,abs(b)<abs(a));
    float2 c=select(d.xy,d.zw,abs(d.zw)<abs(d.xy));
    return abs(c.x)<=abs(c.y) ? c.x : c.y;
}

// The street probe is outside the moving body. Inward rays terminate
// on the saloon lining, its lamp housings or diffuse window light. The
// projected shell follows the vehicle through bends and over gradients.
inline float3 saloonReflection(float3 p,float3 direction,float roughness,float night,
                               device const float *lamps) {
    float3 centre=float3(0,2.34,lamps[8]);
    float3 extent=float3(1.23,1.14,lamps[9]);
    float3 q=clamp(p-centre,-extent+.015,extent-.015);
    float3 wall=(extent-q*sign(direction))/max(abs(direction),.0001);
    float run=min(wall.x,min(wall.y,wall.z));
    float3 hit=centre+q+run*direction;
    float spread=.033+min(.47,roughness*run*.51);
    float ceiling=smoothstep(3.37-spread,3.46+spread,hit.y);
    float upholstery=1-smoothstep(1.93-spread,2.04+spread,hit.y);
    float window=smoothstep(1.97-spread,2.10+spread,hit.y)*(1-smoothstep(2.87-spread,3.0+spread,hit.y));
    window*=smoothstep(.91,1.22,abs(hit.x));
    half3 lining=mix(half3(.082h,.037h,.018h),half3(.031h,.021h,.019h),half(upholstery));
    lining=mix(lining,half3(.36h,.30h,.21h),half(ceiling));
    half3 light=mix(half3(.72h,.76h,.84h),half3(.48h,.26h,.106h),half(night));
    half3 glow=mix(half3(.21h,.235h,.27h),half3(.009h,.012h,.019h),half(night));
    half3 radiance=mix(lining*light,glow,half(window)*.78h);
    if(ceiling>0) {
        float dx=lamps[11]>.5 ? abs(hit.x) : min(abs(hit.x-.11),abs(hit.x+.81));
        float dz=lampDistance(hit.z,lamps);
        float width=.105+spread;
        float lamp=saturate(1-(dx*dx+dz*dz)/(width*width));
        radiance+=half3(smallMantle)*half(ceiling*lamp*lamp*(.36+2.85*night)*(.022/(width*width)));
    }
    return float3(radiance);
}

inline float3 motorInterior(float3 ray,float night) {
    float sky=smoothstep(-.055,.46,ray.y);
    float3 trim=mix(float3(.025,.017,.011),float3(.071,.049,.031),smoothstep(-.4,-.09,ray.y));
    return mix(trim,float3(.235,.265,.31),sky)*(1-.93*night);
}

inline float3 equineFinish(Surface s,float3 rgb,float3 colour,float3 n,float3 eye,
                            float3 ambient,float3 direct,float3 sun,float wet,float pixel,
                            uint dye,float3x3 basis,thread float& gloss) {
    float3 halfRay=normalize(eye+sun+1e-7);
    float facing=saturate(dot(halfRay,n));
    float rim=pow(1-saturate(dot(eye,n)),5.);
    float3 fibre=sqrt(max(rgb,0.f));
    if(dye>=34 && dye<=36) {
        // A wet eye, the lip and the striated horn have distinct catches.
        float shine=dye==34 ? .73 : dye==35 ? .11 : .048;
        float focus=dye==34 ? 140 : dye==35 ? 38 : 19;
        float sky=smoothstep(-.08,.24,reflect(-eye,n).y);
        gloss=shine;
        return colour+shine*(direct*pow(facing,focus)+ambient*(.08+.84*rim)*sky);
    }
    if(dye==31) {
        float nap=(noise(s.uv*float2(96,144))-.5)*(1-smoothstep(.002,.012,pixel));
        return colour*(1+.18*nap)+fibre*rim*.31*ambient;
    }
    bool hide=dye==33;
    float3 flow=float3(0,-1,0);
    if(hide) {
        // Street teams face +Z after grouping. The mill dray's horse
        // pivots under the saddle with its original +X draught axis.
        flow=(abs(s.local.z)>.65 ? basis[2] : basis[0])-.32*basis[1];
    }
    float3 strand=flow-dot(flow,n)*n;
    float tilt=dot(halfRay,strand);
    float sheen=pow(saturate(1-tilt*tilt/max(.04,dot(strand,strand))),12.)*facing*facing;
    float2 grain=hide ? s.uv*float2(214,782) : s.uv*float2(226,37);
    float nap=(noise(grain)-.5)*(1-smoothstep(.0015,.009,pixel));
    colour*=1+.22*nap-wet*(hide ? .18 : .13);
    gloss=.14+.24*wet;
    return colour+fibre*(ambient*rim*.24+direct*sheen*(hide ? .24 : .15))+.087*direct*wet*sheen*sheen;
}

inline float fireHeat(float t) {
    return 1+.13*sin(12*t)+.08*sin(17*t);
}

// The body carries a field of paint over timber or sheet metal. Keep the
// lamp, environment and sheen on the varnish separate from the substrate.
inline float3 coachwork(Surface s,thread float3& rgb,thread float3& n,float3 eye,float d,
                        float3 ambient,float3 beam,float wet,constant View& v,
                        device const float *table,texture2d_array<half> materials,
                        StreetView street,float4 rotation,float inside,float admission,thread float& lampGloss) {
    uint id=(s.bake>>8)&127;
    bool rail=(s.bake>>16)!=0;
    float3 direct=beam*saturate(dot(n,v.sun.xyz));
    float3 colour=rgb*(ambient+direct);
    if(id==29) return max(colour,rgb*(.16+.11*v.lightRight.w));
    if(id==30) return colour+rgb*(.35+v.lightRight.w*3.4);
    if(id==31) return colour+rgb*1.95*float3(1,fireHeat(v.eye.w),1);
    float reach=1-smoothstep(49.,90.,d);
    if(reach<=0 || (!rail && id==0)) return colour;
    float3 p=s.local;
    float3x3 frame=carriageFrame(rotation);
    float3 dx=dfdx(p),dy=dfdy(p);
    float pixel=sqrt(max(dot(dx,dx),dot(dy,dy)));
    uint dye=id>=64 ? id-64 : 0;
    if(dye==2 || dye==31 || (dye>=33 && dye<=36)) {
        float3 fur=equineFinish(s,rgb,colour,n,eye,ambient,direct,v.sun.xyz,wet,pixel,dye,frame,lampGloss);
        return mix(colour,fur,reach);
    }
    float3 local=n*frame;
    float3 face=local;
    float2 uv=abs(local.y)>.78 ? p.zx : abs(local.z)>.71 ? p.xy : p.zy;
    float2 sx=abs(local.y)>.78 ? dx.zx : abs(local.z)>.71 ? dx.xy : dx.zy;
    float2 sy=abs(local.y)>.78 ? dy.zx : abs(local.z)>.71 ? dy.xy : dy.zy;
    float edge=0;
    half3 turnAtEdge=0;
    if((s.bake&0x8000u) && d<59) {
        // A millimetre lip turns the light at a panel corner. Follow
        // the grain along the actual longer edge of this particular rail.
        float2 ux=dfdx(s.uv),uy=dfdy(s.uv);
        // Box UVs span a whole rectangular face. Invert their Jacobian
        // once to recover both edge lengths in vehicle coordinates.
        float det=ux.x*uy.y-ux.y*uy.x;
        float3 u=uy.y*dx-ux.y*dy,w=ux.x*dy-uy.x*dx;
        float2 size=min(100.f,sqrt(float2(dot(u,u),dot(w,w)))/max(abs(det),1e-15f));
        float2 point=(s.uv-.5)*size;
        turnAtEdge=half3(arris(point,.5*size,ux*size,uy*size,dx,dy,local,d,11,0,false));
        edge=saturate(length(float3(turnAtEdge)));
        // Carry the same sheared frame into filtering and normal mapping.
        // Differentiating the selected chart across a join picks up the
        // change of origin between the two boards.
        const float2 twist(.41,-.32);
        uv=(size.x>size.y ? point : point.yx)+(p.xy+twist*p.z)*.17;
        sx=(size.x>size.y ? ux*size : ux.yx*size.yx)+(dx.xy+twist*dx.z)*.17;
        sy=(size.x>size.y ? uy*size : uy.yx*size.yx)+(dy.xy+twist*dy.z)*.17;
    }
    float3 original=colour;
    float well=0,cover=1;
    float3 lamp=0,firelight=0;
    float night=v.lightRight.w;
    if(rail) {
        device const float* lamps=table+16*((s.bake>>16)-1);
        float wall=abs(p.x);
        well=1-smoothstep(1.02,1.30,p.y);
        if(inside<1) {
            float2 rain=float2(p.z+p.x,p.y+.32*p.x);
            float grime=(noise(rain*float2(8.,1.4))-.5)*.19+(noise(rain*float2(71.,4.))-.5)*.085;
            cover=(1-.42*well*(1-smoothstep(.49,1.25,wall)))*(1+(grime-.14*well)*(1-inside));
        }
        wet*=1-inside;
        if(lamps[15]>0 && abs(lamps[14]-p.z)<2 && wall<1.24) {
            // The boiler and the ash pan mask the bed of coals. Brass
            // and the iron doors pick up the same heat as the firehole.
            float3 gap=p-float3(lamps[12],lamps[13],lamps[14]);
            float shield=(1-smoothstep(.99,1.24,wall))*(1-smoothstep(.07,.33,gap.z))*
                         smoothstep(-.43,-.27,gap.y)*(1-smoothstep(1.2,2.,abs(gap.z)));
            float gain=lamps[15]*fireHeat(v.eye.w)*shield/(.125+dot(gap,gap));
            float facing=saturate(dot(local,-gap)*rsqrt(max(.01,dot(gap,gap))));
            firelight=float3(1,.39,.12)*gain*(.46+.74*facing);
        }
        if(inside>0) {
            // Integrate sky through the pair of side lights. The opposite
            // window lights the wood of the reveal beneath the near one.
            float2 side=float2(1.24-p.x,1.24+p.x);
            float rise=max(0.f,abs(p.y-2.47)-.48);
            float2 patches=(.55+.45*float2(local.x,-local.x))/(.43+side*side+rise*rise);
            float fill=min(1.32,patches.x+patches.y);
            float seat=smoothstep(1.17,2.16,p.y);
            float recess=mix(.46,.81,seat)*(1-.29*smoothstep(3.02,3.58,p.y));
            ambient*=mix(float3(1),float3(1.09,1.025,.945)*recess+.42*fill,inside);
            float dz=lampDistance(p.z,lamps);
            lamp=float3((lamps[11]>.5 ? 0.f : p.x>-.35 ? .11f : -.81f)-p.x,3.4-p.y,dz);
        }
    }
    bool blind=rail && id==27;
    // Metalwork batches carry the casting colour per vertex. Separate
    // bright fittings from cream paint, mouldings and moquette.
    bool brass=id==5 || id==20 || dye==22 || dye==25 ||
               (rail && !blind && !s.label && rgb.g>.255 && rgb.r>1.36*rgb.g && rgb.b<.48*rgb.g);
    bool steel=id==3 || dye==32 || (rail && !s.label && !brass &&
               (well>.5 || (rgb.b>.18 && abs(rgb.r-rgb.b)<.107)));
    bool wood=dye==37 || ((rail || id==23) && !s.label && !brass && !steel && !blind &&
              rgb.r>1.48*rgb.g && rgb.g>1.49*rgb.b && rgb.r>.034 && rgb.r<.58);
    bool leather=dye==24 || (id==23 && !wood);
    bool enamel=id==21 || dye==30 || (rail && !brass && !steel && !wood && !leather && !s.label && !blind);
    bool cloth=blind || (rail && s.label && !wood && !leather);
    float rough=brass ? .18 : steel ? .36 : enamel ? .24 : wood ? .37 : leather ? .49 : .76;
    if(id==5 || well>.5) rough+=.12;
    if(pixel<.028 && (wood || enamel || brass || steel)) {
        uint layer=wood ? 14 : enamel ? 12 : 10;
        float2 rate=wood ? float2(.667,1) : float2(2.);
        float2x2 grad=float2x2(sx*rate,sy*rate);
        float4 cut=wallScan(materials,uv*rate,grad,layer);
        float4 tint=wallPigment(materials,uv*rate,grad,layer);
        float fine=1-smoothstep(.007,.028,pixel);
        float weight=wood ? (s.label ? .41 : .92) : enamel ? .23 : .19;
        rgb*=max(.4,1+weight*fine*(cut.r+tint.rgb+.14*cut.g));
        float3 slope=faceGradient(cut.ba,sx,sy,dx,dy,face);
        face=normalize(face-weight*fine*slope*rsqrt(1+dot(slope,slope)));
        rough+=weight*fine*(tint.a-.11*cut.g);
    } else if(pixel<.01 && (leather || cloth || id==28)) {
        float2 fabric=dye==24 && !s.label ? s.uv : uv;
        float2 rate=leather ? float2(308,255) : float2(119,155);
        float pores=(noise(fabric*rate)-.5)*(1-smoothstep(.0015,.01,pixel));
        rgb*=1+.24*pores-.11*wet;
    } else if(leather || cloth || id==28) rgb*=1-.11*wet;
    if(edge>.001) rollEdge(face,local,float3(turnAtEdge),eye*frame);
    n=frame*face;
    direct=beam*(admission*saturate(dot(n,v.sun.xyz)));
    // Retain full precision for rays, gradients and specular exponents.
    // The reflectance and the working radiance fit in the scene format.
    half grazing=half(1-saturate(dot(eye,n)));
    half rim=grazing*grazing*grazing*grazing*grazing;
    half3 pigment=half3(rgb),fill=half3(ambient);
    half3 diffuse=pigment*(fill+half3(direct))*half(cover);
    float moisture=wet*saturate(.66+.39*n.y);
    half3 f0=brass ? mix(half3(.85h,.54h,.21h),pigment,.42h) : steel ? .12h+.38h*pigment : half3(.041h);
    float gloss=brass ? .86 : steel ? .52 : enamel ? .59 : wood ? .34 : leather ? .21 : .08;
    lampGloss=min(.94,gloss+.14*moisture);
    half3 specular=0;
    if(cloth) {
        diffuse+=sqrt(max(pigment,0.h))*fill*.23h*rim;
        if(blind) {
            float roll=1-.34*smoothstep(2.83,2.93,p.y);
            float irregular=noise(p.zy*float2(56,15))-.5;
            diffuse=(diffuse+.28h*pigment*fill)*half(roll*(1+.13*irregular));
        }
    } else {
        float3 ray=reflect(-eye,n);
        half3 fresnel=mix(f0,half3(1),rim);
        float polish=clamp(rough*(1-.32*moisture)+.16*smoothstep(.006,.048,pixel),.145,.88);
        half3 reflection=fill*half(.28+.61*smoothstep(-.28,.31,ray.y));
        float3 localRay=ray*frame;
        bool cabin=rail && inside>.48;
        bool dash=!rail && id>0 && id<28 && p.y>.68 && p.z>-.94 && p.z<1.58 &&
                  abs(p.x)<.73 && (local.z>.62 || local.y>.56 || local.x*p.x<-.29);
        if(cabin) {
            reflection=half3(saloonReflection(p,localRay,polish,night,table+16*((s.bake>>16)-1)));
        } else if(dash) {
            reflection=half3(motorInterior(localRay,night));
        } else if(polish<.55 && d<52) {
            float3 outside=reflected(s.world,ray,polish,smoothstep(-.12,.37,ray.y),v,street,float3(0));
            reflection=mix(reflection,half3(outside),half((1-smoothstep(.38,.55,polish))*(1-smoothstep(35.,52.,d))));
        }
        if(direct.r>0) {
            float sun=saturate(dot(eye+v.sun.xyz,n)*rsqrt(max(1e-6,dot(eye+v.sun.xyz,eye+v.sun.xyz))));
            float power=min(310.f,2/(polish*polish*polish));
            reflection+=half3(direct)*half((power+2)*.084*pow(sun,power));
        }
        specular=fresnel*reflection*half(1-.67*polish+.15*edge);
        diffuse*=1.h-fresnel*(brass ? .84h : steel ? .63h : .45h);
    }
    if(inside>0) {
        float r2=dot(lamp,lamp);
        float3 l=lamp*rsqrt(max(.01,r2));
        float incidence=saturate(dot(face,l));
        half3 gas=half3(smallMantle)*half(inside*(.09+1.42*night));
        diffuse+=gas*pigment*half(.074+.39*(.28+.94*incidence)/(.29+r2));
        if(incidence>0) {
            float3 halfRay=normalize(frame*l+eye+1e-7);
            float highlight=pow(saturate(dot(n,halfRay)),brass ? 94.f : wood ? 53.f : 22.f);
            specular+=gas*f0*half(gloss*highlight*incidence*2.1/(.26+r2));
        }
    }
    return mix(original,float3(diffuse+specular+half3(firelight)*(pigment+half(.21*gloss)*f0)),reach);
}
