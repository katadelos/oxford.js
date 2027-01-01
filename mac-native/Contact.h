#pragma once

struct Contact {
    float loss,upward;
};

struct WheelPose {
    float4 centre, inverse;
    float4 axles; // rear and front half-track, then longitudinal offsets
    float4 gear;  // car profile, or shaft bearing, pair offset and reach
};

struct VehicleField {
    float4 grid;
    uint bins[256];
    WheelPose bodies[32];
    float4 skids[49]; // OxfordSkids. The marks remain after the vehicle has left.
    float4 headlamps[12];
};

inline float tyreInk(float3 p,constant VehicleField& field) {
    float4 bounds=field.skids[0];
    if(any(p.xz<bounds.xy)||any(p.xz>bounds.zw)) return 0;
    float ink=0;
    for(uint i=1;i<49;i+=2) {
        float4 a=field.skids[i],b=field.skids[i+1];
        if(a.w==0) break;
        float3 d=p-a.xyz;
        if(abs(d.y)>.13f) continue;
        float along=abs(dot(d.xz,b.xy))-b.z;
        float across=abs(abs(dot(d.xz,float2(-b.y,b.x)))-abs(b.w));
        float tread=1-smoothstep(.024f,.052f,across);
        if(b.w<0 && across<.26f) {
            float splash=fract(dot(floor(p.xz*52.f),float2(.75487f,.56984f)));
            tread=max(tread,(1-smoothstep(.055f,.26f,across))*(.14f+.48f*smoothstep(.71f,.98f,splash)));
        }
        tread*=1-smoothstep(.012f,.082f,along);
        ink=max(ink,a.w*tread*(1-smoothstep(.065f,.13f,abs(d.y))));
    }
    return ink;
}

// Paired road lamps are dynamic even when the street exposure is cached.
// A local depth test between the lamp and receiver clips the beam at the
// wheels of a vehicle in front and the kerb beside the entrance to a yard.
inline float3 roadLamps(float3 p,float3 n,float3 colour,constant VehicleField& field,
                        constant View& v,depth2d<float> depth) {
    constexpr sampler point(coord::normalized,address::clamp_to_zero,filter::nearest);
    float energy=0;
    for(uint i=0;i<12;i+=2) {
        float4 a=field.headlamps[i];
        if(a.w==0) break;
        float4 b=field.headlamps[i+1];
        float3 delta=p-a.xyz;
        float d=dot(delta.xz,b.xy);
        float reach=b.w<2 ? 4.5f : 17.f;
        if(d<0 || d>reach) continue;
        float wide=b.w<2 ? .86f : .26f;
        float side=dot(delta.xz,float2(-b.y,b.x));
        float h=(delta.y-d*(b.z-.14f))/(.24f+d*wide*.74f);
        float2 u=(side+float2(-a.w,a.w))/(.21f+d*wide);
        float2 lobes=1-smoothstep(.08f,1.f,u*u+h*h);
        float gain=(lobes.x+lobes.y)*(1-smoothstep(.65f*reach,reach,d));
        if(gain<=0) continue;
        float cosine=max(0.f,dot(n,-delta)/max(.01f,length(delta)));
        if(cosine<=0) continue;
        float blocked=0;
        for(uint j=1;j<=6;j++) {
            float4 q=project(p+.04f*n-delta*(float(j)*.128f),v);
            if(q.w<=0 || any(abs(q.xy)>q.ww)) break;
            float2 uv=q.xy/q.w*float2(.5f,-.5f)+.5f;
            float gap=q.w-.04f/max(1.e-6f,depth.sample(point,uv,level(0)));
            blocked=max(blocked,smoothstep(.05f,.16f,gap)*(1-smoothstep(.4f,.94f,gap)));
        }
        energy+=(1-blocked)*b.w*gain*cosine/(1+dot(delta,delta));
    }
    // Estimate diffuse pigment from the cached scene, preserving detail
    // when the unlit surface has fallen below the night exposure.
    float3 tint=.055f+min(float3(.47f),sqrt(max(colour,0.f))*.62f);
    return energy*float3(1,.71,.39)*tint*v.skyLight.direct.w;
}

inline float ellipse2(float2 p,float2 radius) {
    float2 a=p/radius;
    return dot(a,a);
}

// Screen depth sees the mudguard instead of the tyre's contact point.
// Reconstruct the web patches on the actual receiver, in the same tilted
// axle plane used to draw this pose. A wall, the chassis itself and
// another level of a bridge are outside the receiving volume.
inline float motorContact(float3 p,constant WheelPose& car) {
    float3 delta=p-car.centre.xyz;
    if(dot(delta,delta)>36.f) return 1;
    float3 q=turn(delta,car.inverse);
    if(abs(q.y)>.14f) return 1;
    float4 ax=car.axles,g=car.gear;
    if(g.w < -1) {
        bool cat=g.w == -2;
        q*=g.x;
        if(abs(q.z)>(cat?.42f:1.55f) || abs(q.x)>(cat?.235f:.44f)) return 1;
        float4 x=cat ? float4(-.036,-.035,.036,.035) : float4(.205,.184,-.205,-.184);
        float4 dx=(q.x-x)*(cat?1.f/.057f:1.f/.181f);
        float4 dz=(q.z-ax)*(cat?1.f/.082f:1.f/.247f);
        float4 weight=unpack_unorm4x8_to_float(as_type<uint>(g.z));
        float4 edges=saturate(1.f-dx*dx-dz*dz);
        float shade=.51f*dot(weight,edges*edges);
        if(cat) {
            float body=saturate(1.f-ellipse2(q.xz,float2(.23f,.4f)));
            shade+=.31f*body*body;
        }
        return 1.f-min(.76f,shade)*(1.f-smoothstep(.022f,cat?.068f:.14f,abs(q.y)));
    }
    float4 r2;
    float other=1;
    if(g.w>0) {
        bool dray=g.w>2;
        float2 rear=float2(abs(q.x),q.z-ax.z);
        float2 axle=float2(q.x,q.z-ax.w);
        float2 front=float2(dot(axle,g.xy),dot(axle,float2(-g.y,g.x)));
        front.x=abs(front.x);
        float2 horse=float2(front.x-g.z,front.y+g.w);
        r2.x=dray ? ellipse2(q.xz,float2(1.48,2.86)) : ellipse2(rear,float2(1.46,1.87));
        float2 tyre=dray ? float2(.212,.46) : float2(.102,.254);
        r2.y=ellipse2(rear-float2(ax.x,0),tyre);
        r2.z=ax.y>0 ? ellipse2(front-float2(ax.y,0),tyre) : 1;
        r2.w=ellipse2(horse,float2(.79,1.71));
        if(g.z>0) other=ellipse2(horse+float2(2*g.z,0),float2(.79,1.71));
    } else {
        // Reflect into one quadrant. Only the nearest tyre can overlap,
        // while all three underbody patches may darken the central floor.
        float2 uv=abs(q.xz);
        float2 rim=uv-float2(q.z<0 ? ax.y : ax.x,ax.z);
        if(g.w<0) {
            float2 hull=uv*g.xy;
            r2=float4(dot(hull,hull),ellipse2(rim,float2(.12,.31)),1,1);
        } else {
            float across=uv.x*g.x;
            float3 along=(uv.y+ax.z*float3(-.82f,0,.82f))*g.y;
            r2=float4(ellipse2(rim,float2(.228,.379)),across*across+along*along);
        }
    }
    if(all(r2>=1.f)) return 1;
    float4 light=1-.47f*powr(1-sqrt(min(r2,1.f)),float4(1.35f));
    float ground=car.centre.w*(1-smoothstep(.045f,.14f,abs(q.y)));
    if(other<1) light.w*=1-.47f*powr(1-sqrt(other),1.35f);
    return mix(1.f,light.x*light.y*light.z*light.w,ground);
}

inline float vehicleContact(float3 p,float up,constant VehicleField& field) {
    if(up<.35f) return 1;
    int2 cell=int2(floor(p.xz*.125f)-field.grid.xy);
    if(any(uint2(cell)>=16u)) return 1;
    uint mask=field.bins[cell.y*16+cell.x];
    if(!mask) return 1;
    float light=1;
    do {
        light*=motorContact(p,field.bodies[ctz(mask)]);
        mask&=mask-1;
    } while(mask);
    return mix(1.f,light,smoothstep(.35f,.84f,up));
}

template <typename T>
inline T occlusion(T projection,T length2,T delta,float metres,float pitch,float radius) {
    T cosine=projection*rsqrt(max(length2,1e-6));
    T metric=metres/max(.001,1+pitch*delta);
    T distance2=length2*metric*metric;
    T angle=saturate(cosine-.085);
    T falloff=saturate(1-distance2/(radius*radius));
    // A hoof touching the road intercepts most of the adjacent sky.
    // The same silhouette a few centimetres above it casts a softer tone.
    T reach=saturate(1-distance2/.018);
    return angle*falloff*falloff*(1+reach*(1.15-.56*angle));
}

// Perspective-correct displacement from a receiver to a depth sample.
// Depth stores .04/z. With inverse depth differences in pixel units, the
// displacement is (offset,0) - ray*delta, scaled by the *sample's* metres
// per pixel. The dot product and length share the same distance factor.
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
// Integrate blocked arcs in four planes through the viewing ray (GTAO,
// Jimenez et al.). Each half-plane has one horizon. Several depth samples
// on the same return wall therefore describe just one loss of skylight.
// Sample its outgoing radiance before local fill or display mapping.
inline float4 localHorizons(depth2d<float> depth,texture2d<half> scene,float3 n,float2 centre,
                             float2 scale,float2 ray,float inv,float pitch,float metres,float z,
                             constant View& v) {
    constexpr sampler point(coord::normalized,address::clamp_to_zero,filter::nearest);
    float3 view=normalize(float3(ray,1));
    float3 vertical=float3(v.right.y,-v.up.y,v.forward.y);
    float facing=saturate(-dot(n,view));
    float radius=min(.74f+.006f*z,.19f+metres*122.f);
    float span=clamp(radius/metres,7.f,118.f);
    float inverse=1.f/(inv*pitch);
    float returnWeight=1-smoothstep(17.f,40.f,z);
    float4 sum=0;
    // Stagger the near and far distances between slices. The same
    // receiver uses the same pattern at rest and throughout a pan.
    const float2 bearings[]={{.980785f,.195090f},{.555570f,.831470f},
                             {-.195090f,.980785f},{-.831470f,.555570f}};
    const float2 rings[]={{.027f,.43f},{.096f,.72f},{.052f,.29f},{.14f,.56f}};
    for(uint i=0;i<4;i++) {
        // Rotate a uniform set of bearings into the actual view plane.
        // Perspective stretches the sample pattern at the image edges.
        float tz=-dot(view.xy,bearings[i]);
        float3 axis=float3(bearings[i]+view.xy*(tz/(1+view.z)),tz);
        float2 step=axis.xy-axis.z*ray;
        float side=dot(n,axis);
        float norm=rsqrt(max(1.e-7f,facing*facing+side*side));
        float2 nearStep=round(step*(1.4f+span*rings[i].x));
        float2 farStep=round(step*(1.4f+span*rings[i].y));
        for(int sign=-1;sign<=1;sign+=2) {
            float tangent=side*sign;
            float lower=-tangent*norm, horizon=lower;
            float3 source=0;
            float separation=0;
            for(uint j=0;j<2;j++) {
                float2 offset=(j==0 ? nearStep : farStep)*float(sign);
                float2 uv=(centre+offset)*scale;
                float d=depth.sample(point,uv,level(0));
                float delta=(d-inv)*inverse;
                float3 h=float3(offset-ray*delta,-delta);
                if(d<=0 || dot(h,n)<=.075f) continue;
                float metric=metres*inv/d;
                float r2=dot(h,h);
                float along=-dot(view,h);
                // A thin spindle in front of a distant wall has little
                // thickness. Shorten the range along the view direction.
                float distance2=r2*metric*metric;
                float forward=max(0.f,along)*metric;
                float range2=distance2+.72f*forward*forward;
                float fade=saturate(1.27f*(1-range2/(radius*radius)));
                float raised=mix(lower,along*rsqrt(r2),fade);
                if(raised>horizon) {
                    horizon=raised;
                    source=float3(offset,d);
                    separation=distance2;
                }
            }
            if(horizon<=lower) continue;
            // With theta from the eye direction, integrate 2*N.L*sin(theta)
            // between the tangent plane and the horizon. Their angular
            // separation follows from a single cosine difference.
            float c=min(1.f,horizon),s=sqrt(max(0.f,1-c*c));
            float arc=acos(clamp((facing*s-tangent*c)*norm,-1.f,1.f));
            float area=max(0.f,c*(facing*c+tangent*s)+tangent*arc);
            // A ledge removing upper sky matters more than a kerb cutting
            // off ground bounce. Centre the weight on the diffuse lobe.
            float height=dot(vertical,axis*(s*sign)-view*c);
            float sky=1+.35f*(height-.667f*dot(vertical,n))*(1-v.lightRight.w);
            float reach=returnWeight*(1-smoothstep(.05f,.49f,separation));
            if(area*reach>.025f) {
                // Extrapolate the emitter plane back to this pixel. We
                // can see a rail's bright face from here, but the paving
                // behind it cannot. Use the outward quad at the horizon.
                float2 quadrant=select(float2(-1),float2(1),source.xy>=0);
                float2 pixel=centre+source.xy;
                float4 q=depth.gather(point,(pixel+.5f*quadrant)*scale);
                if(quadrant.x<0) q=q.yxwz;
                if(quadrant.y<0) q=q.wzyx;
                float2 slope=(q.zx-source.z)*quadrant*inverse;
                float above=(inv-source.z)*inverse+dot(slope,source.xy);
                float edge=smoothstep(5.f,17.f,max(abs(slope.x),abs(slope.y)));
                area*=1-.43f*edge*reach;
                float facingSource=(1-edge)*smoothstep(.02f,.15f*length(source.xy),above);
                if(facingSource>0) {
                    half4 sample=scene.sample(point,pixel*scale,level(0));
                    float3 light=float3(sample.rgb);
                    // Glass carries no diffuse fraction. Cap glints and
                    // lamp intensities without changing the return hue.
                    float peak=max(light.r,max(light.g,light.b));
                    float limit=mix(.85f,.082f,v.lightRight.w);
                    float diffuse=saturate(8.f*float(sample.a))*min(1.f,limit/max(peak,.001f));
                    sum.rgb+=light*(area*diffuse*reach*facingSource);
                }
            }
            sum.a+=area*sky;
        }
    }
    return sum*.125f;
}
#else
inline float4 covered(float4 x,float4 y,float4 delta,float2 ray,float4 normal,
                      float metres,float pitch,float radius) {
    // Entire rings on one flat wall or road plane have no positive
    // projection. Their depth taps still detect any crossing silhouette.
    float4 projection=normal.x*x+normal.y*y+normal.w*delta-.08f;
    if(!any(projection>0.f)) return 0;
    float4 dx=x-ray.x*delta,dy=y-ray.y*delta;
    return occlusion(projection,dx*dx+dy*dy+delta*delta,delta,metres,pitch,radius);
}
#endif

inline Contact contactShade(depth2d<float> depth,float z,float2 pixel,float2 scale,float2 screen,constant View& v,
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                            texture2d<half> scene,thread float3& colour,float ambientFraction,
#endif
                            float2 ahead=0) {
#if defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
    // Keep whole 2x2 groups active where we exchange the wider samples.
    if(quad_min(z)>=62.) return {0,0};
#else
    if(z>=62.) return {0,0};
#endif
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::nearest);
#if defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
    float2 centre=pixel;
#else
    float2 centre=floor(pixel)+.5;
#endif
    float2 ray=(2*centre*scale-1)*float2(v.right.w,v.up.w);
    float pitch=2*v.up.w*scale.y,metres=pitch*z;
    float inv=.04/z, multiplier=1/(inv*pitch);
    // Inverse depth varies linearly across a flat facet. Take the shorter
    // step on each side, so a passing silhouette cannot tip the pavement.
    float2 lo=(depth.gather(tap,(centre-.5)*scale).xz-inv)*multiplier;
#if !defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
    ahead=depth.gather(tap,(centre+.5)*scale).zx;
#endif
    float2 hi=(ahead-inv)*multiplier;
    bool2 positive=abs(hi)<abs(lo);
    float2 gradient=select(-lo,hi,positive);
    float4 normal=float4(-gradient,dot(gradient,ray)-1,1);
    normal*=rsqrt(dot(normal.xyz,normal.xyz));
    float up=dot(normal.xyz,float3(v.right.y,-v.up.y,v.forward.y));

    // On each axis the neighbour defining the tangent is on that plane,
    // so its projection is zero before subtracting the bias. Only the
    // opposing two samples can occlude. Flat facets need neither falloff.
    float2 delta=select(hi,lo,positive);
    float2 side=select(float2(1),float2(-1),positive);
    float2 projection=normal.xy*side+normal.w*delta-.08f;
    float joint=0;
    if(any(projection>0.f)) {
        float2 along=side-ray*delta,across=ray.yx*delta;
        float2 length2=along*along+across*across+delta*delta;
        float2 close=occlusion(projection,length2,delta,metres,pitch,.18);
        joint=dot(close,float2(.145))*min(1.,.034/metres);
    }
    // A single pixel wire can be isolated in both axes. Neither side
    // then defines a reliable plane, so leave that fine silhouette alone.
    float trust=1-smoothstep(10.,37.,max(abs(gradient.x),abs(gradient.y)));
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    float loss=0;
    if(ambientFraction>0 && trust>0) {
        float4 wall=localHorizons(depth,scene,normal.xyz,centre,scale,ray,inv,pitch,metres,z,v);
        float visibility=saturate(1-wall.a)*(1-joint);
        float blocked=min(.78f,1-visibility);
        // Recover a bounded pigment estimate from linear scene light.
        // The alpha fraction excludes the direct beam and specular light.
        // Charge the return once, on the share of sky the wall replaced.
        float luminance=dot(colour,float3(.2126f,.7152f,.0722f));
        float3 pigment=min(.78f,colour*rsqrt(max(.052f,2*luminance)));
        float3 bounce=.67f*wall.rgb*pigment*sqrt(ambientFraction);
        float fade=trust*(1-smoothstep(29.f,62.f,z));
        colour+=fade*(bounce-colour*(blocked*ambientFraction));
    }
#else
    // Use a fixed pattern in source pixels. Its three rings resolve the
    // edges of a wheel spoke, the foot of a tyre and the underside of
    // the carriage without the crawling noise of a temporal spiral.
    float radius=min(.53+.009*z,.21+metres*117);
    float span=clamp(radius/metres,9.,112.);
#if defined(__ENVIRONMENT_TV_OS_VERSION_MIN_REQUIRED__)
    // The four immediate neighbours above still belong to this receiver.
    // Distribute the larger rings across the quad, exchanging only an
    // occlusion value and depth. Do not cross a wheel or window edge.
    uint2 lane=uint2(screen)&1u;
    float sign=lane.x ? 1.f : -1.f;
    float4 x=round((lane.y ? float4(-.038,.143,.24,-.22) : float4(.052,.127,-.418,.085))*(span*sign));
    float4 y=round((lane.y ? float4(.091,.24,-.61,-.082) : float4(.024,-.13,.041,-.32))*(span*sign));
    float4 sample;
    for(uint i=0;i<4;i++)sample[i]=depth.sample(tap,(centre+float2(x[i],y[i]))*scale);
    float local=dot(covered(x,y,(sample-inv)*multiplier,ray,normal,metres,pitch,radius),float4(2.38/4.));
    float4 levels=float4(quad_shuffle(z,0),quad_shuffle(z,1),quad_shuffle(z,2),quad_shuffle(z,3));
    float4 shade4=float4(quad_shuffle(local,0),quad_shuffle(local,1),quad_shuffle(local,2),quad_shuffle(local,3));
    float4 weights=saturate(1.-abs(levels-z)/(.018+4.*metres));
    float shade=joint+dot(weights,shade4)/dot(weights,float4(1));
#else
    const float2 axes[]={{.052,.024},{-.038,.091},{.127,-.13},{.143,.24},{-.418,.041},{.24,-.61}};
    float4 blocked=0;
    for(int i=0;i<6;i+=2) {
        float2 a=round(axes[i]*span),b=round(axes[i+1]*span);
        float4 sample=float4(depth.sample(tap,(centre-a)*scale),depth.sample(tap,(centre+a)*scale),
                             depth.sample(tap,(centre-b)*scale),depth.sample(tap,(centre+b)*scale));
        blocked+=covered(float4(-a.x,a.x,-b.x,b.x),float4(-a.y,a.y,-b.y,b.y),
                         (sample-inv)*multiplier,ray,normal,metres,pitch,radius);
    }
    float shade=joint+dot(blocked,float4(2.38/12.));
#endif
    float loss=min(.64,shade/(1+.63*shade))*(1-smoothstep(24.,62.,z));
#endif
    // A folded metal panel or carved edge may have no rectangular UV
    // chart. Opposing inverse-depth slopes cancel on a flat surface.
    // Turn the light across a convex fold only when both neighbours
    // meet within a few millimetres. Never soften a gap with its backdrop.
    if(metres<.012f && v.lightRight.w<1) {
        float2 width=max(abs(lo),abs(hi));
        float2 bend=smoothstep(.16f,.87f,-lo-hi)*(1-smoothstep(.004f,.014f,width*metres))
                    *(1-smoothstep(3.f,6.f,width));
        if(any(bend>0)) {
            float2 slope=mix(gradient,.5f*(hi-lo),bend);
            float3 turn=normalize(float3(-slope,dot(slope,ray)-1));
            float3 daylight=float3(dot(v.sun.xyz,v.right.xyz),-dot(v.sun.xyz,v.up.xyz),
                                   dot(v.sun.xyz,v.forward.xyz));
            float direct=saturate(dot(turn,daylight))-saturate(dot(normal.xyz,daylight));
            float diffuse=dot(turn-normal.xyz,float3(v.right.y,-v.up.y,v.forward.y));
            float weight=(1-v.lightRight.w)*(1-smoothstep(.003f,.012f,metres));
            float exposure=saturate(v.skyLight.beam.g*1.4f);
            loss-=weight*(.14f*diffuse+.27f*direct*exposure);
        }
    }
    return {loss*trust,up};
}

// Under a closed sky the same overhead projection that shelters the
// carriage from rain also resolves the parts hidden from the camera.
// Keep a narrow core under feet and spread the loss of diffuse sky over
// the road. Sample on the moving shadow grid, independent of scene scale.
inline float2 movingShelter(float3 p,float up,constant View& v,depth2d<float> moving) {
    float2 plan=p.xz-planCentre(v.sunOrigin.xyz,moving);
    float edge=max(abs(plan.x),abs(plan.y));
    if(edge>=41) return 1;
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::linear,compare_func::greater_equal);
    float2 uv=plan/82+.5;
    float height=p.y-v.sunOrigin.y;
    // The first comparison also controls splash visibility. Keep its
    // lower threshold, sharing the projection and edge fade with the tent.
    float fade=smoothstep(33.,41.,edge);
    float open=mix(moving.sample_compare(tap,uv,(height+.045f)/160+.5),1.f,fade);
    if(up<.06) return float2(.8+.2*open,open);
    float z=(height+.095)/160+.5;
    float2 a=float2(.145,.061)/82,b=float2(a.y,-a.x);
    float light=moving.sample_compare(tap,uv-a,z)+moving.sample_compare(tap,uv+a,z)
               +moving.sample_compare(tap,uv-b,z)+moving.sample_compare(tap,uv+b,z);
    float ground=smoothstep(.06,.76,up)*(1-fade);
    // A high-sided carriage masks the zenith as well as the oblique
    // sky. The centre of the tyre footprint survives the wider filter.
    float shade=(1-.25*light)*.31+(1-open)*.078;
    return float2(.80+.20*open-ground*shade,open);
}
