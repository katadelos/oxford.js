#pragma once
#include "Edges.h"

// Physical scan layers in lighting/surfaceCuts.js, indexed by the
// finish from architecture/materials.js. Cut slate (22) has no laps.
constant uint scanLayer[] = {5,12,11,10,16,10,8,6,13,5,4,1,3,2,5,8,13,12,14,14,21,10,16,
                            23,24,11,22,0,11,18};
constant float metres[] = {1,.25,.375,1,1.8,.5,.5375,2.46,1.25,2.5,.5,.5,.5,1.075,1.5,2.04,.5925,2,.25,1.26,2};

// Continue the seeded patches and crossed blades of the web terrain
// between the rooted tufts. Each scale fades with its projected width.
inline float2 pasture(thread float3& rgb,float2 p,float2 land,float2 dx,float2 dy,
                      float d,float weight,texture2d_array<half> materials,
                      texture2d_array<half> heights) {
    float pixel=sqrt(max(dot(dx,dx),dot(dy,dy)));
    float strength=weight*(1-smoothstep(112.f,190.f,d))*(1-smoothstep(1.4f,3.5f,pixel));
    if(strength<=.002f) return 0;
    float hold=billow(float2x2(.31,.12,-.14,.18)*land).x-.5f;
    if(pixel<1.2f)
        hold+=.58f*(billow(land*float2(.81,.9)).x-.5f)*(1-smoothstep(.44f,1.2f,pixel));
    rgb*=1+strength*hold*float3(-.54,-.41,-.25);

    const float2x2 turn(.8,.6,-.6,.8);
    float stain=billow(p*.28f).x-.5f;
    float broken=.21f*stain, dust=0;
    if(pixel<.64f) {
        float3 dry=billow(p*1.74f);
        dust=.66f*dry.x+.34f*billow(turn*(p*(1.74f*2.13f)+.15f*dry.yz)).x-.5f;
        constexpr sampler tap(coord::normalized,address::repeat,filter::linear,mip_filter::linear,max_anisotropy(4));
        float grit=float(heights.sample(tap,p*.25f,0,gradient2d(dx*.25f,dy*.25f)).r)-.5f;
        float chips=float(heights.sample(tap,turn*p*.104f,0,gradient2d(turn*dx*.104f,turn*dy*.104f)).r)-.5f;
        float detail=float(materials.sample(tap,p*.83f,0,gradient2d(dx*.83f,dy*.83f)).r)-.5f;
        broken+=(.32f*grit+.23f*detail+.21f*chips+.17f*dust)*(1-smoothstep(.16f,.64f,pixel));
    }
    rgb*=1+strength*broken;

    float cover=weight*(1-smoothstep(33.f,71.f,d))*(1-smoothstep(.085f,.24f,pixel));
    if(cover<=.01f) return 0;
    float3 tuft=billow(turn*p*float2(3.1,5.6));
    float2 lay=p+.016f*tuft.yz;
    // Differentiate each folded leaf in its own grain. The seed already
    // supplies the derivatives, even in quads straddling a bare path.
    float stems=0;
    float2 slope=transpose(turn)*(tuft.yz*float2(3.1,5.6))*.003f;
    if(pixel<.119f) {
        float3 thatch=billow(turn*lay*float2(21,6));
        float visible=1-smoothstep(.032f,.119f,pixel);
        stems=(thatch.x-.5f)*visible;
        slope+=transpose(turn)*(thatch.yz*float2(21,6))*(.004f*visible);
        if(pixel<.039f) {
            float3 blade=billow(lay*float2(11,63));
            float fine=.81f*(1-smoothstep(.008f,.039f,pixel));
            stems+=(blade.x-.5f)*fine;
            slope+=blade.yz*float2(11,63)*(.004f*fine);
        }
    }
    float shade=.34f*(tuft.x-.5f)+.51f*stems;
    float dry=smoothstep(.14f,.56f,stems+.37f*dust+.19f*stain);
    rgb*=1+cover*(shade-.084f+dry*float3(.21,.064,-.072));
    return slope*(cover*(1-smoothstep(.024f,.1f,pixel))*rsqrt(1+3*dot(slope,slope)));
}

// A close may be one surveyed colour for several hundred metres. Let the
// lengths of drier grass and the short, darker hollows continue beyond the
// last resolvable blade. Both are anchored to the ground through a turn.
inline void groundFinish(thread float3& rgb,thread float3& n,thread float& roughness,
                         float2 p,float2 land,float2 dx,float2 dy,float3 eye,float d,
                         texture2d_array<half> materials,texture2d_array<half> heights) {
    float2 width=abs(dx)+abs(dy);
    float grass=smoothstep(-.018,.037,rgb.g-rgb.r*.89)*smoothstep(.008,.082,rgb.g-rgb.b);
    float3 swatch=rgb;
    // Pasture seen from above exposes the shaded bases between leaves.
    // Keep the survey's straw and stubble colours in the arable fields.
    float cover=grass*(.55f+.45f*smoothstep(24.f,145.f,d));
    rgb*=1-cover*float3(.254f,.174f,.06f);
    float pixel=max(.0001,max(width.x,width.y));
    float reach=1-smoothstep(56.,107.,d);
    if(reach<=0 && (grass<=0 || pixel>=34.)) return;
    uint layer=grass>.47 ? 20 : rgb.r-rgb.g>.0405 ? 17 : 7;
    float2 slope=0;
    float tuft=0;
    if(grass>0 && pixel<34.) {
        // Two independently oriented scans replace two procedural noise
        // octaves. Filter the height slopes at the same scale as the colour.
        constexpr sampler repeatMip(coord::normalized,address::repeat,filter::linear,mip_filter::linear);
        const float2x2 sweep(.878,.479,-.479,.878);
        const float2x2 lay(.769,-.639,.639,.769);
        float2 bed=sweep*p*float2(.0041,.0068);
        float4 run=float4(materials.sample(repeatMip,bed,0,level(max(2.7,log2(pixel*6.96)))))-.5;
        float rough=grass*(1-smoothstep(13.,34.,pixel));
        float patches=run.r+.01;
        float straw=run.g+.004;
        float2 tilt=transpose(sweep)*run.ba*.43;
        if(pixel<3.4) {
            float2 tufts=lay*p*float2(.032,.048);
            float4 clump=float4(materials.sample(repeatMip,tufts,20,level(max(1.7,log2(pixel*49.15)))))-128./255.;
            float visible=1-smoothstep(1.2,3.4,pixel);
            tuft=visible*(clump.g+.002);
            straw+=visible*(clump.r+.020);
            tilt+=transpose(lay)*clump.ba*(.69*visible);
        }
        // Broken straw catches warm light where the sward dries. The
        // exposed tips stand slightly above the shaded bases of a clump.
        float dry=patches+.48*straw+.55*tuft;
        float3 growth=float3(.78,.52,.24)*dry+.37*straw+.34*tuft;
        rgb*=max(float3(.45),1+rough*growth);
        slope=rough*tilt;
        if(d<190 && layer==20) {
            float green=smoothstep(-.052,.025,swatch.g-swatch.r)*smoothstep(.035,.094,swatch.g-swatch.b);
            float hay=.59*smoothstep(.092,.21,swatch.g-swatch.b)*(1-smoothstep(.08,.14,swatch.r-swatch.g));
            slope+=pasture(rgb,p,land,dx,dy,d,grass*max(green,hay),materials,heights);
        }
    }
    if(reach>0) {
        float rate=1./metres[layer];
        float2 uv=p*rate;
        float2x2 grad=float2x2(dx,dy)*rate;
        // A grazing view peers between the tips. Move both the pigment
        // and the normal by the relief of the same physical cut.
        float2 parallax=0;
        if(layer==20 && pixel<.02)
            parallax=eye.xz*(.038*rate*(1-smoothstep(.003,.02,pixel))/max(.26,dot(n,eye)));
        float4 turf=reliefScan(materials,uv,grad,layer,parallax);
        float4 pigment=wallPigment(materials,uv,grad,layer);
        float recess=smoothstep(.018,.24,-turf.g);
        rgb*=max(float3(.24),1+reach*(turf.r+pigment.rgb-.16*recess+grass*.12*turf.g));
        slope+=turf.ba*(.71*reach);
        roughness=.84+.36*pigment.a+grass*(.048*recess-.07*tuft);
    }
    float3 tilt=float3(slope.x,0,slope.y);
    n=normalize(n-(tilt-n*dot(tilt,n)));
}
// Perceptual roughness, cut relief and capillary uptake from lighting/fabric.js.
constant float3 substrate[] = {
    {.83,.18,.55},{.43,.42,.16},{.63,.74,.72},{.49,.43,.04},{.69,.64,.09},{.33,.14,.02},
    {.49,.43,.04},{.75,.57,.59},{.76,.35,.55},{.74,.89,.62},{.86,.88,.69},{.82,.82,.82},
    {.81,.77,.78},{.52,.52,.12},{.74,.89,.62},{.49,.43,.04},{.76,.35,.55},{.43,.42,.16},
    {.63,.74,.72},{.63,.74,.72},{.16,.70,.02},{.21,.07,.04},{.69,.64,.09},
    // Leather, linen, varnished timber, fired glaze, leaf, cut varnished board, end grain.
    {.57,.39,.21},{.89,.6,.72},{.35,.17,.09},{.27,.68,.043},{.76,.12,.043},{.35,.17,.09},
    {.82,.74,.67}
};
constant constexpr uint lastFinish=sizeof(substrate)/sizeof(substrate[0])-1;
static_assert(sizeof(scanLayer)/sizeof(scanLayer[0])==lastFinish+1, "Incomplete finish table");

inline uint finishIndex(uint kind) {
    return kind>=32 && kind<=32+lastFinish ? kind-32 : 0;
}

inline float fixtureGloss(uint tag) {
    if(tag==5 || tag==20) return .83f;
    if(tag==3) return .44f;
    if(tag==6 || tag==15) return .32f;
    if(tag==21 || tag==25 || tag==28) return .57f;
    if(tag==23) return .34f;
    if(tag==24) return .085f;
    if(tag==26) return .65f;
    return 0.f;
}

// Both caps of a sawn member carry the same metre coordinates from the
// heart of the tree. Keep that origin fixed in the mirror as well.
inline void endGrainFinish(thread float3& rgb,float2 uv,float2 dx,float2 dy,float reach,
                           texture2d_array<half> materials) {
    uint layer=scanLayer[29];
    float rate=5.f/metres[layer];
    float fibre=wallScan(materials,uv*rate,float2x2(dx,dy)*rate,layer).r;
    float radius=length(uv)+.002f*fibre;
    float rings=sin(radius*1450.f+1.6f*sin(radius*104.f));
    float2 span=abs(dx)+abs(dy);
    float detail=1-smoothstep(.0006f,.003f,max(span.x,span.y));
    rgb*=1-reach*(.085f+.14f*fibre+.099f*detail*rings);
}

// Brushed, Ceramic, Leather and Linen in lighting/surfaceCuts.js.
constant float2 fittingMetres[] = {float2(.2),float2(.2375),float2(.4),float2(.2707,.2713)};
constant constexpr uint firstFitting=sizeof(metres)/sizeof(metres[0]);
static_assert(firstFitting+sizeof(fittingMetres)/sizeof(fittingMetres[0])==pigmentBase,
              "Incomplete material atlas");

inline bool scannedFitting(uint tag) {
    return scanLayer[tag]>=firstFitting;
}

inline float fittingGloss(uint tag,float rough) {
    // The lantern exponent follows the worn glaze and high spots.
    // Reserve a value of one for transmission through glass.
    return clamp(fixtureGloss(tag)+.74f*(substrate[tag].x-rough),.026f,.95f);
}

// Project the scans through the crown of an upholstered panel and around
// turned fittings. Brush marks follow the horizontal axis on upright faces.
// Accumulate signed slopes in the same frame before tilting the normal.
inline void fittingFinish(thread float3& rgb,thread float3& n,thread float& roughness,
                          float3 p,float3 dx,float3 dy,float3 eye,uint tag,texture2d_array<half> materials
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
                          ,texture2d_array<half> moments,thread float& variance
#endif
                          ) {
    uint layer=scanLayer[tag];
    float2 rate=1/fittingMetres[layer-firstFitting];
    float3 weights=smoothstep(.31f,.86f,abs(n));
    weights/=weights.x+weights.y+weights.z;
    float3 slope=0;
    float4 pigment=0;
    float2 cut=0;
    float depth=tag==23 ? .00075f : tag==24 ? .00043f : 0.f;
    float strength=substrate[tag].y;
    float reach=1-smoothstep(.006f,.026f,max(length(dx),length(dy)));
    if(reach<=0) return;
    float shift=reach*depth/max(.3f,dot(eye,n));
    for(uint i=0;i<3;i++) {
        float w=weights[i];
        if(w<=0) continue;
        float3 u=i==0 ? float3(0,0,1) : float3(1,0,0);
        float3 v=i==1 ? float3(0,0,1) : float3(0,1,0);
        float2 uv=float2(dot(p,u),dot(p,v))*rate;
        float2x2 grad(float2(dot(dx,u),dot(dx,v))*rate,float2(dot(dy,u),dot(dy,v))*rate);
        float2 ray=float2(dot(eye,u),dot(eye,v))*rate*shift;
        float4 grain=reliefScan(materials,uv,grad,layer,ray);
        cut+=w*grain.rg;
        slope+=w*(grain.b*u+grain.a*v);
        pigment+=w*wallPigment(materials,uv,grad,layer);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
        float gain=strength*w*reach;
        variance+=gain*gain*slopeVariance(moments,uv,grad,layer);
#endif
    }
    // The hide has a wider spread of pigment and roughness than the
    // glaze or weave. Keep the depth of the dyed leather in the troughs.
    float gain=tag==23 ? .42f : tag==26 ? .50f : tag==20 ? .72f : .82f;
    float wear=tag==23 ? .44f : .82f;
    rgb*=max(float3(.28f),1+reach*(gain*(cut.r+pigment.rgb)+.083f*cut.g));
    n=normalize(n-strength*reach*(slope-n*dot(n,slope)));
    roughness=clamp(roughness+reach*(wear*pigment.a-.061f*cut.g),.11f,.98f);
}

inline void leafFinish(thread float3& rgb,thread float3& n,thread float& roughness,
                       float3 p,float3 width,texture2d_array<half> materials) {
    bool side=abs(n.x)>abs(n.z), top=abs(n.y)>.7f;
    float2 uv=top ? p.xz : side ? p.zy : p.xy;
    float2 span=top ? width.xz : side ? width.zy : width.xy;
    float pixel=max(span.x,span.y);
    float relief=substrate[27].y*(1-smoothstep(.001f,.009f,pixel));
    if(relief<=0) return;
    float4 pores=wallScan(materials,uv*4.7f,span*4.7f,0);
    float3 slope=top ? float3(pores.b,0,pores.a) : side ? float3(0,pores.a,pores.b) : float3(pores.ba,0);
    n=normalize(n-relief*slope);
    rgb*=1+relief*pores.r;
    roughness+=relief*pores.g;
}

// A pitched course sheds rain differently from its mortar. Wetting a
// porous brick darkens its body; on a lead flashing most water stays
// at the interface and contributes to reflection instead.
inline float rainUptake(uint kind,uint tag,float sealing) {
    if(tag) return substrate[tag].z;
    if(kind==8 || kind==18 || kind==19) return .8f-.54f*sealing;
    if(kind>=1 && kind<=4) return substrate[kind==2 ? 11 : kind==3 ? 10 : kind+8].z;
    if(kind>=12 && kind<=14) return substrate[kind].z;
    if(kind==7) return .19f;
    if(kind==10 || kind==21 || kind==22) return .74f;
    if(kind==20) return substrate[7].z;
    return substrate[0].z;
}

// The raised banks beneath quickset hedges collect leaves. In the market
// pens dark soil fills the wheel ruts in the gravel instead.
inline void earthenBed(thread float3& rgb,thread float3& n,thread float& roughness,
                       float2 plan,float2 width,bool hedge,float reach,texture2d_array<half> materials) {
    uint first=hedge ? 20 : 7, second=hedge ? 19 : 17;
    float cover=hedge ? smoothstep(-.013,.022,rgb.r-rgb.g) : 1-smoothstep(.101,.259,rgb.g);
    float a=1/metres[first], b=1/metres[second];
    float4 cut=0,paint=0;
    if(cover<1) {
        cut=(1-cover)*wallScan(materials,plan*a,width*a,first);
        paint=(1-cover)*wallPigment(materials,plan*a,width*a,first);
    }
    if(cover>0) {
        cut+=cover*wallScan(materials,plan*b,width*b,second);
        paint+=cover*wallPigment(materials,plan*b,width*b,second);
    }
    float gaps=smoothstep(.03,.25,-cut.g);
    rgb*=max(float3(.24),1+reach*(cut.r+.74*paint.rgb-.28*gaps));
    float3 slope=float3(cut.b,0,cut.a);
    n=normalize(n-.87*reach*(slope-n*dot(n,slope)));
    roughness=1-reach*clamp(.112-.69*paint.a,.02,.33);
}

inline void roofFinish(thread float3& rgb,thread float3& n,thread float& roughness,
                       float3 along,float2 plane,float2x2 grad,uint tag,float d,float3 eye,
                       texture2d_array<half> materials,float3 sun,thread float& shade,
                       float3 p,float3 width) {
    float reach=1-smoothstep(235.f,535.f,d);
    if(tag==4 && rgb.r>.21 && rgb.b<.64*rgb.g) {
        // A rounded eave changes direction within a triangle. Anchor
        // both reed and bundle to the site instead of swinging their
        // origin with the interpolated normal.
        float end=1-smoothstep(.17,.55,n.y);
        float2 freq(2.84,mix(.15,2.3,end));
        float2 tie(.69,.087);
        float face=smoothstep(.28,.72,abs(n.x));
        float3 slope=0;
        float tone=0;
        if(face<1) {
            float4 reed=wallScan(materials,p.xy*freq,width.xy*freq,0);
            float4 bundle=wallScan(materials,p.xy*tie,width.xy*tie,0);
            tone=(1-face)*(1.17*reed.r+.66*bundle.r+.49*reed.g);
            slope.xy=(1-face)*float2(.48*reed.b,.22*bundle.a);
        }
        if(face>0) {
            float4 reed=wallScan(materials,p.zy*freq,width.zy*freq,0);
            float4 bundle=wallScan(materials,p.zy*tie,width.zy*tie,0);
            tone+=face*(1.17*reed.r+.66*bundle.r+.49*reed.g);
            slope.zy+=face*float2(.48*reed.b,.22*bundle.a);
        }
        rgb*=max(.36,1+reach*(tone-.19*end));
        n=normalize(n-reach*(slope-n*dot(n,slope)));
        roughness=.91;
        return;
    }
    float2 footprint=abs(grad[0])+abs(grad[1]);
    bool clay=tag==7 || (tag==0 && rgb.r>1.68*rgb.g);
    bool lead=tag==6 || (tag==0 && !clay && n.y>.87 && rgb.g>.115 && rgb.g>.95*rgb.r);
    bool stone=!clay && !lead && rgb.r>1.2*rgb.b;
    uint layer=lead ? 8 : clay ? 6 : stone ? 4 : 16;
    float2 gauge=lead ? float2(.63,2.1) : clay ? float2(.167,.115) :
                 stone ? float2(.318,.222) : float2(.264,.19);
    // Resolve the edge on each axis separately. A lead roll remains
    // visible well after the narrower slate tails have merged together.
    float detail=lead ? reach : 1-smoothstep(85.f,186.f,d);
    float2 visible=detail*(1-smoothstep(float2(.4),float2(1.13),footprint/gauge));
    float shown=min(visible.x,visible.y);
    float2 rate(.196,.112);
    float4 wash=wallScan(materials,plane*rate,scanAxes(rate)*grad,0);
    float3 rise=n.y>=.985 ? float3(0,0,1) : cross(n,along);
    float dry=lead ? .49 : clay ? .75 : stone ? .79 : .69;
    float lap=lead ? .004 : stone ? .011 : clay ? .007 : .009;
    float2 gap(stone ? .009 : clay || lead ? .004 : .0055,lap);
    // Carry the colour of the whole slope through to the skyline.
    // Once a joint is smaller than the pixel its mean shadow still
    // covers twice its half-width in each gauge. Only the wash remains
    // spatially varying and uses one continuous, mip-filtered sample.
    float broad=reach-shown;
    float meanShadow=dot((reach-visible)*gap/gauge,float2(1.16,.65));
    float weather=(lead ? .52 : stone ? 1.14 : .96)*(wash.r+.012)+.59*wash.g;
    rgb*=max(float3(.25),1-meanShadow+broad*(weather+float3(.13,.01,-.10)*wash.r));
    float2 slope=wash.ba*(.71*broad);
    roughness=dry+broad*(.09*wash.r-.11*wash.g);
    if(max(visible.x,visible.y)<=0) {
        n=normalize(n-along*slope.x-rise*slope.y);
        return;
    }
    // Split pairs of courses at a common boundary. The lengths of a
    // broken limestone course vary much more than a run of Welsh slates.
    float variance=lead ? 0 : stone ? .75 : .16;
    float2 rake=float2(dot(eye,along),dot(eye,rise))/max(.32,dot(eye,n));
    rake*=1-smoothstep(.003,.018,max(footprint.x,footprint.y));
    float2 extent=gauge, span=gauge, local, cell;
    if(lead) {
        // Lead rolls are uniformly pitched. Only the colour and lift
        // vary by sheet, so no course or split hashes are needed.
        float2 sheet=plane/gauge;
        cell=floor(sheet);
        local=(sheet-cell)*gauge;
    } else {
        float2 uv=plane+variance*.037*wash.rg;
        float y=uv.y/gauge.y,pairY=floor(.5*y)*2;
        float splitY=1+variance*.62*(hash(float2(pairY,12))-.5);
        float odd=step(splitY,y-pairY),row=pairY+odd;
        extent.x*=1+variance*.63*(hash(float2(row,7))-.5);
        float x=uv.x/extent.x+(.5*odd+variance*hash(float2(row,5)));
        float pairX=floor(.5*x)*2;
        float splitX=1+variance*(hash(float2(pairX,row)+.91)-.5);
        float2 split(splitX,splitY), offset(step(splitX,x-pairX),odd);
        cell=float2(pairX,pairY)+offset;
        local=(float2(x-pairX,y-pairY)-offset*split)*extent;
        span=mix(split,2-split,offset)*extent;
    }
    float tone=hash(cell)-.5, lift=hash(cell+37)-.5;
    float2 edge=min(local,span-local), blur=.0024+.73*footprint;
    lap+=variance*.004*lift;
    gap.y=lap;
    float2 seam=visible*(smoothstep(-blur,blur,edge+gap)-smoothstep(-blur,blur,edge-gap));
    float lip=lead ? 0 : (1-smoothstep(.002,lap+blur.y,abs(local.y-2.3*lap)))*min(1.,lap/blur.y);
    float roll=lead ? (1-smoothstep(.009,.028+blur.x,edge.x))*min(1.,.024/blur.x) : 0;
    float scale=1./metres[layer];
    float2 tile=(local+float2(tone,lift))*scale;
    float2 parallax=rake*scale*(stone ? .009 : clay ? .004 : .002);
    float4 cut=reliefScan(materials,tile,grad*scale,layer,parallax);
    float4 finish=wallPigment(materials,tile,grad*scale,layer);
    float lichen=smoothstep(.12,.34,-wash.g-.6*cut.r+.19*lift)*(stone ? .30 : .078);
    float value=1+shown*(.78*cut.r+.14*cut.g+(lead ? .13 : stone ? .59 : .39)*tone);
    value*=1-.58*seam.x-.41*seam.y+.17*visible.y*lip;
    rgb*=max(float3(.08),value+shown*(.71*finish.rgb+float3(.109,0,-.087)*tone)
            -shown*float3(.72,.41,.83)*lichen);
    // A raised roll casts to either side. A lap can only throw onto
    // the course below. Integrate the cast interval at both ends so a
    // zenith sun or a subpixel projection leaves no fixed dark band.
    float cosine=dot(n,sun);
    if(cosine>0 && d<140) {
        float tangent=dot(sun,lead ? along : rise);
        float overhang=lead ? .027f : lap;
        float cast=overhang*(lead ? abs(tangent) : max(0.f,tangent))/max(.08f,cosine);
        float gapToLip=lead ? (tangent>0 ? span.x-local.x : local.x)-.017f : span.y-local.y;
        float filter=lead ? blur.x : blur.y;
        float band=smoothstep(-filter,filter,gapToLip)-smoothstep(-filter,filter,gapToLip-cast);
        shade=(lead ? visible.x : visible.y)*band*(1-smoothstep(85.f,140.f,d));
    }
    slope+=cut.ba*shown*(stone ? .29 : lead ? .43 : .61);
    if(lead) {
        slope.x-=visible.x*roll*sign(.5*span.x-local.x)*.87;
    } else {
        // The foot of each shingle sits one thickness proud. Keep the
        // fall of its back even where a worn nose has lost its bevel.
        float bevel=sign(.5*span.x-local.x)*smoothstep(0.f,blur.x,edge.x)*seam.x;
        slope.x+=.28*bevel;
        slope.y+=visible.y*(lip*(stone ? .51 : .31)-lap/span.y);
        slope+=shown*variance*float2(.098*tone,.136*lift);
    }
    n=normalize(n-along*slope.x-rise*slope.y);
    roughness+=shown*(finish.a+.16*tone-.09*cut.g+.12*seam.y+.14*lichen);
}

// Street sweepings carry chalk and earth over the stone. Coal dust and
// grease stain both the deposited layer and the exposed face beneath it.
// Keep the grain and normal of the substrate through even a thick patch.
inline void streetDeposit(thread float3& rgb,thread float3& n,thread float& roughness,
                          float4 sediment,float earth,float soot,float pressed) {
    earth=saturate(earth);
    soot=saturate(soot);
    float3 fines=rgb*float3(.51,.42,.33)+float3(.048,.032,.017);
    fines*=max(.39f,1+1.08f*sediment.r+.29f*sediment.g);
    rgb=mix(rgb,fines,earth)*(1-soot*float3(.59,.64,.67));
    roughness=mix(roughness,.91f-.29f*pressed-.13f*sediment.g,.68f*earth);
    roughness=mix(roughness,.34f,.61f*pressed*soot);
    float3 slope=float3(sediment.b,0,sediment.a);
    n=normalize(n-(slope-n*dot(n,slope))*(earth*(.54f-.38f*pressed)));
}

// Foot traffic carries a broken band of mud over adjacent flags and
// tiles. Scuffs go dark at the toe, washing leaves a narrow drying rim
// and the residue stays in recesses after the middle has worn clean.
inline void trackedDirt(thread float3& rgb,thread float3& n,thread float& roughness,
                        float2 p,float2x2 grad,texture2d_array<half> materials,
                        float strength,float trap=0.f,float print=0.f) {
    if(strength<=.001f) return;
    float scale=1/metres[15];
    float4 silt=wallScan(materials,p*scale,grad*scale,15);
    float field=noise(p*.62f)-.5f;
    float2 wash=wallScan(materials,p*.287f,grad*.287f,0).rg;
    float level=field+.96f*wash.g-.66f*wash.r+.37f*silt.g;
    float smear=smoothstep(.07f,.39f,level);
    float ring=1-smoothstep(.011f,.104f,abs(level-.24f));
    float chips=smoothstep(.09f,.34f,-silt.r+.38f*silt.g+.43f*wash.r);
    float earth=.073f+.39f*smear+.48f*trap+.42f*print+.15f*ring;
    float soot=.063f+.28f*trap+.39f*print+.21f*ring+chips*(.25f+.39f*smear+.25f*trap);
    streetDeposit(rgb,n,roughness,silt,strength*earth,strength*soot,
                  saturate(.14f+.81f*print+.31f*smear-.33f*trap));
}

// Convert a unit bed to metres. A short closing stone, a flag and a
// pebble all have the same chart. The same joint width spans a different
// fraction of each. Recover the perpendicular widths for a skewed bed.
inline float2x2 bedFrame(float2x2 plan,float2x2 chart) {
    float2 x=chart[0]*plan[1].y-chart[1]*plan[0].y;
    float2 z=chart[1]*plan[0].x-chart[0]*plan[1].x;
    float area=plan[0].x*plan[1].y-plan[1].x*plan[0].y;
    return transpose(float2x2(x,z))*(sign(area)/max(1.e-12f,abs(area)));
}

inline float2 bedSize(float2x2 frame) {
    return rsqrt(max(1.e-12f,float2(dot(frame[0],frame[0]),dot(frame[1],frame[1]))));
}

inline float pavingFinish(thread float3& rgb,thread float3& n,thread float& roughness,
                          float2 plane,float2x2 grad,float2 slab,float reach,float3 eye,
                          texture2d_array<half> materials,bool laid,float2x2 chart) {
    // Only surveyed slabs have a unit face chart. A plain yard can be
    // fired clay and has no rim through which to project grime.
    bool clay=!laid && rgb.r>1.72*rgb.g && rgb.g>1.38*rgb.b;
    uint layer=clay ? 6 : 13;
    float scale=1/metres[layer];
    float2 bed=(plane+(laid ? .11*slab : float2(.055)))*scale;
    float2 footprint=abs(grad[0])+abs(grad[1]);
    float pixel=max(footprint.x,footprint.y);
    float2x2 cut=(laid ? grad+chart*.11f : grad)*scale;
    float2 width=abs(cut[0])+abs(cut[1]);
    float2 rake=eye.xz/max(.24,dot(eye,n));
    float2 parallax=rake*((clay ? .003 : .006)*scale)*(1-smoothstep(.002,.014,max(width.x,width.y)));
    float4 rock=reliefScan(materials,bed,cut,layer,parallax);
    float4 pigment=wallPigment(materials,bed,cut,layer);
    float4 wash=wallScan(materials,plane*.137,grad*.137f,0);
    float rim=0,drain=0,print=0,grate=0;
    float2 slope=rock.ba;
    if(laid && any(abs(chart[0])+abs(chart[1])>0)) {
        float2x2 frame=bedFrame(grad,chart);
        float2 size=bedSize(frame);
        // The scan shifts across a unit bed. Carry the change of basis
        // into its slopes as well as the texture's anisotropic footprint.
        slope+=frame*(rock.ba*min(.11f,.51f*size));
        float2 edge=min(slab,1-slab)*size;
        float2 blur=.006f+.56f*(abs(chart[0])+abs(chart[1]))*size;
        float2 gap=min(.17f*size,max(.004f,.021f-.033f*rock.g-.014f*wash.r));
        float2 joint=smoothstep(-blur,blur,edge+gap)-smoothstep(-blur,blur,edge-gap);
        rim=max(joint.x,joint.y);
        // frontagePaving.js lays a 218 mm course of dished channel
        // blocks at the kerb. The low point in flagstones.js is at
        // 61% of that span. The bars of the casting are narrower again.
        float channel=1-smoothstep(.012f,.046f,abs(size.y-.218f));
        channel*=1-smoothstep(.254f,.337f,rgb.r);
        grate=(1-smoothstep(.025f,.042f,min(size.x,size.y)))*(1-smoothstep(.063f,.103f,rgb.r));
        float trough=abs(slab.y-.61f+.085f*wash.g)*size.y;
        drain=max(.71f*grate,channel*(.27f+.73f*(1-smoothstep(.009f,.084f+blur.y,trough))));
        if(fineRelief && pixel<.105f)
            print=bootMarks(plane,slab,pixel,wash.r)*(1-drain)*(1-grate);
    }
    float pit=smoothstep(.08,.33,-rock.g-.21*rock.r);
    float tread=smoothstep(-.14,.23,wash.g+.21*rock.g-.54*rim)*(1-pit);
    float trap=max(rim,.61*pit);
    float stain=smoothstep(.04,.33,-wash.r+.17*trap-.27*rock.g);
    rgb*=max(float3(.31),1+reach*(.93*(pigment.rgb+rock.r)+.15*wash.r+.069*tread
             -.23*trap-.13*pit-float3(.17,.15,.13)*stain));
    float3 tilt=float3(slope.x,0,slope.y);
    n=normalize(n-(tilt-n*dot(n,tilt))*reach*(.84-.43*tread));
    roughness=(clay ? .69 : .78)+.72*pigment.a-.21*tread+.11*trap-.21*grate;
    float residue=saturate(.83f*trap+.86f*drain+.22f*stain);
    trackedDirt(rgb,n,roughness,plane,grad,materials,reach,residue,print);
    return reach*(.29f*rim+.32f*drain+.09f*pit+.075f*print+.32f*(roughness-.76f));
}

// Transform a gradient measured on a cut face into its actual world
// orientation, including the sheared ends of a scarf or sloped timber.
struct CutFrame {
    float3 u, v;
    float area;
};

inline CutFrame cutFrame(float3 px,float3 py,float3 n) {
    float3 u=cross(py,n), v=cross(n,px);
    return {u,v,dot(px,u)};
}

inline float3 faceGradient(float2 slope,float2 dx,float2 dy,CutFrame frame) {
    return (dot(slope,dx)*frame.u+dot(slope,dy)*frame.v)*sign(frame.area)/max(abs(frame.area),1e-9);
}

inline float3 faceGradient(float2 slope,float2 dx,float2 dy,float3 px,float3 py,float3 n) {
    return faceGradient(slope,dx,dy,cutFrame(px,py,n));
}

// Integrate a circular return up to its 45 degree bisector, over just
// the part of the pixel on this face. Opposite edges of a fine glazing
// bar cancel when unresolved. Rationalise the difference of the roots
// to retain the slope near the beginning of the cut.
inline float2 edgeSlope(float2 p,float2 extent,float2 width,float radius) {
    float2 r=min(float2(radius),.46*extent);
    float2 flat=extent-r;
    if(all(abs(p)+width<=flat)) return 0;
    p=clamp(p,-extent,extent);
    float2 lo=max(-extent,p-width),hi=min(extent,p+width);
    float2 a=max(0.f,abs(lo)-flat),b=max(0.f,abs(hi)-flat);
#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
    float2 sum=sqrt(max(0.f,2*r*r-a*a))+sqrt(max(0.f,2*r*r-b*b));
    return (b-a)*(b+a)/max(float2(1e-10),sum*(hi-lo));
#else
    return .5*(b-a)*(b+a)/max(float2(1e-10),r*(hi-lo));
#endif
}

// The grain on a cut board already uses metres. On a plain bonded box
// recover the dimensions of the two edges from its 0..1 face chart, so
// the same physical rounding survives foreshortening and unequal scales.
inline float3 arris(float2 uv,float2 extent,float2 dx,float2 dy,float3 px,float3 py,
                    float3 axis,float d,uint kind,uint tag,bool facingBand) {
    float radius=edgeRadius(kind,tag);
    float2 width=.5*(abs(dx)+abs(dy));
    CutFrame frame=cutFrame(px,py,axis);
    if(extent.x==0) {
        float3 u=dx.x*frame.u+dy.x*frame.v,v=dx.y*frame.u+dy.y*frame.v;
        float2 scale=abs(frame.area)*rsqrt(max(1e-24,float2(dot(u,u),dot(v,v))));
        extent=.5*scale;
        uv=(uv-.5)*scale;
        width*=scale;
        dx*=scale;
        dy*=scale;
    }
    float2 slope=edgeSlope(uv,extent,width,radius);
    if(facingBand) slope.y=0;
    if(all(slope==0)) return 0;
    return faceGradient(slope,dx,dy,frame)*(1-smoothstep(23.f,59.f,d));
}

inline void rollEdge(thread float3& n,float3 axis,float3 roll,float3 eye) {
    // The rear of a rounded edge disappears at grazing incidence. Limit
    // only the part turning away from the eye. Keep the polygon outline.
    roll*=min(1.f,.95*dot(eye,axis)/max(.0001f,-dot(eye,roll)));
    float3 turned=normalize(axis+roll);
    // Rotate the scanned normal with the face, leaving all the original
    // stone courses, timber grain and fine relief in their own chart.
    float3 bisector=axis+turned;
    n+=2*dot(n,axis)*turned-bisector*(dot(n,bisector)/(1+dot(axis,turned)));
}

inline void timberFinish(thread float3& rgb,thread float3& n,thread float& roughness,
                         float2 uv,float2 dx,float2 dy,float3 px,float3 py,
                         uint tag,float reach,float3 eye,float wear,texture2d_array<half> materials) {
    bool painted=tag==17, varnish=tag==28;
    uint layer=painted || varnish ? 11 : 14;
    float2 width=abs(dx)+abs(dy);
    float2 rate=painted || varnish ? float2(2) : float2(1/1.5,1);
    float2 at=uv*rate;
    float2x2 grad=float2x2(dx*rate,dy*rate);
    float fine=1-smoothstep(.002,.012,max(width.x,width.y));
    CutFrame frame=cutFrame(px,py,n);
    float2 parallax=0;
    if(fine>0) {
        float3 along=faceGradient(float2(1,0),dx,dy,frame);
        float3 across=faceGradient(float2(0,1),dx,dy,frame);
        parallax=float2(dot(eye,along),dot(eye,across))*(fine*(varnish ? .00037 : .0016)/max(.29,dot(n,eye)));
    }
    float4 split=reliefScan(materials,at,grad,layer,parallax*rate);
    if(!painted && max(width.x,width.y)<.012) {
        split+=fine*float4(0,.15,.48,.48)*wallScan(materials,at*(4/rate),float2x2(dx,dy)*4.f,18);
    }
    float4 paint=wallPigment(materials,at,grad,painted ? 12 : layer);
    float4 coat=painted ? wallScan(materials,at,grad,12) : split;
    float3 tone=(painted ? .41 : .9)*split.r+.12*split.g+.63*paint.rgb;
    if(painted) tone+=.48*coat.r+.09*coat.g;
    float loss=smoothstep(.16,.39,-split.r+.35*split.g);
    rgb*=max(float3(.24),1+reach*(tone-.12*wear-.08*loss));
    if(painted) rgb=mix(rgb,float3(.26,.144,.074),reach*wear*loss*.48);
    // The carpenter's coordinates follow cut boards through chamfers,
    // sloped decks and twists. Transform their slopes with that frame.
    float2 slope=substrate[tag].y*(painted ? .45*split.ba+.55*coat.ba : split.ba);
    float3 tilt=faceGradient(slope,dx,dy,frame);
    n=normalize(n-reach*tilt*rsqrt(1+3*dot(tilt,tilt)));
    roughness=substrate[tag].x+(varnish ? .14f : 1.f)*(paint.a-.08*split.g+.13*wear);
}

inline void cutFinish(thread float3& rgb,thread float3& n,thread float& roughness,
                      float3 p,float3 width,float h,uint tag,uint bake,float reach,float3 eye,
                      texture2d_array<half> materials) {
    uint layer=scanLayer[tag];
    float rate=1/metres[layer];
    bool timber=tag==1 || tag==2 || tag==25;
    // Continuous projections at returns. A rolling cornice should never
    // drag the apparent position of the stone grain along the street.
    float3 w=smoothstep(.23,.84,abs(n));
    w/=w.x+w.y+w.z;
    // Accumulate each projection's slope in the same world frame.
    float2 cut=0;
    float3 grad=0;
    float2 left=timber ? p.yz : p.zy, l=timber ? width.yz : width.zy;
    float2 front=timber ? p.yx : p.xy, f=timber ? width.yx : width.xy;
    if(w.x>0) {
        float4 x=w.x*wallScan(materials,left*rate,l*rate,layer);
        cut=x.rg;
        grad.yz=timber ? x.ba : x.ab;
    }
    if(w.y>0) {
        float4 y=w.y*wallScan(materials,p.xz*rate,width.xz*rate,layer);
        cut+=y.rg;
        grad.xz+=y.ba;
    }
    if(w.z>0) {
        float4 z=w.z*wallScan(materials,front*rate,f*rate,layer);
        cut+=z.rg;
        grad.xy+=timber ? z.ab : z.ba;
    }
    bool side=w.x>max(w.y,w.z);
    float2 at=side ? left : w.y>w.z ? p.xz : front;
    float2 span=side ? l : w.y>w.z ? width.xz : f;
    float fine=1-smoothstep(.002,.012,max(span.x,span.y));
    float dominant=max(w.x,max(w.y,w.z));
    if(fine>0 && dominant>.67 && (tag==0 || tag==9 || tag==10 || tag==11 || tag==14 || tag==22)) {
        float depth=tag==10 ? .011 : tag==11 ? .003 : .0023;
        float2 tangent=side ? eye.zy : w.y>w.z ? eye.xz : eye.xy;
        at+=tangent*(depth*fine*cut.g/max(.32,dot(n,eye)));
        float amount=smoothstep(.67,.97,dominant);
        float4 hit=wallScan(materials,at*rate,span*rate,layer);
        cut=mix(cut,hit.rg,amount);
        // Keep highlights on the same raised grain as the pigment.
        float3 slope=side ? float3(0,hit.a,hit.b) :
                     w.y>w.z ? float3(hit.b,0,hit.a) : float3(hit.ba,0);
        grad=mix(grad,slope,amount);
    }
    float4 pigment=wallPigment(materials,at*rate,span*rate,layer);
    grad-=n*dot(n,grad);
    float foot=1-smoothstep(.04,.88,h), runoff=float((bake>>6)&1);
    float lip=max(float((bake>>3)&3)/3,-n.y), water=saturate(.71*foot+.67*runoff);
    float holes=smoothstep(.08,.37,-cut.g);
    float age=reach*(.57*water+.48*lip)*(.47+.53*holes);
    rgb*=max(float3(.24),1+reach*((tag==1 ? .47 : tag==0 ? .61 : .86)*(cut.r+pigment.rgb)
             +.13*cut.g-.13*holes)-.14*age);
    if(tag==9 || tag==10 || tag==14) {
        float2 st(.42*p.x+.346*p.z,.68*p.y);
        float2 blur(.42*width.x+.346*width.z,.68*width.y);
        float4 bed=wallScan(materials,st,blur,5);
        float crust=reach*(.19*lip+.043*foot+.07*runoff)*(.9-.48*bed.g);
        if(tag==14) crust+=reach*(.075+.16*lip)*smoothstep(-.16,.23,-bed.r-.27*cut.g);
        rgb*=1+reach*(.38*bed.r+float3(.046,.092,.173)*bed.g)-crust;
    } else if(tag==3 || tag==5) {
        float3 oxide=tag==3 ? float3(.18,.061,.023) : float3(.056,.17,.14);
        rgb=mix(rgb,oxide,reach*holes*(.018+.24*water+.05*lip));
    }
    n=normalize(n-grad*reach*substrate[tag].y);
    roughness=substrate[tag].x+(tag==25 ? .14f : 1.f)*(pigment.a+.11*holes-.08*cut.g+.15*age);
}

inline float schlickWeight(float cosine) {
    float x=1-saturate(cosine),x2=x*x;
    return x2*x2*x;
}
