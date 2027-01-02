#pragma once

// Height-correlated Smith visibility. Alpha is the GGX slope parameter,
// the square of the perceptual roughness stored in the material sheets.
inline float smithRoot(float cosine,float a2) {
    return sqrt(a2+(1-a2)*cosine*cosine);
}

#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
// Two integrals of the visible GGX lobe. The red channel includes
// Schlick's grazing weight, green is the response of a white conductor.
// Integrate once per renderer. Heitz (2018) visible-normal sampling
// keeps grazing views well conditioned even on the first column.
kernel void integrateReflectance(texture2d<half,access::write> table [[texture(0)]],
                                 uint2 at [[thread_position_in_grid]]) {
    float2 uv=(float2(at)+.5f)/float2(table.get_width(),table.get_height());
    float nv=uv.x, a=uv.y*uv.y, a2=a*a;
    float3 eye(sqrt(1-nv*nv),0,nv);
    float3 view=normalize(float3(a*eye.x,0,nv));
    float3 side(view.z,0,-view.x);
    float root=smithRoot(nv,a2);
    float2 response=0;
    constexpr uint count=256;
    for(uint i=0;i<count;i++) {
        float r=sqrt((float(i)+.5f)/float(count));
        float angle=2*M_PI_F*float(reverse_bits(i))*0x1p-32f;
        float x=r*cos(angle), y=r*sin(angle);
        y=mix(sqrt(max(0.f,1-x*x)),y,.5f+.5f*view.z);
        float3 h=view*sqrt(max(0.f,1-x*x-y*y))+float3(0,x,0)-y*side;
        h=normalize(float3(a*h.xy,max(0.f,h.z)));
        float vh=saturate(dot(eye,h)), nl=2*vh*h.z-nv;
        if(nl<=0) continue;
        // Sampling visible normals divides out G1(V) from G2(V,L).
        float weight=nl*(nv+root)/(nl*root+nv*smithRoot(nl,a2));
        response+=weight*float2(schlickWeight(vh),1);
    }
    table.write(half4(half2(response/float(count)),0,0),at);
}

// Match the six right/up frames used by Mirrors.update. Convolve the
// completed street survey, including sky between roofs. The ordinary
// mip chain remains available for the distance tests on individual panes.
inline float3 cubeRay(float2 q,uint face) {
    switch(face) {
        case 0: return float3(1,-q.y,-q.x);
        case 1: return float3(-1,-q.y,q.x);
        case 2: return float3(q.x,1,q.y);
        case 3: return float3(q.x,-1,-q.y);
        case 4: return float3(q.x,-q.y,1);
        default:return float3(-q.x,-q.y,-1);
    }
}

kernel void filterStreet(texturecube<half> source [[texture(0)]],
                         texturecube<half,access::write> filtered [[texture(1)]],
                         constant uint& mip [[buffer(0)]],uint3 at [[thread_position_in_grid]]) {
    uint width=filtered.get_width(mip);
    if(any(at.xy>=width)) return;
    float3 n=normalize(cubeRay(2*(float2(at.xy)+.5f)/float(width)-1,at.z));
    float3 tangent=normalize(cross(abs(n.y)<.999f ? float3(0,1,0) : float3(1,0,0),n));
    float3 bitangent=cross(n,tangent);
    float rough=float(mip+1)/float(filtered.get_num_mip_levels());
    float a=rough*rough, a2=a*a;
    float side=float(source.get_width());
    uint count=16u<<min(mip,3u);
    float4 sum=0;
    constexpr sampler tap(coord::normalized,filter::linear,mip_filter::linear);
    for(uint i=0;i<count;i++) {
        float t=(float(i)+.5f)/float(count);
        float nh2=(1-t)/(1+(a2-1)*t);
        float nl=2*nh2-1;
        if(nl<=0) break;
        float angle=2*M_PI_F*float(reverse_bits(i))*0x1p-32f;
        float3 l=n*nl+sqrt(max(0.f,1-nl*nl))*(tangent*cos(angle)+bitangent*sin(angle));
        // With V=N the light direction PDF is D/4. Match each sample's
        // solid angle to the source texel area to suppress isolated sparks.
        float denom=1+(a2-1)*nh2;
        float lod=.5f*log2(6*side*side*denom*denom/(a2*float(count)));
        sum+=float4(float3(source.sample(tap,l,level(lod)).rgb),1)*nl;
    }
    filtered.write(half4(sum/sum.w),at.xy,at.z,mip);
}
#endif

// Preserve the share of diffuse skylight separately through the static
// cache and the actor pass. Direct illumination, room emission and sharp
// reflections should not go dark when a neighbour covers part of the sky.
inline half ambientShare(float3 diffuse,float3 colour) {
    constexpr float3 luma(.2126,.7152,.0722);
    return half(saturate(dot(luma,diffuse)/max(1.e-6f,dot(luma,colour))));
}

struct FinishLight {
    float3 indirect, direct, reflected;
    float gloss;
};

#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
struct ProbeLight {
    float3 diffuse, specular;
    float local;
};

// Apply the displacement at each capture centre before blending. This
// keeps wet highlights and the broader masonry response in step with glass.
inline ProbeLight probeLight(float3 p,float3 n,float3 ray,float a,float rough,float open,
                             float3 ambient,float3 centre,texturecube<half> environment,texturecube<half> street) {
    constexpr sampler filteredTap(coord::normalized,filter::linear,mip_filter::linear);
    float3 incident=ambient;
    float3 offset=p-centre;
    float range=length(offset);
    float local=(1-smoothstep(5.f,23.f,range));
    // At alpha=1 the GGX convolution reduces to a cosine-weighted
    // hemisphere. Use it only near the probe, with the receiver's own
    // shelter and colour bounds to prevent light crossing a party wall.
    float last=float(environment.get_num_mip_levels()-1);
    if(local>0) {
        if(range<7.f) {
            float3 bounce=float3(environment.sample(filteredTap,n,level(last)).rgb);
            float weight=.34f*open*(1-smoothstep(1.f,7.f,range));
            ambient=mix(ambient,clamp(bounce,.36f*ambient,ambient*2.1f),weight);
        }
        // Correct compact highlights for the displacement between the
        // eye probe and the receiver. Broad lobes converge on the normal.
        float3 direction=mix(ray,n,a*(1-sqrt(1-a)));
        if(rough<.56f) {
            float radius=street.sample(filteredTap,ray,level(3)).a;
            float along=dot(offset,ray);
            float run=sqrt(max(0.f,radius*radius-dot(offset,offset)+along*along))-along;
            float3 target=offset+ray*max(.25f,run);
            float weight=smoothstep(.25f,1.25f,run)*(1-smoothstep(.32f,.56f,rough));
            direction=mix(direction,target*rsqrt(max(1.e-6f,dot(target,target))),weight);
        }
        float3 sample=float3(environment.sample(filteredTap,direction,level(rough*(last+1)-1)).rgb);
        incident=mix(ambient,sample,local*(.41f+.59f*open));
    }
    return {ambient,incident,local};
}
#endif

inline FinishLight lightFinish(float3 rgb,float3 n,float3 eye,float3 p,float3 ambient,
                               float3 sunLight,float nl,float roughness,float variance,
                               float wet,float snow,float open,uint tag,constant View& v,
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                               texture2d<half> response,texturecube<half> environment,
                               texturecube<half> street,texturecube<half> previousEnvironment,texturecube<half> previous,
#endif
                               float3 skyline,float h,texture3d<float> lightField) {
    // Oxidised iron and lead retain a diffuse patina. Snow replaces
    // the exposed metal, including its reflected colour.
    bool brass=tag==5 || tag==20;
    float metal=(brass ? .88f : tag==3 ? .38f : tag==6 || tag==15 ? .32f : 0.f)*(1-snow);
    float3 conductor=brass ? mix(float3(.88,.56,.215),saturate(rgb),.32f) : float3(.35,.365,.392);
    float3 f0=mix(float3(.04f-.019f*wet-.018f*snow),conductor,metal);
    float r=clamp(mix(roughness*(1-.28f*wet),.9f,snow),.17f,1.f);
    float a2=min(1.f,r*r*r*r+variance);
    float a=sqrt(a2), rough=sqrt(a);
    // On an open, granular surface most of the broad return is already
    // in the diffuse pigment. Only the smooth fraction carries an image
    // of the street. Water, enamel and metal retain their own interface.
    bool sealed=tag==21 || tag==25 || tag==26 || tag==28;
    float coat=metal>0 || sealed ? 1.f : 1-(1-wet)*smoothstep(.38f,.83f,rough);
    float nv=clamp(dot(n,eye),.005f,1.f);
    float3 energy=1;
    float3 ray=reflect(-eye,n);
    float3 incident=ambient;
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    constexpr sampler linearTap(coord::normalized,address::clamp_to_edge,filter::linear);
    float2 dfg=float2(response.sample(linearTap,float2(nv,rough),level(0)).rg);
    energy+=f0*(1.f/max(.25f,dfg.y)-1.f);
    float3 reflectance=saturate(mix(float3(dfg.x),float3(dfg.y),f0)*energy);
    ProbeLight field={ambient,ambient,0};
    if(v.probe.w>0)
        field=probeLight(p,n,ray,a,rough,open,ambient,v.probe.xyz,environment,street);
    if(v.priorProbe.w>0 && (field.local>0 || dot(p-v.priorProbe.xyz,p-v.priorProbe.xyz)<23.f*23.f)) {
        ProbeLight old=probeLight(p,n,ray,a,rough,open,ambient,v.priorProbe.xyz,previousEnvironment,previous);
        field.diffuse=mix(field.diffuse,old.diffuse,v.priorProbe.w);
        field.specular=mix(field.specular,old.specular,v.priorProbe.w);
        field.local=mix(field.local,old.local,v.priorProbe.w);
    }
    float local=field.local;
    ambient=field.diffuse;
    incident=field.specular;
#else
    float local=0;
    float3 reflectance=mix(f0,max(f0,float3(1-rough)),schlickWeight(nv))*(1-.38f*a);
#endif
    if(local<1 && a<.62f && ray.y>-.15f) {
        float sky=open*smoothstep(-.15f,.16f+a,ray.y)*(1-skylineMask(skyline,ray,h,.09f+.48f*a,lightField));
        incident+=sky*(1-local)*(1-smoothstep(.08f,.62f,a))*(clearSky(ray,v)-ambient);
    }
    reflectance*=coat;
    float3 dye=rgb*(1-metal);
    float3 direct=0;
    if(nl>0 && sunLight.r>0) {
        float3 halfRay=eye+v.sun.xyz;
        float3 halfway=halfRay*rsqrt(max(1.e-7f,dot(halfRay,halfRay)));
        float nh=saturate(dot(n,halfway)),vh=saturate(dot(eye,halfway));
        float3 f=coat*mix(f0,float3(1),schlickWeight(vh));
        // As in the archive's lamp table, sunLight includes the
        // Lambertian 1/pi, cancelling the pi in the GGX NDF.
        float denom=(1-nh*nh)+a2*nh*nh;
        float visibility=.5f/(nv*smithRoot(nl,a2)+nl*smithRoot(nv,a2));
        float3 specular=f*(a2*visibility/(denom*denom))*energy;
        direct=sunLight*(nl*dye*(1-f)+min(float3(16),nl*specular));
    }
    float gloss=scannedFitting(tag) ? fittingGloss(tag,rough) : max(fixtureGloss(tag),.27f*(1-rough));
    float nap=1.f;
    bool soft=tag==23 || tag==24;
    if(soft) nap+=(tag==23 ? .13f : .23f)*(1-nv)*(1-nv)*(1-snow);
    return {ambient*dye*(1-reflectance)*nap,direct*nap,incident*reflectance,
            gloss*(soft ? 1.f : coat)*(1-snow)};
}
