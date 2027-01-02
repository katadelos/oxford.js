#pragma once

// The three sheets from landscape/sett.js carry linear albedo and the
// measured shape of each head in alpha. The 512-pixel swatch spans four
// metres of granite or six groups of pitched river pebbles.
constexpr sampler courses(coord::normalized,address::repeat,filter::linear,mip_filter::linear,max_anisotropy(fineRelief ? 8 : 4));
constexpr sampler relief(coord::normalized,address::repeat,filter::linear,mip_filter::linear);

// Intersect the eye ray with the high points first. Interpolate the last
// crossing to keep a slowly moving view from stepping between layers.
inline float2 roadHit(texture2d_array<half> heights,uint layer,float2 uv,float2 travel,float lod) {
    constexpr float step=1.f/5;
    float2 top=uv-.5f*travel;
    // Only a crown in the highest fifth can use the top sample. For
    // every other hit the first depth is already a positive bracket.
    float first=1-step-float(heights.sample(relief,top+travel*step,layer,level(lod)).r);
    float adjacent=first<=0 ? 0.f : 2*step;
    float other=1-adjacent-float(heights.sample(relief,top+travel*adjacent,layer,level(lod)).r);
    float t=first<=0 ? step : 2*step;
    float prev=first<=0 ? other : first;
    float gap=first<=0 ? first : other;
    // UNorm heights guarantee a crossing by the fifth depth. Each ray
    // retains its first crossing and all rays share the interpolation.
    if(gap>0) {
        t=3*step;
        prev=gap;
        gap=1-t-float(heights.sample(relief,top+travel*t,layer,level(lod)).r);
        if(gap>0) {
            t=4*step;
            prev=gap;
            gap=1-t-float(heights.sample(relief,top+travel*t,layer,level(lod)).r);
            if(gap>0) {
                t=1;
                prev=gap;
                gap=-float(heights.sample(relief,top+travel,layer,level(lod)).r);
            }
        }
    }
    return top+travel*(t+step*gap/max(prev-gap,1.e-6f));
}

struct Road {
    float wheel, depression, shade, sealing, rail;
};

// The horses take alternate steps down the centre between the cart
// wheels. A shod hoof leaves an open heel and a broken toe edge, with
// a wider smear where the earth squeezed out around the shoe. Use the
// street's uninterrupted chainage so the stride carries through a turn.
inline float2 hoofMark(float station,float lateral,float side,float blur,float crumbs) {
    if(abs(lateral)>.36f || blur>=.079f) return 0;
    float stride=station/.744f+side*.27f;
    float step=floor(stride);
    float2 seed=float2(hash(float2(step,side)),hash(float2(side,step+43)));
    float left=fract(.5f*step)>.25f ? 1.f : -1.f;
    float2 q=float2((fract(stride)-.5f)*.744f+(seed.x-.5f)*.244f,
                    lateral+left*.116f+(seed.y-.5f)*.136f);
    q.y+=q.x*(.29f*seed.x-.145f);
    float r=length(float2(.84f*q.x,q.y));
    float shape=abs(r-(.054f+.011f*crumbs));
    float edge=.0025f+.54f*blur;
    float shoe=1-smoothstep(-edge,edge,max(shape-.0105f,-q.x-.048f));
    float kick=1-smoothstep(.046f,.10f+.27f*blur,r+.023f*crumbs);
    float load=smoothstep(.14f,.78f,seed.y+.22f*crumbs)*(1-smoothstep(.016f,.079f,blur));
    return float2(shoe,kick)*load;
}

inline Road carriageway(float2 p,float2 lane,uint material,float finish,
                       float2 dx,float2 dy,float2 ux,float2 uy,
                       float3 ray,float d,float3 sun,float grain,
                       texture2d_array<half> sheets,texture2d_array<half> roadRims,
                       texture2d_array<half> heights,StreetNoise lattice,
                       thread float3& rgb,
                       thread float3& n,thread float& roughness
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                       ,texture2d_array<half> moments,thread float& subpixelVariance
#endif
                       ) {
    // Some passages, yards and bridge decks use an authored UV frame
    // and the local tint of the approach road instead of a survey strip.
    bool deck=material==18 || material==19;
    if(deck) finish=float(material==18);
    uint kind=uint(finish);
    bool gravel=kind==6;
    float breadth=fract(finish)*64;
    // Reuse the surface gradients taken before the material branches.
    // The two lane charts only swap axes or scale by a power of two.
    float2 coords=deck ? 4*lane : lane.yx;
    float2 sx=deck ? 4*ux : ux.yx,sy=deck ? 4*uy : uy.yx;
    float across=abs(lane.y),blur=abs(sx.x)+abs(sy.x);
    float bed=kind==3 ? .995f : kind==5 ? 1.1f : min(1.78f,.175f*breadth);
    uint surface=kind==0 || gravel ? 0 : kind==2 ? 2 : 1;
    if(kind>=3 && across>bed+.022f*grain) surface=kind==4 ? 2 : 0;
    bool blocks=surface==1,pebbles=surface==2;
    // Work in the original 512² height field. One period spans half
    // the sheet in both directions, including the anisotropic gradients.
    constexpr float size=512.f;
    float rate=pebbles ? .311f : .25f;
    uint layer=roadBase+surface;
    float height=blocks ? .026f : pebbles ? .036f : .012f;

    // The mitre chart fans around bends. Recover both gradients of the
    // chart in world coordinates once, for view, sun and facet normals.
    float2x2 chart=float2x2(1.f);
    float2 uv=p,du=dx,dv=dy;
    // Open junctions use the survey axes. Their world eastings lose
    // whole courses if passed through the half-precision lane offset.
    if((blocks && breadth>0) || deck) {
        float determinant=dx.x*dy.y-dx.y*dy.x;
        if(abs(determinant)>1.e-12f) {
            chart=float2x2(sx*dy.y-sy*dx.y,sy*dx.x-sx*dy.x)*(1/determinant);
            uv=coords;
            du=sx;
            dv=sy;
        }
    }
    float pixel=sqrt(max(dot(du,du),dot(dv,dv)));
    float detail=1-smoothstep(.028f,.106f,pixel);
    float drift=lattice.at(p,0)-.5f,dust=lattice.at(p,1)-.5f;
    uv=(uv+(blocks ? .017f : .012f)*float2(drift,dust))*rate;
    du*=rate;
    dv*=rate;
    constexpr float texel=1.f/size;
    float lod=log2(max(1.f,pixel*rate*size*.75f));
    // Only the fine grit channel contributes. Fetch it while the view
    // ray is being intersected, independently of the displaced stone.
    float grit=0;
    if(surface!=0) grit=float(heights.sample(courses,p*.25f,0,gradient2d(dx*.25f,dy*.25f)).r)-.5f;
    float close=1-smoothstep(.015f,.046f,pixel);
    float3 axis=n;
    if(close>0 && surface!=0) {
        float2 travel=chart*ray.xz*(height*rate*close*axis.y/max(.19f,-dot(axis,ray)));
        uv=roadHit(heights,surface,uv,travel,lod);
    }
    float4 head=float4(sheets.sample(courses,uv*.5f,layer,gradient2d(du*.5f,dv*.5f)));
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    // Road moments already include the physical height of the 512²
    // crown. Its four copies share the full 1024² material chart.
    float crownVariance=d<110.f ? slopeVariance(moments,uv*.5f,float2x2(du,dv)*.5f,layer) : 0;
#endif
    if(surface==0) grit=head.a-.5f;
    float wheel=0;
    float2 shoe=0;
    if(breadth>0 && d<110 && !gravel && blur<.46f) {
        wheel=wheelWear(p,breadth,across,blur,dust,grain+grit,kind==3,lattice);
        wheel*=1-smoothstep(47.f,110.f,d);
        float span=max(blur,abs(sx.y)+abs(sy.y));
        if(fineRelief && breadth>1.95f && span<.079f) {
            float split=clamp(.236f*breadth,1.54f,3.5f)*smoothstep(4.1f,6.3f,breadth);
            float side=split>.36f && lane.y<0 ? -1.f : 1.f;
            float run=side*lane.y-split;
            if(abs(run)<.65f) {
                run+=.45f*(lattice.at(p,2)-.5f)+.058f*dust;
                shoe=hoofMark(side*lane.x,run,side,span,grain+grit);
                // Tracks cross and break up as one line divides in two.
                shoe*=smoothstep(.033f,.31f,abs(split-.36f));
            }
        }
    }
    float gutter=breadth>0 ? 1-smoothstep(.06f,.39f,breadth*.5f-across+dust*.067f) : 0;
    float slot=kind==3 ? 1-smoothstep(.048f,.096f,abs(across-.61f)) : 0;
    float edging=kind>=3 && kind<=5 ? 1-smoothstep(.017f,.15f,abs(across-bed+.064f*dust)) : 0;
    float hollow=surface==0 ? 0.f : 1-smoothstep(.29f,.63f,head.a);
    float polish=wheel*(1-hollow);
    float wash=smoothstep(-.024f,.43f,-dust-.28f*drift+.43f*grit+.19f*grain);
    float fines=wash*(.18f+.41f*gutter+.38f*hollow)+.23f*edging;
    float3 soil=float3(.212,.149,.084)*(1+.38f*grit+.21f*grain+.16f*dust);
    if(deck) {
        rgb*=head.rgb*(1+.26f*drift);
    } else if(gravel) {
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
        float2x2 gravelGrad=float2x2(dx,dy)*(1.f/2.46f);
        if(d<110.f) subpixelVariance+=.35f*.35f*slopeVariance(moments,p/2.46f,gravelGrad,7);
#else
        float2x2 gravelGrad=scanAxes((abs(dx)+abs(dy))/2.46f);
#endif
        float4 chips=wallScan(sheets,p/2.46f,gravelGrad,7);
        float3 stone=wallPigment(sheets,p/2.46f,gravelGrad,7).rgb;
        rgb=head.rgb*float3(1.05,.96,.83)*max(float3(.28),1+.8*chips.r+.24*chips.g+stone);
        n=normalize(n-float3(chips.b,0,chips.a)*.35);
    } else if(surface==0) {
        float3 metal=head.rgb*float3(.69,.71,.78);
        rgb=mix(metal,soil,breadth<3.6f ? .69f : .14f);
    } else {
        rgb=head.rgb*((kind==3 ? .73f : 1.f)*(1+.32f*grit));
    }
    rgb*=1+.22f*drift+.12f*dust+.11f*grain-.17f*gutter-.21f*slot-.12f*polish;
    float contact=0, shade=0, scatter=0, lee=0;
    if(detail>0) {
        // One texel on each side resolves the return at a bruised edge.
        // Increase the baseline with the pixel footprint, so distant
        // roughness takes over without glittering when the camera moves.
        float step=max(texel,.52f*pixel*rate);
        half4 rim;
        // At mip zero all four taps share the packed neighbour field.
        // Beyond it blend the two adjacent levels at the same positions.
        if(lod==0) {
            rim=roadRims.sample(relief,uv,surface,level(0));
        } else {
            float2 u=float2(step,0),v=float2(0,step);
            rim=half4(heights.sample(relief,uv-u,surface,level(lod)).r,
                      heights.sample(relief,uv+u,surface,level(lod)).r,
                      heights.sample(relief,uv-v,surface,level(lod)).r,
                      heights.sample(relief,uv+v,surface,level(lod)).r);
        }
        float2 slope=float2(rim.yw-rim.xz)*(.5f*height*rate/step);
        // A sett texel is nearly 8 mm across. Layer the surveyed stone's
        // finer grain onto the displaced head, leaving the joints clear.
        // Loose gravel carries its own mineral scan above.
        float fine=(1-hollow)*(1-smoothstep(.004f,.024f,pixel));
        if(fineRelief && !gravel && fine>0) {
            uint mineral=blocks ? 13 : pebbles ? 2 : 9;
            float scale=1/(rate*metres[mineral]);
            float2x2 grad=float2x2(du,dv)*scale;
            float4 rock=wallScan(sheets,uv*scale,grad,mineral);
            float4 colour=wallPigment(sheets,uv*scale,grad,mineral);
            float grainWeight=fine*(1-.46*polish);
            rgb*=1+grainWeight*(.52*rock.r+.68*colour.rgb+.10*rock.g);
            float gain=grainWeight*(surface==0 ? .22 : .77);
            slope+=rock.ba*gain;
            scatter=grainWeight*(colour.a-.087*rock.g);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
            crownVariance+=gain*gain*slopeVariance(moments,uv*scale,grad,mineral);
            if(pixel<.009f) {
                float poreRate=(blocks ? 5.57f : pebbles ? 9.23f : 3.29f)/rate;
                float pores=grainWeight*(1-smoothstep(.0018f,.009f,pixel));
                mineralPores(sheets,moments,mineral,uv*poreRate,float2x2(du,dv)*poreRate,
                             pores*.73f,rgb,slope,scatter,crownVariance);
            }
#endif
        }
        slope=transpose(chart)*slope;
        // The ground normal points down the grade in plan. A raised
        // shoulder across that flow catches wash against its upper side.
        lee=detail*saturate(26*dot(slope,axis.xz));
        float slopeLimit=rsqrt(max(1.f,dot(slope,slope)*.72f));
        float3 tilt=float3(slope.x,0,slope.y);
        n=normalize(n-(tilt-n*dot(n,tilt))*(detail*slopeLimit*(1-.34f*fines)));
        contact=detail*saturate(.72f*(dot(float4(rim),float4(1))-4*head.a));
        // Follow the beam out of a rut, accounting for the road grade.
        // Once above the tallest possible crest, skip the remaining taps.
        float rise=dot(axis,sun)/max(.1f,axis.y);
        if(rise>0 && close>0) {
            float2 light=chart*sun.xz*rate;
            float room=(1-head.a)*height;
            float gap=0;
            for(float run=.012f;run<.06f;run*=2) {
                if(room<=run*rise+.0005f) break;
                float crest=heights.sample(relief,uv+run*light,surface,level(lod)).r;
                gap=max(gap,(crest-head.a)*height-run*rise);
            }
            shade=close*smoothstep(.0005f,.004f+.16f*pixel,gap);
        }
    }
    rgb*=1-.24f*hollow-.42f*contact;
    roughness=clamp(.95f-.51f*head.a-.15f*polish+.13f*hollow+.12f*(1-detail)+scatter,.28f,.99f);
    float basin=(.52f-head.a)*height*23+.18f*hollow+.12f*fines+.14f*slot+.18f*gutter;
    float sealing=gravel ? .072f : surface==0 ? .24f : blocks ? .84f : .71f;
    // Runoff collects behind the downhill row of setts, in the tram
    // groove and beside the kerb. The fines are granular in quiet patches
    // but smear and polish beneath a passing wheel. Project the sediment
    // in site metres across changes of paving and across mitred courses.
    float4 silt=0;
    if(pixel<.167f) {
        float scale=1/metres[15];
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
        silt=mineralField(sheets,p*scale,float2x2(dx,dy)*scale,15)*(1-smoothstep(.059f,.167f,pixel));
#else
        silt=wallScan(sheets,p*scale,float2x2(dx,dy)*scale,15)*(1-smoothstep(.059f,.167f,pixel));
#endif
    }
    float trapped=saturate(.64f*hollow+.74f*contact+.68f*gutter+.43f*slot+.57f*edging+.43f*lee);
    float crust=smoothstep(.035f,.32f,-silt.r-.39f*grain-.31f*grit+.34f*silt.g);
    float clots=smoothstep(.16f,.44f,drift+.39f*dust+.28f*silt.g-.38f*grain);
    float tracked=saturate(wheel+.81f*shoe.x+.24f*shoe.y);
    float spill=clots*(.36f+.64f*crust)*(.71f+.29f*wheel);
    float retention=1-.53f*smoothstep(.029f,.157f,length(axis.xz));
    float earth=.093f+retention*(.26f*wash+.33f*fines)+.32f*trapped+.37f*spill+.29f*shoe.y;
    earth+=crust*(.12f+.26f*wash+.21f*trapped);
    float soot=.061f+.32f*trapped+.25f*spill+.16f*crust+.29f*slot;
    soot+=wheel*(.22f+.32f*clots)+(.66f*shoe.x+.15f*shoe.y)*(1-.61f*hollow);
    streetDeposit(rgb,n,roughness,silt,earth,soot,tracked);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    // A bend stretches the across-course direction. Carry that local
    // change of scale into the unresolved slopes as well as the normal.
    float stretch=.5f*(dot(chart[0],chart[0])+dot(chart[1],chart[1]));
    float gain=1-.34f*fines;
    subpixelVariance+=crownVariance*gain*gain*min(2.f,stretch);
#endif
    // A wheel compresses the loose binding into the stone. The remaining
    // silt wicks water, while hollows left in mud hold small pools.
    basin+=.12f*shoe.x+.078f*edging+.061f*spill;
    sealing*=1-.33f*saturate(earth)*(1-tracked);
    return {tracked,basin,shade,sealing,slot};
}

// Covered Market. The one-foot quarry grid and spalled corners are
// in the source geometry. Follow each tile's own firing and rounded lip.
inline void quarryFloor(Surface s,float2 pixel,float grain,texture2d_array<half> sheets,
                        thread float3& rgb,thread float3& n,thread float& roughness) {
    float2x2 grad=float2x2(dfdx(s.world.xz),dfdy(s.world.xz));
    float2x2 chart=float2x2(dfdx(s.uv),dfdy(s.uv));
    float firing=hash(floor(s.uv))-.5f;
    float2 f=fract(s.uv),edge=min(f,1-f);
    float2 bed=(s.world.xz+firing*float2(1.83,-.74))/.5375f;
    float4 face=wallScan(sheets,bed,grad*(1.f/.5375f),6);
    float4 fired=wallPigment(sheets,bed,grad*(1.f/.5375f),6);
    float2 blur=max(float2(.002),(abs(chart[0])+abs(chart[1]))*.57f);
    float fade=1-smoothstep(.24f,.74f,max(blur.x,blur.y));
    float gap=.008f+.004f*smoothstep(.14f,.37f,-face.g);
    float2 joint=smoothstep(-blur,blur,edge+gap)-smoothstep(-blur,blur,edge-gap);
    float seam=fade*max(joint.x,joint.y);
    float tread=smoothstep(.014f,.068f,min(edge.x,edge.y)+.033f*grain);
    float rubbed=tread*fade*smoothstep(-.19f,.29f,grain+.31f*face.g);
    float pores=smoothstep(.056f,.29f,-face.g-.36f*face.r);
    float3 kiln=float3(.22,.29,.34)*firing*fade+fired.rgb+1.44*face.r;
    rgb*=max(float3(.35),1+kiln+.091f*grain+.05f*rubbed-.17f*pores-float3(.05,.09,.125)*(1-tread));
    rgb=mix(rgb,float3(.141,.103,.078),seam);
    n=normalize(n-float3(face.b,0,face.a)*(1.19f-.7f*rubbed)*fade*(1-seam));
    roughness=clamp(.77f+.15f*seam-.235f*rubbed+.13f*pores+.92f*fired.a,.38f,.95f);
    // The market channels have 192 mm inverts in two-foot lengths.
    // Follow the straight, low centre under the ironwork. Tile cuts
    // against a stall can be as narrow but retain the one-foot gauge.
    float2 size=bedSize(bedFrame(grad,chart));
    float channel=smoothstep(.42f,.55f,size.y)*(1-smoothstep(.20f,.25f,size.x));
    float trough=channel*(1-smoothstep(.055f,.43f,abs(f.x-.5f+.071f*grain)));
    float width=max(pixel.x,pixel.y);
    float print=fineRelief && width<.105f ? bootMarks(s.world.xz,s.uv,width,grain)*(1-channel) : 0;
    float residue=saturate(.79f*trough+.49f*seam+.38f*pores+.44f*(1-tread));
    trackedDirt(rgb,n,roughness,s.world.xz,grad,sheets,.83f*fade,residue,print);
}
