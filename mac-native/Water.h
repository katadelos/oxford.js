#pragma once

// The two coordinates on the bank are height above the local waterline
// and sorting. Negative sorting marks the compacted centre of a towpath.
inline void riparian(thread float3& rgb,thread float3& n,thread float& roughness,
                     float3 point,float3 pixel,float2 beach,texture2d_array<half> materials,
                     device const uint* survey,texture2d_array<half> pages,
                     device const uint* overview,float distance) {
    float2 p=point.xz,width=pixel.xz;
    float scour=wallScan(materials,p*.109,width*.109,0).g;
    float tread=smoothstep(.07,.86,-beach.y+.37*scour);
    float stone=smoothstep(.14,.76,beach.y+.55*scour);
    float lip=beach.x+.071*scour;
    float silt=(1-stone)*(1-smoothstep(.025,.18,lip));
    float ridge=4*tread*(1-tread);
    float4 cut=wallScan(materials,p/metres[17],width/metres[17],17);
    float4 skin=wallPigment(materials,p/metres[17],width/metres[17],17);
    if(silt>0) {
        cut=mix(cut,wallScan(materials,p/metres[15],width/metres[15],15),silt);
        skin=mix(skin,wallPigment(materials,p/metres[15],width/metres[15],15),silt);
    }
    float grit=max(stone,.44*tread+.69*ridge);
    if(grit>0) {
        float4 gravel=wallScan(materials,p/metres[7],width/metres[7],7);
        grit=smoothstep(.04,.94,grit+.34*gravel.g-.19*cut.g);
        cut=mix(cut,gravel,grit);
        skin=mix(skin,wallPigment(materials,p/metres[7],width/metres[7],7),grit);
    }
    float sod=smoothstep(-.036,.016,rgb.g-rgb.r+.045*cut.g)*smoothstep(.079,.219,lip)*(1-tread);
    if(sod>0) {
        cut=mix(cut,wallScan(materials,p/metres[20],width/metres[20],20),sod);
        skin=mix(skin,wallPigment(materials,p/metres[20],width/metres[20],20),sod);
        // On the dry outer slope carry the adjacent field right up to
        // the towpath. Retain the worn path, shingle and damp edge.
        float blend=sod*smoothstep(.21,.46,lip)*smoothstep(.62,.96,n.y)*(1-grit);
        if(blend>0) {
            float3 turf=surveyedGround(p,distance,max(width.x,width.y),survey,pages,overview);
            rgb=mix(rgb,turf,blend*smoothstep(-.01,.035,turf.g-turf.r*.89));
        }
    }
    // Project the topsoil in section on a vertical cut. An XZ projection
    // alone stretches the gravel into long lines at the water's edge.
    float3 slope=float3(cut.b,0,cut.a);
    float steep=1-smoothstep(.37,.94,abs(n.y));
    if(steep>0) {
        float2 side=n.xz*n.xz;
        side*=steep/(side.x+side.y);
        float4 east=wallScan(materials,point.zy/metres[17],pixel.zy/metres[17],17);
        float4 south=wallScan(materials,point.xy/metres[17],pixel.xy/metres[17],17);
        cut.rg=cut.rg*(1-steep)+east.rg*side.x+south.rg*side.y;
        skin.rgb*=1-steep;
        slope=slope*(1-steep)+float3(0,east.a,east.b)*side.x+float3(south.b,south.a,0)*side.y;
    }
    lip+=.029*cut.g;
    float damp=1-smoothstep(.018,.29-.17*grit,lip);
    float mark=(1-smoothstep(.004,.039,abs(lip-.116)))*(1-.72*grit);
    float pocket=smoothstep(.05,.34,-cut.g)*(1-.53*tread);
    float pack=.12*ridge-.067*tread-.23*pocket;
    rgb*=max(float3(.31),1+(1.06+.24*ridge)*(cut.r+skin.rgb)+.32*scour+pack);
    rgb*=1-float3(.36,.35,.28)*damp-float3(.12,.075,.15)*mark-float3(.11,.085,.062)*silt;
    n=normalize(n-(slope-n*dot(n,slope))*(.87-.43*tread-.24*damp));
    roughness=clamp(.9+.31*skin.a-.21*damp-.085*tread,.52,1.);
}

inline float2 rainRing(float2 p,float t) {
    float seed=hash(floor(p));
    float age=fract(t*1.64+seed*15.);
    float2 delta=fract(p)-.5+(fract(seed*float2(37,73))-.5)*.32;
    float r=length(delta),phase=r-age*.34;
    return delta/max(r,.001)*sin(phase*112.)*exp(-abs(phase)*23.)*(1-age);
}

// A wheel and six birds share the web model's waterlines. Frames are
// world XZ and forward XZ from water/disturbances.js.
inline float4 disturbance(float3 point,float t,float footprint,constant float4* wakes) {
    float2 p=point.xz;
    const float4 wheel={-14556.692,-7758.138,.728272,.685288};
    const float4 ducks[]={
        {-14817.328,-4922.014,.934913,-.354877},{-14816.365,-4923.015,.845774,-.533542},
        {-14814.780,-4921.912,.986780,-.162065},{-14804.756,-4927.205,-.190809,-.981627},
        {-14804.019,-4925.998,-.472377,-.881396},{-14803.130,-4927.120,-.325921,-.945397}
    };
    float4 event=0;
    uint punts=uint(wakes[0].x-wakes[0].y);
    for(uint i=1;i<=punts;i++) {
        float4 boat=wakes[i];
        float2 offset=p-boat.xy;
        if(dot(offset,offset)>45.) continue;
        // The crest leaves the 1.2 m bow and opens out to a pair of
        // 9 m trails. Broaden it until the footprint resolves the front.
        float2 across=float2(boat.w,-boat.z);
        float along=dot(offset,boat.zw);
        float span=(3.25-along)/9.;
        if(span<0 || span>1) continue;
        float side=dot(offset,across);
        float wave=abs(side)-(.6+1.42*span);
        float width=.024+.066*span;
        float filter=width+min(.21,.55*footprint);
        float fade=(1-span)*smoothstep(0.,.05,span)*width/filter;
        float crest=exp(-abs(wave)/filter);
        float phase=wave*32.-span*11.+.45*sin(2.3*t);
        float slope=.08*crest+.046*sin(phase)*exp(-abs(wave)*6.);
        event.xy+=fade*slope*(sign(side)*across+.158*boat.zw);
        event.w+=.42*crest*fade;
        event.z+=.72*(1-smoothstep(.55,.71,abs(side)))*(1-smoothstep(2.9,3.31,abs(along)));
    }
    // Narrowboat wake records end with the boat's heading multiplied
    // by one plus speed. A stopped boat still casts its dark waterline.
    for(uint i=punts+1;i<=uint(wakes[0].x);i++) {
        float4 boat=wakes[i];
        float2 offset=p-boat.xy;
        if(dot(offset,offset)>361.) continue;
        float pace=length(boat.zw);
        float2 bow=boat.zw/pace,across=float2(bow.y,-bow.x);
        float x=dot(offset,bow),y=dot(offset,across);
        float beam=1.-smoothstep(6.9,10.2,abs(x));
        event.z+=.65*(1.-smoothstep(.86*beam,1.19*beam+.11,abs(y)))*(1.-smoothstep(9.8,10.5,abs(x)));
        float speed=saturate((pace-1.)*.64);
        if(speed<=.02 || x>10.4) continue;
        float run=10.4-x;
        float crest=abs(y)-(.29+run*.235);
        float width=.077+.012*run;
        float roll=exp(-abs(crest)/width)*speed*speed*smoothstep(0.,1.2,run)*(1.-smoothstep(11.,23.,run));
        float lap=exp(-abs(abs(y)-beam)*6.)*beam*speed;
        float wave=sin(crest*19.-run*.71+t*1.75);
        event.xy+=(roll*(.11+.044*wave)+.025*lap*sin(t*5.+x*7.))*(sign(y)*across+.235*bow);
        event.w+=.29*roll+.12*lap;
    }
    // Eight arcs discharge at 1.144 m from the stem, and a vertical
    // jet falls into the upper bowl (university/botanic.js).
    const float2 lower={567.1251,317.4957},upper={526.7353,361.4452};
    if(distance(p,lower)<4. || distance(p,upper)<4.) {
        float2 offset=p-(distance(p,lower)<4. ? lower : upper);
        bool bowl=point.y> -6.6;
        for(int i=0;i<(bowl ? 1 : 8);i++) {
            float a=.7433+i*.785398;
            float2 jet=bowl ? float2(0) : float2(cos(a),sin(a))*1.144;
            float2 q=offset-jet;
            float r=length(q);
            float phase=r*33.-t*11.7+i*1.43;
            float damp=exp(-r*2.5)*(1-smoothstep(.054,.19,footprint));
            event.xy+=q/max(.012,r)*(.086*sin(phase)+.034*sin(1.72*phase))*damp;
            event.w+=damp*(1-smoothstep(.031,.15,r))*(.71+.24*cos(phase));
        }
    }
    if(distance(p,ducks[0].xy)<18.) {
        for(int i=0;i<6;i++) {
            float2 delta=p-ducks[i].xy,forward=ducks[i].zw;
            if(dot(delta,delta)>2.25) continue;
            float2 wake=delta+forward*.095;
            float radius=length(wake),phase=radius*32.-t*6.2+i*2.37;
            float fade=(1-smoothstep(.19,1.48,radius))*(1-smoothstep(.047,.18,footprint));
            event.xy+=wake/max(.02,radius)*(.041*sin(phase)+.012*sin(1.71*phase))*fade;
            event.z+=.72*(1-smoothstep(.095,.225,length(delta-.45*forward*dot(delta,forward))));
            if(i==1) {
                float2 bill=delta-.318*forward;
                float d=length(bill);
                event.xy+=bill/max(.015,d)*.037*sin(d*58.-t*9.)*(1-smoothstep(.05,.42,d))*fade;
            }
        }
    }
    float2 q=p-wheel.xy;
    if(dot(q,q)<64.) {
        float x=dot(q,wheel.zw),z=dot(q,float2(-wheel.w,wheel.z));
        float tail=smoothstep(1.24,2.,x)*(1-smoothstep(2.,7.,x));
        float power=(1-smoothstep(.735,1.195,abs(z)))*max(1-smoothstep(.11,.80,abs(abs(x)-1.545)),.79*tail);
        float2 stream=float2(x-1.262*t,z);
        float3 churn=billow(stream*float2(2.9,5.1));
        float lace=billow(stream*16.+.63*churn.yz).x;
        event.xy+=.098*churn.yz*power;
        event.w=power*smoothstep(.31,.72,.57*churn.x+.43*lace);
    }
    return event;
}

// Trace in the frame being exposed. Interpolate camera space before the
// perspective divide, then refine a crossing against the reverse Z buffer.
// Reconstruct its height to reject the river's own surface at grazing angles.
inline float4 riverReturn(float3 p,float3 r,float distanceToEye,constant View& v,
                          texture2d<half> scene,depth2d<float> depth) {
    if(r.y<.001 || distanceToEye>145.) return 0;
    constexpr sampler point(coord::normalized,address::clamp_to_edge,filter::nearest);
    constexpr sampler linearTap(coord::normalized,address::clamp_to_edge,filter::linear);
    float3 base=project(p+float3(0,.024,0),v).xyw;
    float3 dir=float3(dot(r,v.right.xyz)/v.right.w,dot(r,v.up.xyz)/v.up.w,dot(r,v.forward.xyz));
    float t=.125,lo=0;
    for(int i=0;i<16;i++) {
        float3 q=base+t*dir;
        if(q.z<.08 || any(abs(q.xy)>q.z)) return 0;
        float2 uv=.5+float2(.5,-.5)*(q.xy/q.z);
        float ref=depth.sample(point,uv);
        if(q.z*ref>.04) {
            float hi=t;
            for(int j=0;j<5;j++) {
                float mid=.5*(lo+hi);
                float3 candidate=base+mid*dir;
                float2 at=.5+float2(.5,-.5)*(candidate.xy/candidate.z);
                float test=depth.sample(point,at);
                if(candidate.z*test>.04) {
                    hi=mid;
                    q=candidate;
                    ref=test;
                    uv=at;
                } else lo=mid;
            }
            float along=.04/ref;
            float2 ndc=q.xy/q.z;
            float y=v.eye.y+along*(v.forward.y+v.right.y*v.right.w*ndc.x+v.up.y*v.up.w*ndc.y);
            if(y<=p.y+.012 || q.z-along>.24+.025*q.z) return 0;
            float edge=1-max(abs(ndc.x),abs(ndc.y));
            float confidence=smoothstep(.002,.072,edge)*(1-smoothstep(92.,145.,distanceToEye));
            return float4(float3(scene.sample(linearTap,uv,level(0)).rgb),confidence);
        }
        lo=t;
        t=t*1.45+.11;
    }
    return 0;
}

fragment half4 river(Surface s [[stage_in]],constant View& v [[buffer(0)]],
                     constant float2& pixelSize [[buffer(1)]],constant EyeResponse& exposure [[buffer(2)]],
                     device const ushort* heights [[buffer(3)]],constant float4* wakes [[buffer(4)]],
                     texture2d<half> scene [[texture(0)]],
                     depth2d<float> depth [[texture(1)]],depth2d<float> sun [[texture(3)]],
                     texture3d<float> vapour [[texture(4)]],texturecube<half> sharp [[texture(5)]],
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                     texturecube<half> previous [[texture(20)]],texture2d_array<half> walkers [[texture(21)]],
#endif
                     texture3d<half> sunlight [[texture(13)]]) {
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    StreetView street{sharp,previous,walkers};
#else
    StreetView street{sharp};
#endif
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::nearest);
    float2 uv=s.clip.xy*pixelSize;
    float footprint=max(length(dfdx(s.world)),length(dfdy(s.world)));
    float tolerance=.00002*s.clip.z+fwidth(s.clip.z)*.9;
    if(abs(depth.sample(tap,uv)-s.clip.z)>tolerance) discard_fragment();
    float3 p=s.world,eye=v.eye.xyz-p;
    float d=length(eye),t=v.eye.w;
    eye/=d;
    float2 q=p.xz;
    bool channel=s.tint.b>.5h;
    float depthM=2.;
    if(channel) depthM=8.*float(s.tint.r);
    else if(d<200.) depthM=mix(max(0.,p.y-elevation(q,v,heights)),2.,smoothstep(100.,200.,d));
    float shallow=1-smoothstep(.04,1.2,depthM);
    float wet=v.weather.z==5 ? v.climate.y : v.weather.z==4 ? mix(.64f,v.climate.y,v.climate.w) : 0.;
    float2 waves=0;
    float foam=0,contact=0;
    if(d<360.) {
        float2 drift=q+float2(.08,-.15)*t;
        float3 swell=billow(drift*.57);
        if(channel) {
            // Crossfade two advections so the sampled current can turn a
            // bend without shearing a single noise field indefinitely.
            float phase=fract(t*.24),weight=abs(2*phase-1);
            float2 a=q-s.uv*phase/.24,b=q-s.uv*fract(phase+.5)/.24;
            float3 flow=mix(billow(a*1.85),billow(b*1.85),weight);
            float speed=float(s.tint.g);
            swell=mix(swell,flow,.52);
            if(speed>.33) {
                float flake=mix(billow(a*11.3).x,billow(b*11.3).x,weight);
                float lace=mix(billow(a*28.).x,billow(b*28.).x,weight);
                float body=smoothstep(.47,.72,.36*flow.x+.43*flake+.21*lace);
                foam=.91*smoothstep(.36,.9,speed)*mix(body,.32,smoothstep(.04,.19,footprint));
            }
            waves+=flow.yz*(.014+.054*speed);
        } else if(s.tint.r+s.tint.g>0.h) {
            // Twin jets spread along the chamber as the upper paddles
            // wind up. The lower sluices draw water through the gate.
            bool filling=s.tint.r>0.h;
            float flow=float(s.tint.r+s.tint.g);
            float run=max(0.f,12.9f+(filling ? s.uv.x : -s.uv.x));
            float2 outlet=float2(run,abs(s.uv.y)-.54);
            float r=length(outlet);
            float head=flow*exp2(-r*(filling ? .40 : .94));
            float3 churn=billow(q*4.3+t*float2(.92,-.59));
            float crest=sin(r*19.+.89*churn.x+t*(filling ? -6.8 : 5.4));
            waves+=head*(.115*churn.yz+.049*crest*swell.yz);
            foam=head*smoothstep(.38,.83,churn.x+.078*crest)*(filling ? .74 : .28);
        }
        float gust=billow(drift*.16).x;
        float2x2 turn=float2x2(.8,.6,-.6,.8);
        float2 slopes=.011*swell.yz;
        if(footprint<.25) slopes+=.014*(billow((turn*drift)*float2(2.4,4.8)+swell.x+t*.45).yz*turn)*(1-smoothstep(.04,.25,footprint));
        if(footprint<.12) slopes+=.009*billow(drift.yx*float2(9.2,4.7)+swell.x*2.-t*.72).zy*(1-smoothstep(.013,.12,footprint));
        waves+=(.48+.78*gust)*slopes;
        if(wet>0 && footprint<.08)
            waves+=.085*wet*(rainRing(q*1.9,t)+rainRing(q*2.6+.37,t+.28))*(1-smoothstep(.012,.08,footprint));
        waves*=(1+wet*.48)*(1-.5*shallow)*(1-smoothstep(110.,360.,d));
        if(d<145.) {
            float4 wake=disturbance(p,t,footprint,wakes)*(1-smoothstep(95.,145.,d));
            waves+=wake.xy;
            contact=saturate(wake.z);
            foam=saturate(max(foam,wake.w));
        }
    }
    float3 n=normalize(float3(waves.x,1,waves.y)),r=reflect(-eye,n);
    float fresnel=.021+.979*pow(1-saturate(dot(n,eye)),5.);
    float4 hit=riverReturn(p,r,d,v,scene,depth);
    float3 reflectedLight=hit.rgb;
    if(hit.a<.999) {
        float3 local=reflected(p,r,.074+.13*wet,1.,v,street);
        if(r.y>.018 && v.weather.x>.95)
            local=mix(local,skyRadiance(r,2.*v.up.w*pixelSize.y,v,vapour),smoothstep(.025,.49,r.y));
        reflectedLight=mix(local,hit.rgb,hit.a);
    }
    float3 base=float3(scene.sample(tap,uv).rgb);
    if(d<180. && depthM<1.8) {
        float3 through=refract(-eye,n,.75);
        float2 floorPoint=q+through.xz*(depthM/max(.1,-through.y));
        float gravel=(billow(floorPoint*18.).x-.5)*(1-smoothstep(.015,.06,footprint));
        float bars=billow(floorPoint*.47).x;
        float3 silt=channel ? float3(.12,.074,.034) : float3(.078,.061,.034);
        float3 shingle=mix(silt,float3(.35,.286,.173),saturate(.06+.6*bars+.69*gravel));
        float3 transmission=exp(-float3(3.3,2.1,1.96)*depthM);
        base*=mix(float3(1),shingle/float3(.028,.076,.055),transmission*(1-smoothstep(100.,180.,d))*(1-smoothstep(1.2,1.8,depthM)));
    }
    float3 beam;
    float3 ambient=daylight(n,v.skyLight,beam);
    beam*=cloudTransmission(p,v);
    if(d<43) beam*=shadowAt(p,float3(0,1,0),v,sun);
    float3 shine=beam*1.75*pow(saturate(dot(r,v.sun.xyz)),mix(1250.,340.,wet));
    float3 colour=mix(base,reflectedLight,fresnel)+shine;
    colour=mix(colour,(ambient+.6*beam*saturate(v.sun.y))*float3(.75,.81,.75),foam)*(1-contact);
    colour=aerialLight(colour,-eye,d,p.y,v);
    colour=throughAir(colour,-eye,d,uv,v,sunlight);
    if(v.lightUp.w>0) colour+=lightning(r,d,v);
    colour*=1.052-.23*dot(uv-.5,uv-.5);
    return half4(half3(film(colour,exposure,v.lightRight.w)),1);
}
