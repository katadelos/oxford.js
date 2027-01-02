#pragma once

#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)

// Reconstruct the shelter at the wall from the same static height
// field as the rain. Classify individual depths before filtering, so a
// roof against the street cannot invent a shelf halfway up a building.
// Return total shelter, the part immediately above, and splash from a
// projection no more than 36 cm below the face.
inline float3 rainProfile(float2 uv,float y,depth2d<float> overhead) {
    constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::nearest);
    float2 f=fract(uv*float(overhead.get_width())-.5f);
    float4 w=float4(1-f.x,f.x,1-f.x,f.x)*float4(1-f.y,1-f.y,f.y,f.y);
    float4 gap=(overhead.gather(tap,uv).wzxy-.5f)*160.f-y;
    float4 covered=smoothstep(.044f,.152f,gap);
    float4 shelf=covered*(1-smoothstep(.21f,2.4f,gap));
    float4 splash=smoothstep(.037f,.12f,-gap)*(1-smoothstep(.20f,.36f,-gap));
    return float3(dot(covered,w),dot(shelf,w),dot(splash,w));
}

// Separate the effect of accumulated deposits from today's rain and
// snow. Neither the eye nor the current sun determines an old stain.
// Keep the original sky opening for illumination. Only precipitation
// uses the returned rain and snow interception factors.
inline float2 weatherFace(Surface s,float3 axis,float3 n,float3 px,float3 py,
                          float h,float d,uint tag,float open,constant View& v,
                          depth2d<float> overhead,texture2d_array<half> materials,
                          thread float3& rgb,thread float& roughness) {
    bool masonry=(s.kind>=1 && s.kind<=4) || (s.kind>=12 && s.kind<=14) || (tag>=9 && tag<=14);
    bool timber=tag==1 || tag==2 || tag==17 || tag==18 || tag==19 || tag==25 || tag==28;
    bool metal=tag==3 || tag==5 || tag==6 || tag==15;
    if(!(masonry || timber || metal) || d>=84.f || h<-.15f) return float2(open);

    // tools/surfaces.rs traces either side of the actual member. A
    // vertically hidden sill under a taller eave is still present in
    // the local sample, even where a plan view sees only the roof.
    float occlusion=float(s.bake&7u)/7.f;
    float canopy=float((s.bake>>3)&3u)/3.f;
    float drain=float((s.bake>>6)&1u);
    float exposedEdge=float((s.bake>>7)&1u);
    float up=smoothstep(.15f,.86f,axis.y);
    float wall=1-smoothstep(.29f,.79f,abs(axis.y));
    float underside=saturate(-axis.y);
    float reach=1-smoothstep(31.f,84.f,d);
    float2 plan=s.world.xz-v.roofOrigin.xz;
    float local=1-smoothstep(25.f,36.f,max(abs(plan.x),abs(plan.y)));
    float wind=saturate(dot(axis.xz,float2(-.947f,-.321f)));
    float shelter=canopy,drip=drain*.76f;
    float bank=0,lip=0,spray=0,outer=open;
    if(local>0 && (wall>0 || up>0)) {
        constexpr sampler tap(coord::normalized,address::clamp_to_edge,filter::linear,
                              compare_func::greater_equal);
        float2 uv=.5f+plan/82.f;
        float y=s.world.y-v.roofOrigin.y;
        float z=.5f+(y+.146f)/160.f;
        if(wall>0) {
            float2 out=axis.xz/82.f;
            float2 side=float2(out.y,-out.x);
            float3 inner=rainProfile(uv+.082f*out,y,overhead);
            float3 beyond=rainProfile(uv+.366f*out,y,overhead);
            // A narrow overhang pours at its ends. Isolate changes
            // across the face without turning a long eave into a stripe.
            float2 line=uv+.137f*out;
            float a=overhead.sample_compare(tap,line-.153f*side,z);
            float b=overhead.sample_compare(tap,line+.153f*side,z);
            float ends=abs(a-b);
            float run=saturate(inner.x-beyond.x);
            float cut=saturate(inner.y-beyond.y);
            float near=wall*local;
            outer=mix(open,1-beyond.x,near);
            shelter=max(canopy,near*(.48f*inner.x+.38f*beyond.x+.14f*inner.y));
            drip=max(drip,near*saturate(.24f*run+.73f*cut+ends*(.41f+.44f*run)));
            lip=near*inner.y;
            spray=near*max(inner.z,beyond.z*(1-inner.x));
        }
        if(up>0) {
            // Where the wash runs back into a wall the back of a sill
            // stays dirty and snow collects. Four taps resolve the
            // abutment independent of the rotation of the opening.
            float2 shift=float2(.156f,.035f)/82.f;
            float2 turn=float2(shift.y,-shift.x);
            float across=overhead.sample_compare(tap,uv+shift,z)+overhead.sample_compare(tap,uv-shift,z)
                        +overhead.sample_compare(tap,uv+turn,z)+overhead.sample_compare(tap,uv-turn,z);
            bank=local*up*open*saturate((4-across)*.77f);
            outer=mix(outer,max(open,.25f*across),local*up);
        }
    }

    // Long streaks on vertical faces, granular dirt on the upward
    // return. Project in survey metres so a wet line crosses the
    // different grain directions of rail, stile and masonry unbroken.
    bool roof=abs(axis.y)>.74f,side=abs(axis.x)>abs(axis.z);
    float2 p=roof ? s.world.xz : side ? s.world.zy : s.world.xy;
    float2 dx=roof ? px.xz : side ? px.zy : px.xy;
    float2 dy=roof ? py.xz : side ? py.zy : py.xy;
    float2 rate=roof ? float2(.79f) : float2(1.61f,.089f);
    float2 trace=wallScan(materials,p*rate,float2x2(dx*rate,dy*rate),0).rg;
    float grain=trace.y;
    float pixel=max(length(px),length(py));
    if(pixel<.039f) {
        float scale=metal ? 2.f : timber ? 1.f : .49f;
        float4 grit=wallScan(materials,p*scale,float2x2(dx,dy)*scale,metal ? 10 : timber ? 3 : 15);
        grain+=(.57f*grit.r-.34f*grit.g)*(1-smoothstep(.013f,.039f,pixel));
    }
    float rivulet=smoothstep(-.048f,.204f,trace.x+.39f*grain);
    float pores=smoothstep(-.083f,.213f,-grain+.17f*trace.x);
    float splash=wall*(1-smoothstep(.045f,.49f+.23f*trace.y,h));
    float water=saturate(drip*(.32f+.68f*rivulet)+.43f*bank+.38f*spray+.51f*splash);
    float dust=saturate(.51f*shelter+.38f*lip+.27f*occlusion+.22f*underside+.51f*bank);
    float stain=reach*water*(.43f+.57f*pores);
    float soot=reach*dust*(.41f+.59f*pores)*(1-.77f*water);
    // A wash clears the softer soot, leaving chalk on the drying
    // front and a deeper mark in the pores where the flow persisted.
    rgb*=1-soot*float3(.27,.26,.24)-stain*float3(.23,.19,.27);
    roughness+=.105f*soot-.12f*stain;
    if(masonry) {
        float bloom=reach*drip*(1-smoothstep(.028f,.119f,abs(trace.x+.039f)))*pores;
        float strength=(tag==14 || s.kind==14) ? .116f : .063f;
        rgb+=max(0.f,float3(.59,.55,.46)-rgb)*(bloom*strength);
    } else {
        float wear=smoothstep(.017f,.159f,1-dot(n,axis));
        float broken=smoothstep(.025f,.28f,grain+.24f*trace.x+.13f*exposedEdge*wear);
        float loss=reach*broken*saturate(.64f*water+.29f*bank+.23f*wear+.16f*occlusion);
        if(timber) {
            bool paint=tag==1 || tag==17;
            float3 fibres=paint ? float3(.215,.122,.063) : float3(.215,.193,.149);
            rgb=mix(rgb,fibres,loss*(paint ? .34f : .22f));
            roughness+=loss*(paint ? .25f : .11f);
        } else {
            float3 oxide=tag==3 ? float3(.184,.064,.024) : tag==5 ? float3(.065,.151,.108)
                                                               : float3(.261,.265,.271);
            rgb=mix(rgb,oxide,loss*(tag==3 ? .44f : .26f));
            roughness+=.29f*loss;
        }
    }
    // The prevailing motion follows Weather.h. Driving rain reaches
    // a windward reveal that stays dry in a shower. A sloping member
    // sheds powder, a sheltered lip retains a narrow bank against it.
    float driving=v.weather.z==5 ? .61f : .26f;
    float incident=up+wall*(.24f+driving*wind);
    float access=open*(1-.58f*canopy);
    float blown=outer*driving*wind*(1-.73f*lip);
    float rain=incident*max(access,blown)+max(outer,open)*water*(.57f+.31f*rivulet);
    float hold=.91f-.25f*(1-up)-.31f*drip+.21f*bank+.095f*grain;
    float snow=hold*max(open,.18f*outer*up);
    return mix(float2(open),saturate(float2(rain,snow)),reach);
}

#endif
