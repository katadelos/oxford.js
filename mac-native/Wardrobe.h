// Each vertex uses the bind position and up to two joint rows from the
// web wardrobe. The fourth normal and colour bytes are eyelid/jaw targets.
struct ClothVertex {
    packed_float3 point;
    char4 normal;
    uchar4 colour, joint;
};
struct Person {
    float4 position, basis, cycle, action, support, plant, face;
};

inline float3x4 keyPose(device const half4 *keys, uint bone, float row) {
    device const half4 *m=keys+(uint(row)*35+bone)*3;
    half t=half(fract(row));
    return float3x4(float4(mix(m[0],m[105],t)),float4(mix(m[1],m[106],t)),float4(mix(m[2],m[107],t)));
}

inline float3x4 jointPose(device const half4 *keys,uint bone,float4 cycle,float gesture) {
    // The right arm grasps the appropriate handle at every gait phase.
    if(cycle.w>0) {
        bool rain=cycle.w>1;
        if(bone==4) bone=rain ? 16 : 14;
        else if(bone==6) bone=rain ? 17 : 15;
        else if(bone==24) bone=rain ? 26 : 25;
        else if(bone==32) bone=rain ? 34 : 33;
    }
    if(gesture>0) {
        bool canopy=cycle.y>=21*33 && cycle.y<22*33;
        bool active=canopy ? ((bone>=16 && bone<=18)||bone==26||bone==34)
                           : (bone==3||bone==5||bone==23||bone==31);
        if(active)cycle.z*=1-gesture;
    }
    if(cycle.z<.001) return keyPose(keys,bone,cycle.y);
    float3x4 motion=keyPose(keys,bone,cycle.x);
    if(cycle.z>.999) return motion;
    return motion*cycle.z+keyPose(keys,bone,cycle.y)*(1-cycle.z);
}

inline float2 swivel(float2 p,float s,float c) {
    return float2(p.x*c+p.y*s,p.y*c-p.x*s);
}

// The last 35-joint half-precision frame ends on an 8-byte boundary.
// Its following palette is a packed RGBA stream, not 16-byte-aligned.
inline Surface tailor(ClothVertex a, Person person, device const half4 *keys,
                      device const packed_float4 *palette, constant View& v, bool shadow) {
    device const packed_float4 *style=palette+uint(person.basis.w);
    float4 cloth=style[a.joint.w];
    Surface result={};
    float3 point=float3(a.point),normal=float3(a.normal.xyz);
    float3 tint=float3(a.colour.xyz)*cloth.rgb/128;
    float4 build=style[30];
    bool distant=person.action.z<0;
    if(a.joint.x==2 && !distant) {
        float4 face=style[29],shape=style[27];
        float child=max(0.f,-face.w),age=max(0.f,face.w);
        if(a.joint.w<9 || a.joint.w==34) {
            float jaw=1-smoothstep(1.51,1.56,point.y);
            float width=1+.061*shape.x*(1-smoothstep(1.59,1.65,point.y))+.074*jaw*shape.y+.042*child;
            float blink=person.action.z;
            if(a.joint.w==1)
                point.yz+=float2(a.normal.w,as_type<char>(a.colour.w))*float2(.0001305,.000129625)*(point.y>1.545 ? blink : person.face.w);
            if(a.joint.w==34) {
                point.x+=(1-smoothstep(.005,.014,abs(abs(point.x)-.032)))*person.face.z;
                point.z-=.0031*blink;
                tint*=mix(face.rgb,float3(1),smoothstep(.08,.15,tint.r));
            }
            point.x*=width;
            normal.x/=width;
            point.z+=(.006*shape.z+.002*age)*smoothstep(.13,.15,point.z)*(1-smoothstep(1.48,1.503,point.y));
            point.z+=.004*jaw*shape.y*smoothstep(.09,.112,point.z);
            point.y+=.0032*shape.w*(1-smoothstep(.002,.014,abs(point.y-1.509)))*
                     smoothstep(.098,.12,point.z)*smoothstep(.004,.026,abs(point.x));
        }
        if(child>0) {
            point.xz*=1.068;
            normal.xz/=1.068;
            point.y+=.01*smoothstep(1.585,1.665,point.y);
        }
        // The cheaper shadow cut still needs the turned hat and jaw.
        // Offscreen casters carry the gaze angle without the facial pose.
        float2 turn=person.face.xy;
        if(a.joint.z>0 || (shadow && person.face.y==0)) {
            float gaze=clamp(person.action.x,-.56f,.56f)*(1-float(a.joint.z)/255);
            turn=float2(sin(gaze),cos(gaze));
        }
        point.xz=swivel(point.xz-float2(0,.023),turn.x,turn.y)+float2(0,.023);
        normal.xz=swivel(normal.xz,turn.x,turn.y);
    } else if(point.y>.7 && a.joint.x!=18) {
        float waist=smoothstep(.71,.96,point.y)*(1-smoothstep(1.01,1.28,point.y));
        float chest=smoothstep(1.03,1.27,point.y)*(1-smoothstep(1.33,1.43,point.y));
        point.x*=1+.108*build.x*waist+.082*build.y*chest-.09*build.w*chest;
        point.z*=1+.23*build.x*waist+.126*build.y*chest;
    } else if(a.joint.w==5 && point.y<.43) {
        float sock=build.w*(1-smoothstep(.316,.36,point.y));
        point.x=mix(point.x,sign(point.x)*.092,sock*.43);
        point.z*=1-.45*sock;
        tint*=1-.57*sock;
    }
    float gesture=person.support.w;
    float3x4 pose=jointPose(keys,a.joint.x,person.cycle,gesture);
    if(a.joint.z>0) {
        float w=float(a.joint.z)/255;
        pose=pose*(1-w)+jointPose(keys,a.joint.y,person.cycle,gesture)*w;
    }
    float3 local=float4(point,1)*pose;
    float3 n=float4(normal,0)*pose;
    if(person.action.w<0) local.y+=(person.support.x+person.support.y*local.z)*(1-float(a.normal.w)/127);
    if(a.joint.x==13 && person.action.w>0) {
        // The skirt is a single continuous shell over two moving thighs.
        // Let the front fold over the knees before returning to the hem.
        float fall=1-smoothstep(.38,.588,point.y);
        float waist=smoothstep(.54,.945,point.y);
        float seat=smoothstep(-.17,.145,point.z);
        float lapY=.46+.084*seat+.094*waist*waist;
        float lapZ=.337+.76*point.z-.35*waist;
        float3 lap=float3(point.x*mix(.91,1.f,waist),mix(lapY,point.y+.018,fall),
                          mix(lapZ,.424+.6*point.z,fall));
        local=mix(local,lap,person.action.w);
        float bend=1.35*(1-fall)*(1-waist);
        n=mix(n,float3(normal.x,swivel(normal.yz,sin(bend),cos(bend))),person.action.w);
    }
    if(a.joint.x>=7 && a.joint.x<=12) {
        bool left=(a.joint.x&1)!=0;
        float2 shift=left ? person.plant.xy : person.plant.zw;
        float y=left ? person.support.x : person.support.y;
        y+=person.support.z*point.z*(1-smoothstep(.11,.23,point.y));
        local+=float3(shift.x,y,shift.y)*(1-smoothstep(.16,.86,point.y));
    }
    if(gesture>0 && person.action.y==19 && a.joint.x==2 && a.joint.w>=9 && a.joint.w<=20) {
        float tip=gesture*smoothstep(.68,1.f,gesture);
        local.yz+=tip*float2(.028+.23*point.z,.019);
    }
    if(gesture>0 && person.action.y==20 && a.joint.x==13)
        local.y+=.105*gesture*(1-smoothstep(0.f,.22,point.x))*(1-smoothstep(.2,.72,point.y));
    local.x*=person.basis.z;
    if(distant) {
        // Turn the small cut about its centre. Keep the stance and stride
        // on the street as the camera rises over the roofs.
        local=v.right.xyz*local.x+v.up.xyz*(local.y-.88)-v.forward.xyz*local.z+float3(0,.88,0);
    }else local.xz=swivel(local.xz,person.basis.x,person.basis.y);
    float3 world=person.position.xyz+local*person.position.w;
    if(shadow) {
        result.clip=v.lantern.w!=0 && v.weather.z<4 ? lanternProjection(world,v.lantern.xyz) : float4(lightSpace(world,v),1);
        return result;
    }
    n.x/=person.basis.z;
    if(distant)n=v.right.xyz*n.x+v.up.xyz*n.y-v.forward.xyz*n.z;
    else n.xz=swivel(n.xz,person.basis.x,person.basis.y);
    uint pattern=uint(max(0.f,cloth.a-1));
    float2 tex=float2(a.point.x+.63*a.point.z,a.point.y);
    if(pattern) tex.x=(float(a.normal.w)*256+float(as_type<char>(a.colour.w)))/32768;
    return {project(world,v),world,n,half3(tint),tex,11,0,0x80000000u|(pattern<<6)|a.joint.w,point};
}

inline float schlickWeight(float cosine);
inline float smithRoot(float cosine,float a2);

// Direct already contains N.L, cloud transmission and cast visibility.
// All direct reflection and scattering must go to zero with that beam.
inline float3 portraitLight(float3 rgb,float3 n,float3 eye,float3 ambient,float3 direct,
                            float3 light,float variance,uint slot,thread float& lampGloss,
                            thread float3& indirect) {
    bool skin=slot==1, cornea=slot==34, lip=slot==35;
    float f0=skin ? .028f : cornea ? .025f : lip ? .022f : .04f;
    float rough=skin ? .54f : cornea ? .265f : lip ? .43f : .61f;
    float a2=min(1.f,rough*rough*rough*rough+variance);
    rough=sqrt(sqrt(a2));
    lampGloss=(skin ? .1f : cornea ? .68f : lip ? .19f : .11f)*(1-4*variance);

    // The sky return follows the reflected hemisphere and the same
    // shelter as the diffuse term. Filter out a subpixel grazing rim.
    float nv=clamp(dot(n,eye),.005f,1.f);
    float sky=smoothstep(-.14f,.48f,reflect(-eye,n).y);
    float fresnel=mix(f0,1-rough,schlickWeight(mix(rough,1.f,nv)));
    indirect=ambient*(rgb*(1-fresnel)+fresnel*(.28f+.94f*sky));
    float nl=saturate(dot(n,light));
    if(direct.r<=0 || nl<=0) return indirect;

    // A mild shift towards red on the lit side of the terminator.
    // Subtract the cosine-weighted mean so it redistributes the direct
    // response without adding energy to the shaded side of a face.
    if(skin) rgb*=1+float3(.12f,-.013f,-.053f)*((1-nl)*(1-nl)-1.f/6.f);
    float3 h=eye+light;
    h*=rsqrt(max(1.e-7f,dot(h,h)));
    float nh=saturate(dot(n,h));
    float f=mix(f0,1.f,schlickWeight(dot(eye,h)));
    float denom=(1-nh*nh)+a2*nh*nh;
    float visibility=.5f/(nv*smithRoot(nl,a2)+nl*smithRoot(nv,a2));
    float specular=f*a2*visibility/(denom*denom);
    // Limit unresolved highlights on the silhouette, retaining the
    // narrower, brighter catch on the cornea between the lids.
    float limit=cornea ? 2.f : skin ? .28f : .58f;
    return indirect+direct*(rgb*(1-f)+min(limit,specular));
}

// Thread counts and the five eight-end drafts are shared with native.wgsl.
// Evaluate on the cut garment so the pattern follows a turning shoulder.
inline float3 tailoring(Surface s,float3 rgb,float3 colour,float3 n,float3 eye,float wet,
                        float3 ambient,float3 direct,float3 light,float width,float variance,
                        thread float& lampGloss,thread float3& indirect) {
    uint slot=s.bake&63, draft=(s.bake>>6)&7;
    if(slot==48)slot=30; // enamel
    if(slot==49 || slot==51)slot=2; // dog hair and sideburns
    if(slot==50)slot=25; // spectacle rims
    if(slot==60)slot=24; // satchel leather
    float2 tex=s.uv;
    if(slot==32) {
        // Turned pewter and the narrow glints on a held glass. Keep the
        // glint view-dependent as the drink tips towards the mouth.
        float3 halfRay=normalize(eye+light);
        float face=saturate(dot(n,halfRay));
        float rim=schlickWeight(saturate(dot(n,eye)));
        float sky=smoothstep(-.14f,.32f,reflect(-eye,n).y);
        float3 shine=mix(float3(.65f),sqrt(max(rgb,0.f)),.32f);
        float3 reflected=shine*ambient*(.074f+rim)*(.035f+.27f*sky);
        lampGloss=.44f;
        indirect=ambient*rgb+reflected;
        return colour+reflected+direct*shine*pow(face,42.f)*.23f*max(.09f,1.f-5.f*variance);
    }
    if(slot==1 || (slot>=34 && slot<=36)) {
        // Both the living rig and the seated meshes carry these metre
        // coordinates from the bind pose. Resolve pores only up close.
        if(slot==1 && width<.017f) {
            float flush=(noise(tex*float2(61,83))-.5f)*(1-smoothstep(.004f,.017f,width));
            rgb*=1+float3(.077f,-.067f,-.11f)*flush;
            if(width<.0024f)
                rgb*=1+.092f*(noise(tex*473)-.5f)*(1-smoothstep(.0007f,.0024f,width));
        }
        return portraitLight(rgb,n,eye,ambient,direct,light,variance,slot,lampGloss,indirect);
    }
    float3 modulation=1,sheen=0;
    if(draft>0 && draft<=5 && width<.01504) {
        constexpr float repeats[]={.022,.064,.015,.031,.032};
        float period=repeats[draft-1];
        float2 uv=fract(tex/period)*8;
        uint2 yarn=uint2(uv);
        float2 band=1-smoothstep(.1,.92,abs(uv-4));
        float3 change=0;
        if(draft==1) change=float3(.39,.38,.32)*(band.x-.125);
        else if(draft==2) change=float3(.44,.36,.26)*(band.x+band.y-.25)-
            float3(.17,.15,.12)*((yarn.x<4)==(yarn.y<4) ? 1.f : -1.f);
        else if(draft==4) change=float3(.42,.41,.36)*(float((0x71u>>yarn.x)&1)-.5);
        else {
            uint row=draft==5 ? (yarn.y<4 ? 0x81422418u : 0x18244281u) : 0x99663cc3u;
            float pick=float((row>>(8*(yarn.y&3)+yarn.x))&1);
            change=draft==5 ? float3(.43,.36,.28)*(pick-.25) : float3(.31)*(pick-.5);
        }
        modulation*=1+change*(1-smoothstep(.044,.235,width/period));
    }
    bool wool=slot==3 || slot==4 || slot==5 || slot==14 || slot==15 || slot==16 || slot==21 || slot==23 ||
        slot==26 || slot==28 || slot==31 || slot>=38;
    bool hair=slot==2 || slot==7 || slot==8;
    if(wool || hair) {
        float2 p=hair ? tex*float2(1.6,.31) : tex;
        if(width<.044) {
            float detail=.18*(noise(p*float2(29,17))-.5)*(1-smoothstep(.014,.044,width));
            if(width<.008)detail+=.34*(noise(p*166)-.5)*(1-smoothstep(.0015,.008,width));
            modulation*=1+detail;
        }
        if(wool && slot!=31) modulation*=1-wet*(.09+.11*(1-smoothstep(.12,.39,tex.y)));
        float sky=smoothstep(-.25f,.55f,reflect(-eye,n).y);
        sheen=sqrt(max(rgb,0.f))*ambient*schlickWeight(dot(eye,n))*(.018f+.046f*sky);
    }
    indirect=rgb*ambient*modulation+sheen;
    return colour*modulation+sheen;
}

vertex Surface walker(uint i [[vertex_id]],uint j [[instance_id]],constant View& v [[buffer(0)]],
                       device const ClothVertex *a [[buffer(1)]],device const half4 *keys [[buffer(2)]],
                       device const packed_float4 *palette [[buffer(4)]],constant Person *people [[buffer(5)]]) {
    return tailor(a[i],people[j],keys,palette,v,false);
}

vertex float4 walkerShadow(uint i [[vertex_id]],uint j [[instance_id]],constant View& v [[buffer(0)]],
                           device const ClothVertex *a [[buffer(1)]],device const half4 *keys [[buffer(2)]],
                           device const packed_float4 *palette [[buffer(4)]],constant Person *people [[buffer(5)]]) {
    return tailor(a[i],people[j],keys,palette,v,true).clip;
}
