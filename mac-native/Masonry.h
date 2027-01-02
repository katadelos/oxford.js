#pragma once

#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
constant constexpr bool fineRelief=true;
#else
constant constexpr bool fineRelief=false;
#endif

// Metric scans from surfaceCuts.js. Anchor the filter to the uncut plane,
// then transform both screen derivatives into each stone's bedding. A
// narrow oblique footprint needs its orientation as well as its width.
inline float2x2 scanAxes(float2 width) {
    return float2x2(float2(width.x,0),float2(0,width.y));
}

inline float4 wallScan(texture2d_array<half> materials, float2 uv, float2x2 grad, uint layer) {
    constexpr sampler scan(coord::normalized,address::repeat,filter::linear,mip_filter::linear,max_anisotropy(fineRelief ? 8 : 4));
    float4 v = float4(materials.sample(scan,uv,layer,gradient2d(grad[0],grad[1])));
    return layer == 0 ? v-0.5 : (v-128.0/255.0)*float4(1,1,2,2);
}

inline float4 wallScan(texture2d_array<half> materials, float2 uv, float2 width, uint layer) {
    return wallScan(materials,uv,scanAxes(width),layer);
}

#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
// The first variance level covers a 2x2 footprint in the original
// 1024² sheets. A resolved texel already contributes its actual slope.
// Match the material's remapped UV, including its anisotropy, and fade
// in the unresolved portion as the original footprint passes one texel.
inline float slopeVariance(texture2d_array<half> moments,float2 uv,float2x2 grad,uint layer) {
    float texels=2.f*float(moments.get_width());
    float square=max(dot(grad[0],grad[0]),dot(grad[1],grad[1]))*texels*texels;
    if(square<=1.f) return 0;
    constexpr sampler scan(coord::normalized,address::repeat,filter::linear,mip_filter::linear,max_anisotropy(8));
    float variance=float(moments.sample(scan,uv,layer,gradient2d(grad[0],grad[1])).r);
    return smoothstep(1.f,4.f,square)*variance;
}

// Three translated copies of a zero-centred scan on a triangular grid.
// Smooth weights with unit squared length preserve contrast at the
// joins. The samples only translate, so all three slopes share a frame.
// Keep the grid off the cut edges, brick bonds and surveyed wheelways.
inline float4 mineralField(texture2d_array<half> materials,float2 uv,float2x2 grad,uint layer) {
    const float2x2 skew(1.f,0.f,-.5773503f,1.1547005f);
    float2 grid=skew*(uv*.83f);
    float2 base=floor(grid),f=grid-base;
    float orientation=1;
    if(f.x+f.y>1) {
        base+=1;
        f=1-f;
        orientation=-1;
    }
    float3 w=float3(1-f.x-f.y,f);
    w=normalize(w*w*(3-2*w));
    float4 value=0;
    for(int i=0;i<3;i++) {
        float2 corner=base+orientation*float2(i==1,i==2);
        float2 offset=float2(hash(corner+11.7f),hash(corner-1.81f));
        value+=w[i]*wallScan(materials,uv+offset,grad,layer);
    }
    return layer==0 ? clamp(value,-.5f,.5f) : value;
}

// A second, finer cut carries the pits within a dressed head. Offset
// and turn the sampled grain independently of the courses. Evaluate
// tone, roughness and the surface gradient at the same physical point.
inline void mineralPores(texture2d_array<half> sheets,texture2d_array<half> moments,
                         uint layer,float2 uv,float2x2 grad,float weight,
                         thread float3& colour,thread float2& slope,
                         thread float& roughness,thread float& variance) {
    if(weight<=.001f) return;
    const float2x2 turn(.8f,.6f,-.6f,.8f);
    float2 at=turn*uv+float2(.19f,.51f);
    float2x2 cut=turn*grad;
    float4 grain=wallScan(sheets,at,cut,layer);
    float recess=smoothstep(.13f,.39f,-grain.g-.23f*grain.r);
    float gain=.169f*weight;
    colour*=1+weight*(.23f*grain.r+.054f*grain.g-.076f*recess);
    slope+=transpose(turn)*grain.ba*gain;
    roughness+=weight*(.071f*recess-.053f*grain.g);
    variance+=gain*gain*slopeVariance(moments,at,cut,layer);
}
#endif

inline float4 wallPigment(texture2d_array<half> materials, float2 uv, float2x2 grad, uint layer) {
    float2 width=abs(grad[0])+abs(grad[1]);
    float fade = 1-smoothstep(.012,.027,max(width.x,width.y));
    if (fade <= 0) return float4(0);
    uint slot = layer-1;
    float2 cell = float2(slot&1,(slot>>1)&1);
    float2 at = .5*cell+.015625+.46875*fract(uv);
    return wallScan(materials,at,grad*.46875f,pigmentBase+(slot>>2))*float4(1,1,.5,.5)*fade;
}

inline float4 wallPigment(texture2d_array<half> materials, float2 uv, float2 width, uint layer) {
    return wallPigment(materials,uv,scanAxes(width),layer);
}

// Heights in G are signed about 128/255. At arm's length, trace down
// from the tallest possible point to the first crossing, interpolating
// the hit between two heights. Keep a single offset for subpixel relief.
inline float4 reliefScan(texture2d_array<half> materials,thread float2& at,float2x2 grad,
                         uint layer,float2 relief) {
    float4 cut=wallScan(materials,at,grad,layer);
    float travel=dot(relief,relief);
    if(travel<=1e-9) return cut;
    float height=cut.g;
    float pixel2=max(1.f/(1024*1024),max(dot(grad[0],grad[0]),dot(grad[1],grad[1])));
    if(fineRelief && travel>2.25f*pixel2) {
        constexpr sampler probe(coord::normalized,address::repeat,filter::linear,mip_filter::linear);
        float mip=.5f*log2(pixel2*float(1024*1024));
        constexpr float step=1.f/5;
        float t=127.f/255;
        float gap=t-height;
        for(int i=0;i<=5;i++) {
            float sample=float(materials.sample(probe,at+relief*t,layer,level(mip)).g)-128.f/255;
            float next=t-sample;
            if(next<=0 || i==5) {
                float hit=t+step*saturate(-next/max(gap-next,1e-6f));
                height=mix(height,hit,smoothstep(2.25f,9.f,travel/pixel2));
                break;
            }
            gap=next;
            t-=step;
        }
    }
    at+=relief*height;
    return wallScan(materials,at,grad,layer);
}

// Coverage of a recessed mortar bed after shifting a ray in its plane.
inline float2 grooveCoverage(float2 border,float joint,float2 width) {
    return smoothstep(-width,width,border+joint)-smoothstep(-width,width,border-joint);
}

inline void masonryFinish(thread float3 &rgb, thread float3 &n, float3 along, float2 plane, float2x2 grad,
                          uint kind, float d, float h, texture2d_array<half> materials, uint bake,
                          float3 ray,thread float& roughness,float3 sun,thread float& shade
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                          ,texture2d_array<half> moments,thread float& subpixelVariance
#endif
                          ) {
    float2 footprint=abs(grad[0])+abs(grad[1]);
    bool brick = kind==2, rubble = kind==3, aged = kind==14;
    bool render = kind==4 || kind==12, flint = kind==13;
    bool stone = !(brick || render || flint);
    float3 dry = brick ? float3(.82,.82,.45) : rubble ? float3(.69,.88,.78) :
                 flint ? float3(.12,.52,.18) : kind==4 ? float3(.78,.77,.92) : float3(.62,.89,.68);
    float lime = 0;
    if (stone && rgb.r>.19) {
        lime = smoothstep(.19,.39,rgb.r)*smoothstep(.04,.14,rgb.r-rgb.b)*
               smoothstep(.5,.69,rgb.g/rgb.r)*smoothstep(.21,.38,rgb.b/rgb.r);
        rgb = mix(rgb,float3(.776,.637,.419),.18*lime*(aged ? .06 : rubble ? .61 : 1.0));
    }
    float detail = 1-smoothstep(55.0,135.0,d);
    float face = 1-smoothstep(235.f,535.f,d);
    uint layer = brick ? 1 : rubble ? 4 : stone ? 5 : 3;
    float rate = brick ? 4.0 : rubble ? 1.0/1.8 : stone ? 2.0 : 1.0;
    float4 bed(0), rock(0);
    float4 pigment(0);
    float2 faceUV=plane*rate;
    float pixel=max(footprint.x,footprint.y);
    float2 rake=-float2(dot(ray,along),ray.y)/max(.32,-dot(n,ray));
    float2 nearRake=rake*(1-smoothstep(.002,.011,pixel));
    roughness=brick ? .82 : rubble ? .86 : flint ? .52 : render ? .81 : .74;
    float cloud=.5, streak=.5, wash=.5, patina=.5;
    // The wash runs across many courses. Keep its filtered relief and
    // staining as the individual beds become too small to distinguish.
    if (face>0) {
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
        bed=mineralField(materials,plane*.213f,grad*.213f,0)*face;
#else
        bed = wallScan(materials,plane*.213,grad*.213f,0)*face;
#endif
        float far=face-detail;
        cloud+=.55*bed.r;
        streak+=far*bed.g;
        float weather=(bed.r+.012*face)*(render ? .48 : brick ? .63 : .92);
        rgb*=1+(1-detail)*(weather+float3(.26,.34,.45)*bed.g);
    }
    if (detail>0) {
        rock = reliefScan(materials,faceUV,grad*rate,layer,render ? .003*nearRake : float2(0))*detail;
        if (render || flint) pigment=wallPigment(materials,faceUV,grad,3)*detail;
        float2 run(.73,.065);
        float drip = wallScan(materials,plane*run,scanAxes(run)*grad,0).r;
        cloud = saturate(cloud+detail*(noise(plane*.56)-.5));
        streak = saturate(streak+detail*drip*1.7);
    }
    if (face>0) {
        wash = smoothstep(.16,.81,.48*cloud+.52*streak+.21*rock.r);
    }
    float base = 1-smoothstep(.05,1.2+1.15*cloud,h);
    float deposit = float((bake>>3)&3)/3*(.16+.18*streak)*(1-.55*wash);
    float flow = float((bake>>6)&1)*smoothstep(.35,.82,streak+.18*bed.r);
    float damp = saturate((.68*base+.56*flow)*dry.x);
    float grime = .071+.068*cloud+.048*streak+.28*base+deposit*(.57+.57*streak+.28*bed.r+.25*rock.r);
    if (!brick) grime+=.09*(1-smoothstep(2.0,12.0,h))-.067*wash;
    float2 scale = brick ? float2(.228,.076) : rubble ? float2(.323,.162) : float2(.567,.258);
    float span = max(footprint.x/scale.x,footprint.y/scale.y);
    float fade = detail*(1-smoothstep(brick ? .38 : .24,brick ? 1.58 : .91,span));
    float2 slope(0);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    // Slope variance scales with the square of the bump strength.
    // Where the course resolves, replace the broad face moment with
    // separate measurements of the dressed head and its mortar.
    float faceGain=dry.y*detail;
    float faceWeight=(stone || brick) ? 1-fade : 1;
    if(faceGain*faceWeight>.001f)
        subpixelVariance+=faceGain*faceGain*faceWeight*slopeVariance(moments,faceUV,grad*rate,layer);
#endif
    if (brick && fade<1) {
        float3 fired = rgb*(1+.19*bed.r+.16*(wash-.5));
        rgb = mix(mix(fired,float3(.29,.248,.201),.176)*.92,rgb,fade);
    }
    if (flint && fade>0 && footprint.y<.12) {
        // Knapped flints nest in pale lime. The nearest two centres
        // define each exposed face and the narrow rim around its edge.
        float grit = .5+rock.r+.33*rock.g;
        float2 p = plane/float2(.178,.134)+.23*(float2(noise(plane*11),noise(plane*17))-.5)+.072*(grit-.5);
        float2 grid=floor(p), local=fract(p), chip(0), id(0);
        float first=9, second=9;
        for (int j=-1;j<=1;j++) for (int i=-1;i<=1;i++) {
            float2 q(i,j), key=grid+q;
            float2 delta=local-q-.15-.7*float2(hash(key),hash(key+71));
            float dist=dot(delta,delta);
            if (dist<first) { second=first; first=dist; chip=delta; id=key; }
            else second=min(second,dist);
        }
        float tone=hash(id+37), size=hash(id+11);
        float edge=min((second-first)*.55,.31+.19*size-first);
        float blur=.012+min(.13,footprint.y*2.1);
        float core=smoothstep(.052-blur,.085+blur,edge);
        float rim=smoothstep(.02,.07,edge)*(1-smoothstep(.07,.125,edge));
        float visible=fade*(1-smoothstep(.035,.12,footprint.y));
        float3 face=mix(float3(.81,.89,1),float3(1.16,.98,.84),size)*(.21+.72*tone*tone+.15*grit);
        float3 mortar=float3(1.42,1.34,1.19)*(.78+.45*grit);
        rgb*=mix(float3(1),mix(mortar,face,core)*(1-.26*rim),visible);
        float2 at=(plane+tone)/.375;
        float4 cut=reliefScan(materials,at,grad*(1.f/.375f),2,nearRake*(.004/.375));
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
        float gain=.57f*visible*core;
        subpixelVariance+=gain*gain*slopeVariance(moments,at,grad*(1.f/.375f),2);
#endif
        pigment=mix(pigment,wallPigment(materials,at,grad*(1.f/.375f),2),visible*core);
        rgb*=1+visible*core*(.76*cut.r+.12*cut.g);
        patina=mix(.5,tone,visible);
        slope=visible*(chip*(.21*core+.63*rim)-core*.57*cut.ba);
    } else if (render && fade>0) {
        float scour=smoothstep(.18,.54,.43*flow+.24*base-.71*rock.g+.06*streak);
        patina=.5+rock.r;
        rgb*=1+fade*(.84*rock.r+.042*rock.g+.073*(wash-.5)-float3(.14,.17,.19)*scour);
    } else if ((stone || brick) && fade>0) {
        // Pair courses to share each irregular boundary. Brick alternates
        // full stretchers with half-width headers on a 58 mm offset.
        float2 uv=plane+(rubble ? .026 : brick ? .004 : .006)*bed.rg+.003*rock.rg;
        float4 cleave(0);
        if (rubble) {
            float2 freq(.41,1.62);
            cleave=wallScan(materials,plane*freq+bed.rg*.04,scanAxes(freq)*grad,0);
            uv+=float2(.019*rock.r,.009*cleave.r+.025*bed.r);
            uv+=rake*(.012*cleave.r+.006*rock.g)*(1-smoothstep(.006,.029,pixel));
        }
        float row=uv.y/scale.y;
        float2 cell,local,size;
        if(brick) {
            // The two halves of every brick pair have the same span.
            // Keep the header bond, skip the irregular stone divisions.
            float odd=step(1.f,row-2*floor(row*.5f));
            scale.x*=1-.5*odd;
            uv.x+=.058*odd;
            cell=floor(float2(uv.x/scale.x,row));
            local=uv-scale*cell;
            size=scale;
        } else {
            float pairY=floor(row*.5);
            float splitY=1+(rubble ? .75 : .32)*(hash(float2(pairY,12))-.5);
            float odd=step(splitY,row-2*pairY), course=2*pairY+odd;
            if (rubble) scale.x*=.63+.74*hash(float2(course,4));
            uv.x+=scale.x*(.63*odd+.74*hash(float2(course,7)));
            float pairX=floor(.5*uv.x/scale.x);
            float splitX=1+(rubble ? 1.21 : .86)*(hash(float2(pairX,course)+.31)-.5);
            float2 split(splitX,splitY), next(step(splitX,uv.x/scale.x-2*pairX),odd);
            cell=2*float2(pairX,pairY)+next;
            local=uv-scale*(2*float2(pairX,pairY)+next*split);
            size=scale*mix(split,2-split,next);
        }
        if (rubble && size.y>.153) {
            float wedge=hash(cell+53);
            if (wedge<.32) {
                float part=size.y*(.29+.42*wedge/.32)+.016*(local.x/size.x-.5);
                if (local.y<part) size.y=part;
                else { local.y-=part; size.y-=part; cell.y+=127; }
            }
        }
        float2 border=min(local,size-local), side=sign(local-.5*size);
        float tint=hash(cell+29), heat=hash(cell+3);
        patina=hash(cell+17);
        float chip=smoothstep(.135,.39,-bed.g-.54*rock.r-.48*cleave.g);
        float joint=brick ? .0046 : rubble ? .0045+.003*patina : .0031;
        joint+=chip*(rubble ? .014 : .007)*dry.z*(.54+patina+.31*damp);
        if (rubble) border-=.39*max(0.0,.024+.016*heat-border.x-border.y);
        float2 width=max(footprint*.54,float2(.00075));
        float bevel=rubble ? .013+.009*tint : brick ? .0035 : .005;
        // Inside the dressed face both ends of each filtered interval
        // saturate to one. Only evaluate the profiles within reach of a
        // joint, including its bevel and the full filter width.
        float2 groove=0, shoulder=0;
        if(any(border-joint<width+bevel)) {
            groove=grooveCoverage(border,joint,width);
            shoulder=smoothstep(-width-bevel,width,border+joint)-smoothstep(-width,width+bevel,border-joint);
        }
        float seam=max(groove.x,groove.y);
        float edge=max(shoulder.x,shoulder.y), rim=(edge-seam)*(1-chip);
        float across=rubble && heat<.5 ? -1.0 : 1.0;
        float2x2 bedding=float2x2(across,(.5f-heat)*(brick ? .047f : .16f),0.f,1.f);
        float2 at=bedding*local*rate+float2(tint,patina);
        float2x2 stoneGrad=bedding*grad*rate;
        float depth=rubble ? .011 : brick ? .003 : .0023;
        float4 cut=reliefScan(materials,at,stoneGrad,layer,bedding*nearRake*(depth*rate));
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
        if(seam<1)
            subpixelVariance+=dry.y*dry.y*fade*(1-seam)*slopeVariance(moments,at,stoneGrad,layer);
#endif
        cut.ba=transpose(bedding)*cut.ba;
        pigment=wallPigment(materials,at,stoneGrad,layer)*(1-seam)*fade;
        rock=mix(rock,cut,fade*(1-seam));
        float3 unit=rgb;
        if (brick) {
            unit*=mix(float3(.72,.83,.94),float3(1.31,1.08,.9),heat)*(.74+.43*patina+.10*tint);
            if (patina<.065) unit*=float3(.64,.71,.82);
            unit*=1+.83*cut.r+float3(.044,.13,.25)*cut.g+.055*bed.g;
            float fire=1-smoothstep(.002,.016+min(.008,footprint.y),min(border.x,border.y));
            unit*=1-float3(.053,.107,.125)*fire*(.3+heat);
        } else {
            float3 grey=mix(float3(.88,.935,1.025),float3(1.08,1.035,.91),heat);
            grey*=1+(rubble ? .54 : .32)*(tint-.5)+.81*cut.r+.12*cut.g;
            if(lime>0) {
                float3 buff=mix(float3(1.042,1.06,1.14),float3(1.012,.932,.795),heat);
                buff*=1+(rubble ? .44 : .175)*(tint-.5)+.81*cut.r+.095*cut.g;
                buff*=1-float3(.064,.125,.205)*smoothstep(.13,.43,-cut.g+.41*cut.r);
                grey=mix(grey,buff,lime);
            }
            unit*=grey;
            if (rubble) {
                float iron=smoothstep(.52,.94,heat+.25*cut.g);
                float shell=smoothstep(.13,.37,-cleave.r-.56*cut.g);
                unit*=mix(float3(.966,.983,1.026),float3(1.069,.99,.899),iron);
                unit*=1+.32*cleave.r+.18*cut.g+.21*rock.g-.17*shell;
            }
        }
        slope=side*(shoulder-groove*.96)*fade*(rubble ? .66 : .54);
        // The mortar scan cannot change a solid stone. Defer both its
        // grain and its normal lookup to the filtered width of the joint.
        float3 colour=unit;
        if(seam>0) {
            float3 mortar=brick ? float3(.29,.248,.201) : rgb*(rubble ? 1.05 : .67+.15*lime);
            float recess=brick ? .003 : rubble ? .0085 : .0038;
            float4 sand=wallScan(materials,plane-recess*nearRake,grad,3);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
            subpixelVariance+=dry.y*dry.y*fade*seam*slopeVariance(moments,plane-recess*nearRake,grad,3);
#endif
            rock.ba=mix(rock.ba,sand.ba,seam);
            colour=mix(unit,mortar*(1+.36*sand.g+.53*sand.r),seam);
            // A ray into the recessed bed can meet the neighbouring
            // stone. Resolve both its colour and slope only in the joint.
            if(d<24 && max(width.x,width.y)<.018) {
                float reach=(1-smoothstep(9.,24.,d))*(1-smoothstep(.004,.018,max(width.x,width.y)));
                float2 shift=-rake*recess;
                float2 inset=border-side*shift;
                float2 bedFace=grooveCoverage(inset,joint,width);
                float2 reveal=reach*groove*(1-bedFace);
                colour=mix(colour,unit*.68,max(reveal.x,reveal.y));
                slope-=sign(float2(dot(ray,along),ray.y))*reveal*fade*.79;
                // The second ray leaves the *visible* mortar point
                // towards the sun. At a crossing either joint admits it.
                float cosine=dot(n,sun);
                if(cosine>0) {
                    float2 cast=float2(dot(sun,along),sun.y)*(recess/max(.045f,cosine));
                    float2 opening=grooveCoverage(inset-side*cast,joint,width);
                    float blocked=max(bedFace.x,bedFace.y)-max(opening.x,opening.y);
                    shade=reach*fade*seam*max(0.f,blocked);
                }
            }
        }
        if(damp>.15 && damp<.61) {
            float salts=smoothstep(.15,.36,damp)*(1-smoothstep(.36,.61,damp));
            float chalk=salts*(.17*seam+.065*smoothstep(.07,.31,rock.g-bed.r));
            colour=mix(colour,float3(.74,.69,.58),chalk);
        }
        colour*=1-(.33-.08*lime)*edge+.31*rim-.19*chip*edge;
        if (rubble) colour*=1-.19*seam-.062*edge+.12*rim*side.y;
        rgb=mix(rgb,colour,fade);
        roughness+=fade*(.1*seam+.05*chip-.072*rim);
        if (brick) slope*=1-smoothstep(.31,.82,span);
        if (rubble) slope+=fade*(1-seam)*(float2(patina-.5,heat-.5)*float2(.165,.21)
                                      +(local/size-.5)*.215-float2(.18,.48)*cleave.ba);
    }
    rgb*=max(float3(.46),1+.78*pigment.rgb);
    // Small cavities receive less of the diffuse dome even when a
    // cloud deck suppresses the direct highlight on their upper edge.
    float pit=smoothstep(.045,.31,-rock.g+.12*rock.r);
    rgb*=1+detail*(.12*rock.g-.15*pit);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    if(pixel<.011f) {
        float frequency=brick ? 10.3f : rubble ? 3.71f : 6.17f;
        float strength=detail*(1-smoothstep(.0017f,.011f,pixel));
        float2 fine=0;
        mineralPores(materials,moments,flint ? 2u : layer,plane*frequency,grad*frequency,
                     strength*(render ? .56f : .92f),rgb,fine,roughness,subpixelVariance);
        slope-=fine;
    }
#endif
    slope-=dry.y*(rock.ba+(.07+.54*(1-detail))*bed.ba);
    n=normalize(n+along*slope.x+float3(0,slope.y,0));
    float crust=clamp(grime*(.81+.32*cloud+.33*(patina-.5)-.17*bed.r-.2*rock.r),0.0,.82);
    if (render || flint) crust*=flint ? .68 : .54;
    float shelter=smoothstep(.11,.53,deposit+.13*(streak-.5)-.18*bed.r);
    float foot=base*smoothstep(.14,.67,base+.58*bed.r+.25*rock.g);
    crust*=mix(1.0,.31+max(.45*shelter,.51*foot),lime);
    if (aged) {
        float runoff=smoothstep(.33,.78,streak+.27*rock.r-.22*bed.g);
        crust=min(.82,crust*1.26+(.045+max(foot*.36,shelter*.46))*(.44+.83*runoff)+.105*detail*runoff*cloud);
    }
    float moss=smoothstep(.47,.75,base*.36+deposit*.21+bed.r*.51+rock.g*.24+.3*damp);
    rgb*=1-(.14*damp+.09*flow);
    rgb*=1-float3(.41,.29,.46)*moss;
    rgb=mix(rgb,float3(.036,.035,.031),min(.94,crust*(1-.28*flow)))*(1-.17*shelter);
    roughness+=pigment.a-.07*rock.g+.13*crust-.21*damp-.13*flow;
}
