#pragma once

// Large canvases occupy one square atlas page. Sixteen smaller
// patterns fit in the same space. Differentiate before wrapping the
// drawing so a repeated tile keeps a sharp edge as the eye passes it.
inline float4 illustration(Surface s,texture2d<half> atlas) {
    constexpr sampler paint(coord::normalized,address::clamp_to_edge,filter::linear,
                            mip_filter::linear,max_anisotropy(4));
    uint i=s.label&4095;
    bool small=s.label&0x1000;
    float scale=small ? .25f : 1.f;
    float2 origin=small ? float2(i&3,(i>>2)&3)*scale : float2(0);
    float2 uv=s.uv, dx=dfdx(uv), dy=dfdy(uv);
    float2 margin=clamp(.5*(abs(dx)+abs(dy)),small ? .75/256 : .75/1024,.48);
    if(s.label&0x4000) uv.x=fract(uv.x);
    if(s.label&0x2000) uv.y=fract(uv.y);
    uv=origin+clamp(uv,margin,1-margin)*scale;
    return float4(atlas.sample(paint,uv,gradient2d(dx*scale,dy*scale)));
}

inline float3 lettering(Surface s,constant View& v,texture2d<half> signs) {
    if(s.label&0x8000) {
        float4 paint=illustration(s,signs);
        if(paint.a<.38) discard_fragment();
        return paint.rgb*float3(s.tint);
    }
    constexpr sampler ink(coord::normalized,address::clamp_to_edge,filter::linear,mip_filter::linear);
    uint cols=uint(v.labels.x), rows=uint(v.labels.y);
    uint i=s.label-1;
    float2 uv=float2(i%cols,(i/cols)%rows);
    float2 margin=.75/v.labels.zw;
    uv+=clamp(float2(s.uv.x,1-s.uv.y),margin,1-margin);
    half4 texel=signs.sample(ink,uv/v.labels.xy,bias(-.45));
    if(texel.a<.38h) discard_fragment();
    return float3(texel.rgb);
}

// The negative U interval in windowShapes marks leaded stone lights.
// Each light contains three rectangular quarries across. Integrate a
// periodic strip across the full pixel, even when it covers several bars.
inline float2 leadIntegral(float2 p,float2 span) {
    float2 q=p+.5f*span;
    return floor(q)*span+min(fract(q),span);
}

inline float leadCoverage(float2 pane,float2x2 chart,float2x2 plane) {
    float2 a=chart[0]*float2(-3,1), b=chart[1]*float2(-3,1);
    float2 width=max(float2(.0002),abs(a)+abs(b));
    // Invert the local Jacobian. The two axes seldom have the same
    // pitch, especially on a lancet viewed along a range.
    float det=plane[0].x*plane[1].y-plane[0].y*plane[1].x;
    float2 x=a*plane[1].y-b*plane[0].y;
    float2 y=b*plane[0].x-a*plane[1].x;
    float2 span=min(float2(.4f),.014f*sqrt(x*x+y*y)/max(1.e-12f,abs(det)));
    float2 centre=fract(pane);
    float2 bars=saturate((leadIntegral(centre+.5f*width,span)-leadIntegral(centre-.5f*width,span))/width);
    return bars.x+(1-bars.x)*bars.y;
}

// The reflected street stores radiance and metres from the probe. Use the
// same occupant and fixture assignments on both sides of the road.
fragment half4 opposite(Surface s [[stage_in]], constant View& v [[buffer(0)]],
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                        texture2d_array<half> moments [[texture(24)]],
#endif
                        depth2d<float> shadow [[texture(0)]], texture2d<half> signs [[texture(1)]],
                        texture2d_array<half> materials [[texture(2)]],
                        texture2d_array<half> plants [[texture(5)]], device const float4* lamps [[buffer(7)]],
                        device const ushort *heights [[buffer(3)]],device const uint *streetPages [[buffer(8)]],
                        texture3d<float> lightField [[texture(8)]],
                        depth2d<float> roof [[texture(10)]],depth2d<float> lamplight [[texture(14)]]) {
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    if(dot(v.clipPlane,float4(s.world,1))<.012f) discard_fragment();
#endif
    float3 n=normalize(s.normal);
    float3 p=s.world, delta=p-v.eye.xyz;
    if(dot(n,delta)>0) n=-n;
    float night=v.lightRight.w, snow=v.weather.z==6 ? v.climate.y : 0;
    if(s.kind==9) {
        float3 ray=normalize(delta);
        float3 sky=clearSky(reflect(ray,float3(0,1,0)),v);
        float3 water=mix(float3(.028,.076,.055)*(1-.97*night),sky,.021+.979*pow(1-abs(ray.y),5.));
        return half4(half3(water),half(length(delta)));
    }
    float3 rgb=float3(s.tint);
    bool glass=s.kind==6 || s.kind==25 || s.kind==26;
    float lead=0;
    if(s.kind==6) {
        rgb=float3(.044,.074,.113);
        if(s.uv.x<0) {
            float3 side=normalize(float3(n.z,0,-n.x)+float3(1e-8f,0,0));
            float3 dx=dfdx(p), dy=dfdy(p);
            float2x2 plane=float2x2(dot(dx,side),dx.y,dot(dy,side),dy.y);
            lead=leadCoverage(float2((-1-s.uv.x)*3,s.uv.y),float2x2(dfdx(s.uv),dfdy(s.uv)),plane);
        }
    }
    else if(glass) rgb*=s.label ? illustration(s,signs).rgb : float3(1);
    else if(s.kind==8) {
        uint finish=uint(s.tint.x);
        float breadth=fract(float(s.tint.x))*64;
        float bed=finish==3 ? .995 : finish==5 ? 1.1 : min(1.78,.175*breadth);
        uint sheet=finish==0 ? 0 : finish==2 ? 2 : 1;
        if(finish>=3 && abs(s.uv.y)>bed) sheet=finish==4 ? 2 : 0;
        float2 uv=sheet==1 ? s.uv.yx*.25 : p.xz*(sheet==2 ? .311 : .25);
        constexpr sampler road(coord::normalized,address::repeat,filter::linear,mip_filter::linear);
        float4 surface=float4(materials.sample(road,uv*(512./materials.get_width()),roadBase+sheet));
        rgb=surface.rgb*(.81+.18*surface.a);
    }
    else if(s.kind==7 && s.label) rgb*=float3(plantSample(plants,s.label,s.uv,s.bake).rgb);
    else if(s.label && !(s.bake&0x800000u)) rgb=lettering(s,v,signs);
    float h=p.y-elevation(p.xz,v,heights);
    float3 axis=n;
    float shade=0;
    uint tag=finishIndex(s.kind);
    float wet=v.weather.z==4 || v.weather.z==5 ? v.climate.y : 0;
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    // Use the same metre charts on both sides of the window. Derive
    // gradients in the mirror's own projection so that courses keep
    // their pitch as the visible portion of the shopfront narrows.
    float d=max(.01f,length(delta));
    float3 dx=dfdx(p),dy=dfdy(p);
    float roughness=.78f,subpixelVariance=0;
    bool wall=(s.kind>=1 && s.kind<=4) || (s.kind>=12 && s.kind<=14);
    if(wall && abs(n.y)<.23f && h>-.1f) {
        float3 along=normalize(float3(n.z,0,-n.x));
        float2 plane(dot(p,along),p.y);
        float2x2 grad(dot(dx,along),dx.y,dot(dy,along),dy.y);
        masonryFinish(rgb,n,along,plane,grad,s.kind,d,h,materials,s.bake,delta/d,roughness,
                      v.skyLight.beam.r>0 ? v.sun.xyz : float3(0),shade,moments,subpixelVariance);
    } else if(s.kind==5 && n.y>.92f) {
        pavingFinish(rgb,n,roughness,p.xz,float2x2(dx.xz,dy.xz),s.uv,1-smoothstep(25.f,82.f,d),
                     -delta/d,materials,true,float2x2(dfdx(s.uv),dfdy(s.uv)));
    } else if(scannedFitting(tag)) {
        roughness=substrate[tag].x;
        fittingFinish(rgb,n,roughness,p,dx,dy,-delta/d,tag,materials,moments,subpixelVariance);
    } else if(tag==27) {
        roughness=substrate[tag].x;
        leafFinish(rgb,n,roughness,p,abs(dx)+abs(dy),materials);
    } else if(tag==29) {
        endGrainFinish(rgb,s.uv,dfdx(s.uv),dfdy(s.uv),1-smoothstep(25.f,82.f,d),materials);
    } else if((tag>=17 && tag<=19) || tag==28 || tag==25) {
        float reach=1-smoothstep(25.f,82.f,d);
        if(tag==25 && !(s.bake&boxChart))
            cutFinish(rgb,n,roughness,p,abs(dx)+abs(dy),h,tag,s.bake,reach,-delta/d,materials);
        else {
            float2 uv=s.uv;
            if(s.bake&boxChart) uv+=float2(1.49,.69)*(float((s.bake>>8)&32767)/32768.);
            timberFinish(rgb,n,roughness,uv,dfdx(uv),dfdy(uv),dx,dy,tag==25 ? 28u : tag,
                         reach,-delta/d,0.f,materials);
        }
    }
#endif
    float3 beam;
    float3 ambient=daylight(n,v.skyLight,beam);
    beam*=cloudTransmission(p,v);
    float3 skyline;
    float vault=1;
    ambient=streetIrradiance(float3(p.x,h,p.z),axis,n,ambient,beam,snow,skyline,vault,
                             v.sun.xyz,streetPages,lightField,true,v.skyLight);
    float open=snowExposure(p+axis*.17f,v.roofOrigin.xyz,roof);
    ambient*=1-(1-open)*(.24f+.38f*saturate(n.y))*vault;
    float incidence=dot(n,v.sun.xyz);
    float lit=saturate(incidence)+(tag==27 ? .092f*open*saturate(-incidence) : 0.f);
    if(lit>0) lit*=shadowAt(p,axis,v,shadow)*(1-.87f*shade);
    if(s.kind!=11 && !glass) {
        rgb*=1-wet*open*(.1f+.34f*rainUptake(s.kind,tag,.5f));
        rgb=mix(rgb,float3(.825,.862,.917),snow*open*smoothstep(.45,.93,n.y)*(s.kind==8 ? .68 : .93));
    }
    float3 c=rgb*(ambient+beam*lit);
    float gloss=fixtureGloss(tag);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    if(scannedFitting(tag)) gloss=fittingGloss(tag,sqrt(sqrt(powr(roughness,4.f)+.5f*subpixelVariance)));
#endif
    float3 indirect=rgb*ambient;
    if(s.kind==11) {
        float3 nx=dfdx(n),ny=dfdy(n);
        float variance=min(.12f,.16f*(dot(nx,nx)+dot(ny,ny)));
        c=tailoring(s,rgb,c,n,-normalize(delta),wet,
                    ambient,beam*lit,v.sun.xyz,length(fwidth(s.world)),variance,gloss,indirect);
    }
    if(glass) {
        float3 back=reflect(normalize(delta),n);
        c+=clearSky(back,v)*(.088*smoothstep(.04,.68,back.y));
    }
    if(night>0) {
        if(s.kind==6) c+=roomRadiance(float(s.bake>>18)/1024.,((s.bake>>7)&2047)==0,night,lampGain(v),lamps)*.65;
        else if(glass) c+=rgb*float3(.68,.5,.33)*lampGain(v);
        else c+=eveningLight(p,n,-normalize(delta),rgb,gloss,s.kind==0 ? s.bake>>24 : 0,night,lampGain(v),lamps,v.roofOrigin.xyz,roof,
                             v.lantern.w,lamplight,indirect);
    }
    if(lead>0) c=mix(c,float3(.042,.045,.048)*(ambient+beam*lit),lead);
    return half4(half3(c),half(length(delta)));
}

inline float3 reflectionSky(float3 ray,float roughness,float sky,constant View& v) {
    float3 ground=v.skyLight.ground;
    if(sky<=0) return ground;
    float3 environment=mix(ground,clearSky(ray,v),sky*smoothstep(-.18,.09,ray.y));
    if(v.weather.w>0 && v.sun.w==5 && v.weather.z!=5 && ray.y>0)
        environment+=aurora(ray,v.solar.w,.001f+.035f*roughness*roughness)*sky*(1-v.weather.y);
    float shine=pow(saturate(dot(ray,v.sun.xyz)),740.-610.*roughness);
    return environment+v.skyLight.beam*shine*sky*(3.4-2.3*roughness);
}

// Signed distance to the visible shell of the RGBD probe. Filter colour
// only after finding a surface. Blurring the distance at a roofline can
// otherwise put a fictitious wall halfway between the viewer and the sky.
inline float streetGap(texturecube<half> street,float3 point) {
    constexpr sampler nearest(coord::normalized,filter::nearest);
    float radius=length(point);
    if(radius<.05f) return 60.f;
    float depth=float(street.sample(nearest,point,level(0)).a);
    return depth>.04f ? depth-radius : 60.f;
}

inline float4 paneHit(float3 offset,float3 ray,float roughness,float weight,
                      texturecube<half> street,thread float& limit) {
    // Follow the reflected ray from the glass, independently of the
    // cubemap axis beneath it. Find the first free-to-occupied crossing.
    // The visibility test skips the reverse of the window's own reveal.
    float low=0,high=0,nearGap=0,farGap=0;
    float run=.16f;
    for(int i=0;i<11;i++) {
        float gap=streetGap(street,offset+ray*run);
        if(gap>0) {
            low=run;
            nearGap=gap;
        } else if(low>0) {
            high=run;
            farGap=gap;
            break;
        }
        if(run>=60) break;
        run=min(60.f,run*1.6f+.35f);
    }
    constexpr sampler tap(coord::normalized,filter::linear,mip_filter::linear);
    if(high==0) {
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
        // The capture includes cloud and atmospheric scattering at
        // infinite distance. Sample it without any parallax displacement.
        if(ray.y>0 && street.sample(tap,ray,level(0)).a==0.h)
            return float4(float3(street.sample(tap,ray,level(roughness*3)).rgb),weight);
#endif
        return 0;
    }
    // A bounded secant search converges quickly on an oblique plane.
    // Keep the best residual when a jump in recorded depth cuts the ray.
    float best=abs(farGap),span=high;
    for(int i=0;i<5 && best>.006f;i++) {
        float fraction=clamp(nearGap/(nearGap-farGap),.12f,.88f);
        float t=mix(low,high,fraction);
        float gap=streetGap(street,offset+ray*t);
        if(abs(gap)<best) { best=abs(gap); span=t; }
        if(gap>0) { low=t; nearGap=gap; }
        else { high=t; farGap=gap; }
    }
    float3 track=offset+ray*span;
    float distance=max(.05f,length(track));
    float cone=.24f*roughness*roughness*float(street.get_width());
    float lod=log2(max(1.f,cone*clamp(span/distance,.5f,3.f)));
    float error=best/(.04f+.009f*distance);
    float confidence=weight*(1-smoothstep(1.f,5.f,error));
    if(confidence<=0) return 0;
    limit=span;
    return float4(float3(street.sample(tap,track,level(lod)).rgb),confidence);
}

inline float4 probeHit(float3 p,float3 ray,float roughness,float4 probe,
                       texturecube<half> street,bool pane,thread float& limit) {
    float3 offset=p-probe.xyz;
    float range2=dot(offset,offset);
    if(probe.w==0 || range2>=42*42) return 0;
    float range=sqrt(range2);
    if(pane) return paneHit(offset,ray,roughness,1-smoothstep(28.f,42.f,range),street,limit);
    constexpr sampler tap(coord::normalized,filter::linear,mip_filter::linear);
    float lod=roughness*3.3+log2(float(street.get_width())/256.)*smoothstep(.12,.3,roughness);
    // A broad return from a puddle or varnish needs only the two
    // intersections with the radial depth sphere.
    float t=dot(offset,ray);
    float perpendicular=max(0.,range2-t*t);
    float radius=street.sample(tap,ray,level(lod)).a;
    float r2=radius*radius-perpendicular;
    float span=sqrt(max(0.,r2))-t;
    if(r2<=0 || span<.3) span=14.;
    float3 track=offset+ray*span;
    float4 sample=float4(street.sample(tap,track,level(lod)));
    float rNext=sample.a*sample.a-perpendicular;
    float next=sqrt(max(0.,rNext))-t;
    if(rNext<=0 || next<.3) next=14.;
    // Both empty or obscured probes address exactly the same point.
    if(next!=span) {
        track=offset+ray*next;
        sample=float4(street.sample(tap,track,level(lod)));
    }
    float weight=(1-smoothstep(23.,42.,range))*smoothstep(.15,1.,sample.a);
    float error=abs(length(track)-sample.a);
    weight*=1-.69*smoothstep(1.6,4.+.31*sample.a,error);
    return float4(sample.rgb,weight);
}

// Reproject from both capture centres independently. Blending directions
// or depth before this step makes the street slide as each cube arrives.
inline float4 streetHit(float3 p,float3 ray,float roughness,constant View& v,
                        StreetView street,float3 paneNormal) {
    float limit=60;
    bool pane=dot(paneNormal,paneNormal)>.5f;
    float4 hit=probeHit(p,ray,roughness,v.probe,street.street,pane,limit);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    // During an aurora use the live sky for rays that missed the street.
    // A cached probe would freeze the curtains when the viewer stops.
    bool liveSky=pane && v.weather.w>0 && v.sun.w==5 && v.weather.z!=5;
    if(liveSky && limit==60) hit=0;
    float3 limits=float3(limit,60,0);
    if(v.priorProbe.w>0) {
        float oldLimit=60;
        float4 old=probeHit(p,ray,roughness,v.priorProbe,street.previous,pane,oldLimit);
        if(liveSky && oldLimit==60) old=0;
        float2 weights=float2(hit.a,old.a)*float2(1-v.priorProbe.w,v.priorProbe.w);
        float confidence=weights.x+weights.y;
        limits.yz=float2(oldLimit,weights.y/max(.0001f,confidence));
        hit=float4((hit.rgb*weights.x+old.rgb*weights.y)/max(.0001f,confidence),confidence);
    }
    if(pane && abs(paneNormal.y)<.35f)
        hit=movingImage(p,ray,paneNormal,v,street.walkers,hit,limits,roughness);
#endif
    return hit;
}

inline float3 reflected(float3 p,float3 ray,float roughness,float sky,constant View& v,
                        StreetView street,float3 paneNormal=float3(0)) {
    float4 hit=streetHit(p,ray,roughness,v,street,paneNormal);
    if(hit.a>=1) return hit.rgb;
    return mix(reflectionSky(ray,roughness,sky,v),hit.rgb,hit.a);
}

// Small beads of water refract a different strip of the frontage. Their
// footprint fades to an even film before individual drops alias in motion.
inline float2 wetGlass(float2 plane,float pixel) {
    if(pixel>.012) return 0;
    float2 tile=plane*float2(22,16);
    float2 id=floor(tile);
    float seed=hash(id);
    float2 local=fract(tile)-.2-.6*float2(fract(seed*11.3),fract(seed*17.7));
    float radius=.03+.102*seed;
    float bead=1-smoothstep(radius*.62,radius+.02,length(local));
    float trail=(1-smoothstep(0.,.033,abs(local.x)))*smoothstep(.06,.18,local.y)*(1-smoothstep(.18,.31,local.y));
    return local*(bead+.42*trail)*(1-smoothstep(.002,.012,pixel));
}

// Unpolarised Fresnel, with repeated returns from the inside of the
// sheet. A thick shop plate absorbs more red and blue at a raking angle.
struct Sheet {
    float3 transmission,reflection,shift;
};
inline Sheet windowGlass(float3 ray,float3 n,float thickness) {
    float cosine=saturate(-dot(n,ray));
    float inside=sqrt(1-(1-cosine*cosine)/(1.52*1.52));
    float rs=(cosine-1.52*inside)/(cosine+1.52*inside);
    float rp=(inside-1.52*cosine)/(inside+1.52*cosine);
    float r=.5*(rs*rs+rp*rp);
    float path=thickness/inside;
    float3 filter=exp(-path*float3(4.3,1.25,3.6));
    float3 bounce=r*filter;
    float3 transmit=(1-r)*(1-r)*filter/(1-bounce*bounce);
    return {transmit,r+bounce*transmit,(ray+cosine*n)*(path/1.52)};
}

// At a grazing angle a warped sheet would hide its own far-facing
// facets. Keep the reflected direction on the exterior of the opening.
inline float3 paneNormal(float3 n,float3 ray,float3 side,float2 slope) {
    float3 bend=side*slope.x+float3(0,slope.y,0);
    bend-=n*dot(n,bend);
    float cosine=saturate(-dot(n,ray));
    float projected=max(0.f,dot(ray,bend));
    return normalize(n+bend*(cosine/max(.0001f,cosine+2.1f*projected)));
}

// A thin deposit of street dust and soot. Long rain tracks cut through
// the broader rubbed patches. The scan's mip chain integrates the fine
// grit, leaving just the mean loss and dirt against the rebate at range.
inline float glassDeposit(float2 plane,float2x2 grad,float edge,float rain,
                          texture2d_array<half> materials) {
    float2 wash=wallScan(materials,plane*.37f,grad*.37f,0).rg;
    float2 rate(.91f,.093f);
    float2 trail=wallScan(materials,plane*rate,scanAxes(rate)*grad,0).rg;
    float dust=.028f+.032f*edge+.047f*wash.x+.026f*wash.y+.043f*trail.x+.024f*trail.y;
    float rinsed=rain*smoothstep(-.23f,.19f,trail.x+.41f*wash.x);
    return clamp(dust*(1-.55f*rinsed),.004f,.096f);
}

inline float3 glazing(Surface s,float3 n,float3 side,float3 ray,float d,float width,float3 ambient,
                      texture2d_array<half> materials,constant View& v,StreetView street,
                      float3 skyline,float h,texture3d<float> lightField,device const float4* lamps,
                      float2x2 chart,float2x2 metric,float3 direct) {
    float2 plane(dot(s.world,side),s.world.y);
    float night=v.lightRight.w;
    float clarity=(1-smoothstep(21.,78.,d))*(1-smoothstep(.037,.104,width));
    uint key=(s.bake>>7)&2047;
    float power=float(s.bake>>18)/1024.;
    float2 pane=s.uv;
    bool leaded=pane.x<0;
    if(leaded) pane.x=(-1-pane.x)*3;
    float2 edge=.5-abs(fract(pane)-.5);
    float bar=leaded ? leadCoverage(pane,chart,metric) : 0;
    float3 lead=float3(.048,.051,.054)*(ambient+direct);
    if(bar>=.999f) return lead;
    float3 normal=n;
    float cut=.5, dust=.028f;
    float rim=1-smoothstep(0.f,.084f,min(edge.x,edge.y));
    if(clarity>0) {
        // Independent pieces retain a small setting angle. The drawn
        // wave is continuous over the sheet so that crossing a glazing
        // bar cannot displace the whole reflected frontage.
        cut=hash(floor(pane)+float(key));
        float2 tilt=float2(cut,fract(cut*13.73))-.5;
        float2 q=plane+float2(.13*key,.31*key);
        float draw=noise(q*float2(9,1.15))-.5;
        float bow=noise(q*float2(2.7,2.1))-.5;
        float2 slope=(float2(draw+.54*bow,bow)*float2(.009,.006)+tilt*(leaded ? .012 : .005))*clarity;
        float rain=(v.weather.z==4 || v.weather.z==5) ? v.climate.y : 0;
        if(rain>0) slope+=rain*wetGlass(plane,width);
        normal=paneNormal(n,ray,side,slope);
        dust=mix(dust,glassDeposit(plane,metric,rim,rain,materials),clarity);
    }
    Sheet sheet=windowGlass(ray,normal,.0026);
    float3 mirror=reflect(ray,normal);
    float blur=.09+1.35*dust+.22*(1-clarity);
    float4 hit=streetHit(s.world+sheet.shift,mirror,blur,v,street,n);
    float3 reflection=hit.rgb;
    if(hit.a<1) {
        float sky=1-skylineMask(skyline,mirror,h,.11,lightField);
        reflection=mix(reflectionSky(mirror,blur,sky,v),hit.rgb,hit.a);
    }
    float3 lamp=night>0 && power>0 ? roomRadiance(power,key==0,night,lampGain(v),lamps) : float3(0);
    float3 room=float3(.021,.023,.026);
    float cosine=saturate(-dot(ray,n));
    if(clarity>0 && cosine>.015 && abs(n.y)<.15) {
        float2 start=float2(s.tint.xy)+float2(dot(sheet.shift,side),sheet.shift.y);
        if(dot(n,s.normal)<0) start.x=-start.x;
        float3 direction(dot(ray,side),ray.y,max(.04,cosine));
        float3 decor=interior(start,direction,key,width,night,lamp.r>0 ? night : 0.,materials);
        room=mix(room,decor*(.081+.24*ambient),clarity);
        lamp*=mix(float3(1),.07+2.45*decor,clarity);
    }
    // An unlit room borrows light through its window. Keep the lamp
    // and the reflection independent of the light reaching the room.
    room*=min(1.f,4.f*ambient);
    float3 result=(room+lamp)*sheet.transmission*(1-dust)+reflection*sheet.reflection*(1-4*dust);
    result+=dust*float3(.12,.104,.083)*ambient;
    result*=mix(float3(.88,1.,.97),float3(1.04,1.01,.94),cut);
    result*=1-.21*clarity*rim;
    return mix(result,lead,bar);
}

// Traced chapel windows have their own painted lights and came geometry.
// Preserve those colours through the daylight sheen and lamplit evening.
inline float3 paintedLights(Surface s,float3 n,float3 ray,float3 ambient,float3 direct,
                            constant View& v,StreetView street,texture2d<half> art) {
    float3 tint=float3(s.tint);
    if(s.label) tint*=illustration(s,art).rgb;
    float cosine=saturate(-dot(ray,n));
    float3 direction=reflect(ray,n);
    float3 light=reflected(s.world,direction,.125,smoothstep(-.08,.17,direction.y),v,street,n);
    float sheen=(.26+.43*pow(1-cosine,4.))*(s.label ? .44 : 1.);
    float3 colour=mix(tint*(.23*ambient+.14*direct),light,sheen);
    float3 enamel=s.kind==26 ? float3(1,.83,.58)*dot(tint,float3(.28,.56,.16)) : tint;
    float3 lamp=enamel*float3(1.84,1.31,.93)*(.48+.52*cosine)*.52;
    return mix(colour,light*sheen,v.lightRight.w)+lamp*lampGain(v);
}

// Transparent plate over the modelled stock. Blend using the transmitted
// share and compensate the reflected colour for source-alpha blending.
// Both plate passes have read-only depth. Reject panes behind the body
// and its passengers before evaluating glass, even with backface discard.
[[early_fragment_tests]]
fragment SceneLight shopPlate(Surface s [[stage_in]],constant View& v [[buffer(0)]],
                         depth2d<float> shadow [[texture(0)]],texture2d_array<half> materials [[texture(2)]],
                         depth2d<float> overhead [[texture(10)]],device const ushort *heights [[buffer(3)]],
                         texturecube<half> sharp [[texture(3)]],
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                         texturecube<half> previous [[texture(20)]],texture2d_array<half> walkers [[texture(21)]],
#endif
                         texture2d_array<half> plants [[texture(5)]],texture2d_array<half> fabrics [[texture(12)]],
                         device const FabricRect *atlas [[buffer(12)]],
                         device const float *trainLights [[buffer(13)]],
                         constant float4 &rotation [[buffer(15)]]) {
    if(s.kind==16) {
        half4 ink=plants.sample(plantFilter,s.uv,s.label-1);
        return sceneLight(half4(ink.rgb*s.tint*half(.38*(1-.88*v.lightRight.w)),ink.a),0);
    }
    float3 ray=normalize(s.world-v.eye.xyz), n=normalize(s.normal);
    bool coach=s.kind==11 && (s.bake>>16)!=0;
    if(dot(ray,n)>0) {
        // Each coach light is a solid box. windowGlass already includes
        // both air/glass interfaces. Drawing the back repeats the sheet.
        // Motor windscreens are single sheets visible from either side.
        if(coach) discard_fragment();
        n=-n;
    }
    // Printed translucent details share the blending pass, but have
    // neither a glass-air interface nor a specular image.
    float opacity=float(s.bake&127)/127.;
    if(s.kind==11 && opacity>.5) {
        half4 paint=s.label ? fabricSample(s,fabrics,atlas) : half4(1);
        return sceneLight(half4(s.tint*paint.rgb,half(opacity)*paint.a),0);
    }
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    StreetView street{sharp,previous,walkers};
#else
    StreetView street{sharp};
#endif
    float3 normal=n;
    float width=max(.0001,length(fwidth(s.kind==11 ? s.local : s.world)));
    if(abs(n.y)<.35 && width<.12) {
        float3 side=normalize(float3(n.z,0,-n.x));
        float2 plane(dot(side,s.world),s.world.y);
        if(s.kind==11) plane=float2(s.local.z+.71*s.local.x,s.local.y);
        // Polished plate spans the full display. There is a shallow bow
        // over that width but no separate tilt at each item on the shelf.
        float2 bow=float2(noise(plane*float2(1.32,.89)),noise(plane*.81+35))-.5;
        float2 slope=bow*.008*(1-smoothstep(.04,.12,width));
        bool exposed=!coach || abs(s.local.x)>1.235;
        if(exposed && (v.weather.z==4 || v.weather.z==5)) slope+=v.climate.y*wetGlass(plane,width);
        normal=paneNormal(n,ray,side,slope);
    }
    Sheet sheet=windowGlass(ray,normal,coach ? .0038 : .00635);
    float3 direction=reflect(ray,normal);
    if(s.kind==11) {
        half4 paint=s.label ? fabricSample(s,fabrics,atlas) : half4(1);
        float alpha=opacity*float(paint.a);
        float3 tint=float3(s.tint*paint.rgb);
        float3x3 frame=carriageFrame(rotation);
        float3 local=n*frame,localRay=direction*frame;
        float3 mirror;
        if(coach) {
            device const float *lamps=trainLights+16*((s.bake>>16)-1);
            float end=s.local.z-lamps[8];
            bool side=abs(s.local.x)>1.16 || (s.local.y>3.44 && abs(s.local.x)>.46);
            bool outside=(side && local.x*sign(s.local.x)>.65) ||
                         (abs(end)>lamps[9]-.29 && local.z*sign(end)>.65);
            // An interior partition or a closed blind cannot mirror the
            // station through the wall of the train. The view out of the
            // droplight is supplied by transmission through the real scene.
            if(outside) mirror=reflected(s.world+sheet.shift,direction,.098,smoothstep(-.06,.3,direction.y),v,street,n);
            else mirror=saloonReflection(s.local,localRay,.072,v.lightRight.w,lamps);
            float2 rebate=.5-abs(fract(s.uv)-.5);
            float edge=s.label ? 1-smoothstep(.004,.047+width,min(rebate.x,rebate.y)) : 0;
            alpha*=(outside ? 1.f : .45f)+.5*edge;
            tint*=mix(float3(1),float3(.52,.86,.69),edge);
        } else if(s.local.y>.96 && abs(local.z)>.62 && (s.local.z>.85 ? local.z<0 : local.z>0)) {
            // A driver looks through a single raked sheet. Keep the
            // reflection on the cockpit side attached to the motor.
            mirror=motorInterior(localRay,v.lightRight.w);
            alpha*=.64;
        } else {
            mirror=reflected(s.world+sheet.shift,direction,.089,smoothstep(-.06,.3,direction.y),v,street,n);
            // The raked windscreen catches the vault in its upper edge.
            // Rain leaves a thin veil between the individual beads.
            float film=(v.weather.z==4 || v.weather.z==5) ? v.climate.y : 0;
            float scatter=.18+.36*film;
            float3 sky=clearSky(normalize(direction+float3(0,.37,0)),v);
            mirror=mix(mirror,sky,scatter*smoothstep(-.38,.21,direction.y));
            alpha*=1.17+.31*film;
            tint*=1.32;
        }
        float coverage=1-dot(sheet.transmission,float3(.2126,.7152,.0722))*(1-alpha*.52);
        float3 gleam=mirror*sheet.reflection+tint*alpha*.16*(1-.9*v.lightRight.w);
        return sceneLight(half4(half3(gleam/max(.001,coverage)),half(coverage)),0);
    }
    // The shop's unbroken plate has no UV chart. Project in survey
    // metres, keeping the dirt fixed on either side of the glass. A
    // glazed door has a unit chart which turns with the actual leaf.
    bool door=s.kind==15 && any(s.uv!=0);
    float2 face=abs(n.x)>abs(n.z) ? s.world.zy : s.world.xy;
    if(abs(n.y)>.74f) face=s.world.xz;
    if(door) face=s.uv*float2(.632f,.807f);
    float2x2 grad=float2x2(dfdx(face),dfdy(face));
    float open=snowExposure(s.world+.15f*n,v.roofOrigin.xyz,overhead);
    float rain=(v.weather.z==4 || v.weather.z==5) ? v.climate.y*open : 0;
    float height=s.world.y-elevation(s.world.xz,v,heights);
    float dirt=1-smoothstep(.55f,1.13f,height);
    if(door) {
        float2 edge=min(s.uv,1-s.uv);
        dirt=1-smoothstep(.006f,.056f,min(edge.x,edge.y));
    }
    float dust=glassDeposit(face,grad,dirt,rain,materials);
    float rough=.105f+1.45f*dust+.018f*rain;
    float3 mirror=reflected(s.world+sheet.shift,direction,rough,smoothstep(-.06,.3,direction.y),v,street,n);
    // A reflected image loses contrast through the deposit on both
    // passes. Only a small part of the intercepted light scatters back.
    // Retain the transmission of the stock under the sheet.
    sheet.reflection*=1-4.5f*dust;
    sheet.transmission*=1-dust;
    float3 beam;
    float3 diffuse=daylight(normal,v.skyLight,beam)*(.46f+.54f*open);
    float nl=saturate(dot(normal,v.sun.xyz));
    if(nl>0 && beam.r>0) beam*=cloudTransmission(s.world,v)*shadowAt(s.world,n,v,shadow);
    float3 veil=dust*float3(.12,.104,.083)*(diffuse+.58f*beam*nl);
    float3 pane=mirror*sheet.reflection+veil;
    float clear=dot(sheet.transmission,float3(.2126,.7152,.0722));
    if(s.kind==24) {
        // Garden, gallery and reading-room glazing is cut around real
        // rafters and ironwork. The archive supplies its tint and opacity.
        float alpha=float(s.bake&255)/255.;
        // The greenhouse slopes catch the broad vault even when the
        // eye misses the bright reflection of the sun on their ridges.
        float3 scatter=float3(s.tint)*(.59*diffuse+.21*beam*nl);
        pane+=scatter*alpha*sheet.transmission;
        clear*=1-alpha;
    }
    return sceneLight(half4(half3(pane/(1-clear)),half(1-clear)),0);
}
