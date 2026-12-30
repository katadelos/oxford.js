// The stair and room share a local frame with the door. There is no exterior
// sun, fog, weather or exposure adaptation in this enclosed scene.
struct CellarVertex {
    packed_float3 p, n;
    float2 uv;
    uint paint, bone;
};
struct CellarFrame {
    float4 eye, right, up, forward;
    float4 action, hammer;
    float4 lamps[4], contact[3];
};
struct CellarSurface {
    float4 clip [[position]];
    float3 p, n;
    float2 uv;
    uint paint [[flat]];
};

inline float2 cellarTurn(float2 p,float angle) {
    float c=cos(angle),s=sin(angle);
    return float2(c*p.x-s*p.y,c*p.y+s*p.x);
}
vertex CellarSurface cellarVertex(uint id [[vertex_id]],device const CellarVertex *mesh [[buffer(0)]],
                                  constant CellarFrame &r [[buffer(1)]]) {
    CellarVertex a=mesh[id];
    float3 p=a.p, n=a.n;
    uint bone=a.bone&255;
    if(bone==1||bone==2)p.x+=r.action[bone-1];
    else if(bone==3){
        p.xy=cellarTurn(p.xy-r.hammer.xy,r.action.w)+r.hammer.xy;
        n.xy=cellarTurn(n.xy,r.action.w);
    }else if(bone>3&&bone==uint(r.action.z)){
        float centre=-float(a.bone>>8)*.00001;
        p.y=centre+(p.y-centre)*.42;
    }
    float3 d=p-r.eye.xyz;
    float4 clip=float4(dot(d,r.right.xyz)/r.right.w,dot(d,r.up.xyz)/r.up.w,.025,dot(d,r.forward.xyz));
    return {clip,p,n,a.uv,a.paint};
}

// Six 90° projections per bulb. All faces persist across camera movements.
// The bias follows the geometric normal, including the curved brass rails.
inline float3 cellarFace(float3 d,uint face) {
    float3 q=face<2?d.zyx:face<4?d.xzy:d;
    if(face&1)q.z=-q.z;
    return q;
}
vertex float4 cellarDepth(uint id [[vertex_id]],device const CellarVertex *mesh [[buffer(0)]],
                          constant float4 &lamp [[buffer(1)]]) {
    float3 p=mesh[id].p;
    float3 q=cellarFace(p-lamp.xyz,uint(lamp.w));
    return float4(q.xy,.124,q.z);
}
inline float cellarVisibility(float3 d,float3 n,uint lamp,depth2d_array<float> depth) {
    float pixel=1.f/depth.get_width();
    float3 p=-d+n*(.001+length(d)*pixel*1.9);
    float3 m=abs(p);
    uint axis=m.x>m.z?(m.x>m.y?0:1):(m.z>m.y?2:1);
    uint face=axis*2+uint(p[axis]<0);
    float3 q=cellarFace(p,face);
    if(q.z<.128)return 1;
    float2 uv=.5+float2(.5,-.5)*q.xy/q.z;
    float z=.124/(q.z-.0015);
    constexpr sampler compare(filter::linear,address::clamp_to_edge,compare_func::greater_equal);
    uint slice=lamp*6+face;
    float2 axis0=float2(.83,.34)*pixel;
    float2 axis1=float2(-axis0.y,axis0.x);
    return .25*(depth.sample_compare(compare,uv-axis0,slice,z)+depth.sample_compare(compare,uv+axis0,slice,z)
               +depth.sample_compare(compare,uv-axis1,slice,z)+depth.sample_compare(compare,uv+axis1,slice,z));
}
inline float cellarContact(float3 p,constant CellarFrame &r) {
    float floorDistance=max(0.f,p.y+1.4);
    float nearWall=min(2.65-abs(p.x),2.25-abs(p.z));
    float edge=(1-smoothstep(.0,.22,nearWall))*(1-smoothstep(.0,.22,min(floorDistance,1.4-p.y)));
    float shade=1-.45*edge;
    if(floorDistance<.25) {
        for(uint i=0;i<3;i++){
            float2 d=(p.xz-r.contact[i].xy)*2/r.contact[i].zw;
            shade*=1-.84*saturate(1-length(d))*(1-smoothstep(.04,.25,floorDistance));
        }
    }
    return shade;
}
inline float3 cellarFinish(float3 value) {
    // The room is viewed by lamplight. Preserve paper tint and red velvet as
    // the brightest parts of the polished fittings approach white.
    value*=1.28;
    return saturate(value*(1+value*.085)/(1+value));
}

fragment half4 cellarColour(CellarSurface s [[stage_in]],constant CellarFrame &r [[buffer(1)]],
                            texture2d<half> keys [[texture(0)]],texture2d<half> paper [[texture(1)]],
                            texture2d<half> brick [[texture(2)]],texture2d<half> walnut [[texture(3)]],
                            texture2d<half> rug [[texture(4)]],texture2d_array<half> sheets [[texture(5)]],
                            depth2d_array<float> depth [[texture(6)]]) {
    constexpr sampler tile(filter::linear,mip_filter::linear,address::repeat,max_anisotropy(4));
    constexpr sampler ink(filter::linear,address::clamp_to_edge);
    uint kind=s.paint>>24;
    float3 n=normalize(s.n),p=s.p,eye=normalize(r.eye.xyz-p);
    float nv=max(.001f,dot(n,eye));
    float3 colour=float3((s.paint>>16)&255,(s.paint>>8)&255,s.paint&255)/255;
    colour=colour*(colour*(colour*.305306+.682171)+.012523);
    if(kind==2)return half4(1,.927,.665,1);
    if(kind==8)colour=float3(paper.sample(tile,s.uv).rgb);
    else if(kind==9)colour=float3(brick.sample(tile,s.uv).rgb);
    else if(kind==10)colour=float3(walnut.sample(tile,s.uv).rgb);
    else if(kind==11)colour=float3(rug.sample(tile,s.uv).rgb);
    else if(kind==16||kind==17) {
        float mark=sheets.sample(ink,s.uv,kind-16).r;
        float3 tone=s.uv.y<.17?float3(.238,.033,.013):float3(.018,.009,.008);
        float grain=noise(s.uv*float2(190,72))-.5;
        float falloff=.94-.092*s.uv.x+.036*grain-.085*smoothstep(.88,1.f,s.uv.y);
        colour=mix(float3(.939,.815,.565)*falloff,tone,mark);
        return half4(half3(colour*(.91+.09*nv)),1);
    }else if(kind>=32) {
        uint key=kind-32;
        float2 uv=(float2(key%6,key/6)+clamp(s.uv,.01,.99))/6;
        return half4(keys.sample(tile,uv).rgb,1);
    }
    // Long sawn grain and the much shorter directional nap on the chair backs.
    // Stop individual fibres as their pitch falls below a pixel.
    float3 a=abs(n);
    float2 st=a.y>.7?p.xz:a.x>.7?p.zy:p.xy;
    float2 footprint=fwidth(st);
    float detail=1-smoothstep(.001,.006,max(footprint.x,footprint.y));
    float occlusion=1, polish=0;
    bool felt=(s.paint&0xffffff)==0x173834;
    if(felt||kind==11||kind==4) {
        float nap=noise(st*float2(110,74))-.5;
        float fibre=noise(st*405)-.5;
        colour*=1+.19*nap+.36*fibre*detail;
        if(felt){
            // The bottom edge of the machine, foot of the green desk lamp
            // and call bell are in direct contact with the writing surface.
            float2 box=abs(p.xz-float2(0,-1.28))-float2(.51,.385);
            float edge=min(max(box.x,box.y),min(distance(p.xz,float2(-.74,-1.41))-.135,
                                                  distance(p.xz,float2(.71,-1.07))-.104));
            occlusion=.29+.71*smoothstep(-.005,.058,edge);
        }else if(kind==4){
            float seat=smoothstep(-1.065,-.99,p.y)*(1-smoothstep(-.95,-.82,p.y));
            occlusion=1-.33*seat*(1-a.y);
            colour*=.94+.16*noise(st*13);
        }
    }else if(kind==3) {
        float bow=noise(st*float2(2.2,9))-.5;
        float2 grain=float2(st.x*3,st.y*62+bow*2.2);
        float line=noise(grain*float2(2.8,6.4))-.5;
        colour*=1+.31*(noise(grain)-.5)+detail*.28*line;
    }else if(kind==1||kind==5) {
        // Fine lathe marks interrupt the reflected room on turned metal.
        float trace=noise(st*float2(14,490))-.5;
        polish=.08*(noise(st*31)-.5)+detail*.15*trace;
        colour*=1+polish;
    }
    bool metal=kind==1||kind==5||kind==6;
    float metallic=kind==1?.69:kind==5?.78:kind==6?.48:0;
    float rough=metal?.27+polish:kind==10?.25:kind==15?.16:felt?.9:kind==3?.53:.77;
    float3 f0=mix(float3(.039),colour,metallic);
    float3 diffuse=colour*((1-metallic)*.31831);
    float contact=cellarContact(p,r);
    float3 bounce=mix(float3(.86,.48,.32),float3(1,.865,.664),n.y*.5+.5);
    float3 light=(diffuse*.76+f0*(.11+.17*max(n.y,0.f)))*bounce*contact;
    if(kind==4)light+=float3(.16,.055,.03)*powr(1-saturate(nv),3.f);
    if(kind==1||kind==5){
        float3 reflected=reflect(-eye,n);
        float3 band=mix(float3(.037,.018,.01),float3(.085,.112,.081),smoothstep(-.12,.14,reflected.y));
        band+=float3(.28,.23,.15)*smoothstep(.36,.73,reflected.y);
        light+=band*f0;
    }
    float3 glints=0;
    for(uint i=0;i<4;i++){
        float3 d=r.lamps[i].xyz-p;
        float d2=max(.014f,dot(d,d));
        float nl=max(0.f,dot(n,d)*rsqrt(d2));
        if(nl<=0||d2>=36)continue;
        float cutoff=1-d2*d2/1296;
        float power=r.lamps[i].w*(cutoff*cutoff)/(d2+.022);
        if(nl*power<.003)continue;
        float direct=cellarVisibility(d,n,i,depth);
        if(direct<=0)continue;
        float3 l=d*rsqrt(d2);
        float3 h=normalize(eye+l);
        float nh=saturate(dot(n,h));
        // Integrate the visible width of each mantle into the specular lobe.
        float width=rough*rough+.054*rsqrt(d2+.01);
        float w2=min(1.f,width*width);
        float b=1+(w2-1)*nh*nh;
        float specular=.31831*w2/(b*b);
        float k=(1+rough)*(1+rough)*.125;
        float mask=.25/(mix(nl,1.f,k)*mix(nv,1.f,k));
        float3 spec=mix(f0,float3(1),powr(1-saturate(dot(h,eye)),5.f))*specular*mask;
        float3 glow=smallMantle*(nl*power*direct);
        light+=diffuse*glow;
        glints+=spec*glow;
    }
    if(kind==15){
        float fresnel=.10+.55*powr(1-saturate(nv),3.f);
        float shine=saturate(glints.r*1.4);
        return half4(half3(mix(float3(.21,.165,.113),float3(1,.93,.76),shine)),fresnel+.55*shine);
    }
    if(kind==7)light+=colour*.49;
    return half4(half3(cellarFinish((light+glints)*occlusion)),1);
}
