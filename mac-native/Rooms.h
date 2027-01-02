#pragma once

// Bay stations and illustrated suites in lighting/roomPlans.js. Look up a
// surveyed opening at the vertex, once for all the pixels in the pane.
// Storeys run from the pavement up. An empty row leaves a real interior.
struct RoomFloor {
    float head;
    uchar ceiling, count, suites[6];
};
struct RoomFront {
    float4 line;
    uchar bays, floors;
    float station[6];
    RoomFloor floor[5];
};
constant RoomFront roomFronts[] = {
    {{314.8,242.6,322,262.5},6,4,{-9.04,-5.881,-2.404,1.2695,4.83,8.604},
     {{3.58,1,0,{}},{7.1,2,6,{0,5,1,6,17,12}},{10.5,1,6,{8,7,17,8,10,7}},{13,0,3,{9,7,9}}}},
    {{314.31,296.23,309.81,283.7},3,4,{-4.438,0,4.438},
     {{4,2,3,{12,17,13}},{7.65,2,3,{12,17,10}},{10.76,1,3,{10,12,11}},{14,1,3,{14,17,9}}}},
    {{308.94,281.24,306.43,274.56},2,2,{-1.644,1.644},
     {{7.76,2,2,{12,14}},{11.25,2,2,{16,17}}}},
    {{306.43,274.56,301.61,261.39},4,4,{-5.26,-1.754,1.754,5.26},
     {{5.24,2,4,{14,17,14,12}},{9.1,2,4,{12,14,17,10}},{12,1,4,{14,12,10,17}},{17,1,4,{9,7,14,9}}}},
    {{479.3,54.9,434.43,67.12},6,4,{4.10,7.28,10.21,14.83,17.76,20.94},
     {{4.45,2,6,{10,17,11,1,17,10}},{8.36,2,6,{11,17,10,8,17,1}},
      {12,1,6,{7,17,1,10,17,8}},{14.5,0,6,{9,17,8,9,17,7}}}},
    {{-19531,3344.4,-19541.2,3355.35},3,2,{-5.21,.423,5.369},
     {{2.75,0,3,{5,4,2}},{5.5,0,3,{7,8,7}}}},
    {{-26050.21,-5734.66,-26029.93,-5722.33},6,2,{-8.478,-5.341,-2.826,1.299,5.369,9.288},
     {{2.78,0,6,{3,17,4,5,0,17}},{5.5,0,6,{7,17,8,7,15,8}}}},
    {{311,232,313.07,237.78},2,4,{-2.46,.838},
     {{3.56,1,0,{}},{6.65,1,2,{14,15}},{9.77,1,2,{12,0}},{12.4,0,2,{17,7}}}},
    {{313.07,237.78,314.8,242.6},1,4,{0},
     {{3.56,1,0,{}},{6.61,2,1,{12}},{9.57,1,1,{10}},{12.8,1,1,{8}}}},
    {{301.61,261.39,298.56245,252.768795},2,5,{-2.286,2.286},
     {{4.08,2,2,{17,13}},{7.46,1,2,{11,5}},{10.56,1,2,{6,12}},{14.26,1,2,{10,7}},{16.34,0,2,{8,9}}}}
};

inline uint roomChoice(float3 centre,float2 size,bool leaded,uint chamber,thread float2& offset) {
    float2 p=centre.xz-float2(-83,58);
    float2 site=float2(336,326)+float2x2(.97199563,-.23499894,.23499894,.97199563)*p;
    bool cornmarket=all(abs(site-float2(310,264))<float2(16,36));
    uint first=cornmarket ? 0 : all(abs(site-float2(457,61))<26) ? 4 :
               all(abs(site-float2(-19536,3350))<10) ? 5 :
               all(abs(site-float2(-26040,-5728))<15) ? 6 : 10;
    for(uint j=first;j<(cornmarket ? 10 : min(10u,first+1));j++) {
        if(cornmarket && j>=4 && j<=6) continue;
        constant RoomFront& front=roomFronts[j];
        float2 local=site-.5*(front.line.xy+front.line.zw);
        float2 along=front.line.zw-front.line.xy;
        float lengthM=length(along);
        along/=lengthM;
        float u=dot(local,along);
        if(abs(u)>.5*lengthM || (j==4 && u<1.79) || abs(dot(local,float2(-along.y,along.x)))>1.2) continue;
        uint i=0,k=0;
        while(i+1<front.bays && u>.5*(front.station[i]+front.station[i+1])) i++;
        while(k<front.floors && centre.y>=front.floor[k].head) k++;
        if(k==front.floors || i>=front.floor[k].count) continue;
        uint suite=front.floor[k].suites[i];
        if(chamber && (j==8 || j==9 || (j==5 && i==1))) {
            chamber=(suite<<8)|(chamber&255);
            break;
        }
        float dx=u-front.station[i];
        bool bank=j==1 && i!=1 && (k==1 || k==2) && abs(dx)>1.05;
        offset.x=dx+(bank ? .654 : 1.)*offset.x;
        if(j==0 && k==1 && (i==2 || i==4) && abs(dx)<.31) offset.y+=.319;
        return 1+suite*48+3*((j*5+i*7+k*11)&15)+front.floor[k].ceiling+(bank ? 1024 : 0);
    }
    if(chamber) {
        uint turn=(chamber>>6)&3;
        float scale=turn==0 ? 1. : turn==1 ? .73 : turn==2 ? .59 : .01;
        offset.x=(float(chamber&63)-32)/16+scale*offset.x;
        return 865+4*(chamber>>8)+turn;
    }
    float2 east=float2x2(.918,-.396,.396,.918)*(site-float2(1579.7,675.69));
    if((east.x>168 && east.x<189 && east.y>14 && east.y<50) || (leaded && size.y>3.5)) return 0;
    float storey=floor((centre.y+.15)/3.08);
    uint3 cell=uint3(int3(float3(round(centre.xz*2),storey)));
    uint k=(cell.x*73856093u)^(cell.y*19349663u)^(cell.z*83492791u);
    uint choice=(k^(k>>16))*2654435761u;
    float t=float(choice>>24)/256.;
    bool small=size.y<1.42;
    uint suite;
    if(all(abs(site-float2(625,222))<float2(216,263)) && (leaded || !small))
        suite=t<.44 ? 10 : t<.68 ? 11 : t<.81 ? 17 : t<.94 ? 8 : 1;
    else if(all(abs(site-float2(390,218))<float2(165,130)) && storey<=2)
        suite=t<.32 ? 12 : t<.54 ? 14 : t<.71 ? 15 : t<.85 ? 17 : 0;
    else if(storey>=2) suite=t<.44 ? 7 : t<.76 ? 8 : t<.91 ? 9 : 17;
    else if(storey>=1) suite=t<.32 ? 7 : t<.62 ? 8 : t<.8 ? 15 : t<.9 ? 17 : 0;
    else if(size.x>2.3 || size.y>2.5) suite=t<.26 ? 12 : t<.54 ? 16 : t<.8 ? 14 : 5;
    else if(small) suite=t<.31 ? 3 : t<.54 ? 2 : t<.69 ? 16 : t<.87 ? 0 : 15;
    else suite=t<.28 ? 0 : t<.47 ? 1 : t<.67 ? 2 : t<.83 ? 3 : t<.93 ? 15 : 12;
    return 1+suite*48+3*((choice>>16)&15)+(size.y>2.22 ? 2 : small ? 0 : 1);
}

// Sixteen 256px illustrations share one texture layer. Transparent furniture
// has premultiplied borders in the mip chain. Composite it in the painted
// colour space, then convert once to linear radiance.
inline float4 roomArt(texture2d_array<half> materials,uint panel,float2 uv,float lod) {
    constexpr sampler wall(coord::normalized,address::clamp_to_edge,filter::linear,mip_filter::linear);
    float inset=exp2(ceil(lod))/512.;
    float2 st=.25*(float2(panel&3,(panel>>2)&3)+clamp(uv,inset,1-inset));
    return float4(materials.sample(wall,st,roomArtBase+panel/16,level(lod)));
}

// Stretch only the plaster above the picture rail in a taller storey.
inline float2 roomUV(float2 p,float2 halfSize) {
    float y=p.y+halfSize.y;
    return float2(.5+.5*p.x/halfSize.x,
                  y<2.3 ? 1-y/3.26 : (halfSize.y-p.y)*.29448/(2*halfSize.y-2.3));
}

inline float3 interior(float2 offset,float3 dir,uint key,float pixel,float night,float lamp,
                       texture2d_array<half> materials) {
    bool bank=key>=1024;
    key&=1023;
    if(!key) return float3(.054,.06,.066);
    key--;
    bool grouped=bank || key>=864;
    uint turn=bank ? 4 : 0, loom=0;
    if(key>=864) {
        turn=key&3;
        uint profile=(key-864)>>2;
        uint use=profile%18;
        if(profile>=29) { use=14; loom=profile-28; }
        uint tall=use==2 || use==3 || use==9 || loom ? 0 : 1;
        key=use*48+((5*profile+3)&15)*3+tall;
    }
    uint suite=key/48, page=suite*5;
    float4 plan=fract(float((key/3&15)+1)*float4(.43,.618,.213,.77));
    float2 halfSize(2.05+.56*plan.x,1.38+.28*(key%3));
    float back=3.58+1.28*plan.y;
    bool service=suite==2 || suite==3 || suite==9 || suite>=14;

    // Turn the ray into the common room behind an oriel. The splayed
    // cheeks and the broad front light see one continuous table.
    float start=0;
    if(turn) {
        float2 axis=bank ? float2(.654,.756) : turn==1 ? float2(.73,.683) :
                    turn==2 ? float2(.59,.807) : float2(.01,1);
        float s=sign(offset.x)*axis.y;
        dir.xz=float2(axis.x*dir.x-s*dir.z,max(.02,s*dir.x+axis.x*dir.z));
        start=turn==3 ? .46 : clamp((abs(offset.x)-(bank ? 1.064 : .7))*axis.y/axis.x,0.,.908);
    }
    if(plan.z<.5) { dir.x=-dir.x; offset.x=-offset.x; }
    float2 origin=clamp(offset,.015-halfSize,halfSize-.015);
    float3 t=float3(halfSize-origin*sign(dir.xy),back-start)/max(abs(dir),.00001);
    float depth=min(t.x,min(t.y,t.z));
    float2 point=origin+depth*dir.xy;
    float run=start+depth*dir.z;
    float lod=clamp(log2(max(.8,pixel*70/max(.35,dir.z))),0.,4.);
    float2 uv=roomUV(point,halfSize);
    uint tile=page;
    if(depth==t.y) {
        uv.y=run/back;
        if(dir.y>0) {
            tile=suite==3 || suite==9 || suite==14 || suite==16 ? 94 :
                 suite==4 || suite==11 || suite==13 ? 95 : 92;
            if(tile>92) uv.y=min(.46875,uv.y*.5);
        } else {
            float2 rug=(uv-float2(.5,.55))*1.38+.5;
            tile=90;
            if(!service && suite!=4 && all(abs(rug-.5)<.5)) { tile=91; uv=rug; }
        }
    } else if(depth==t.x) {
        tile+=dir.x<0 ? 1 : 2;
        uv.x=run/back;
    }
    float3 c=roomArt(materials,tile,uv,lod).rgb;
    float corner=min(min(halfSize.x-abs(point.x),halfSize.y-abs(point.y)),back-run);
    // Distance to the *second* adjoining surface controls the soft
    // shadow in a corner, independent of rug edges or art panel seams.
    float3 edge=float3(halfSize-abs(point),back-run);
    float second=edge.x+edge.y+edge.z-corner-max(max(edge.x,edge.y),edge.z);
    c*=(1-.26*run/back)*(.71+.29*smoothstep(0.,.31,second));
    float2 slope=dir.xy/dir.z;
    for(uint i=0;i<2;i++) {
        if(suite==17 && i==1) continue;
        float at=i ? .95+.41*plan.x : back*(.46+.18*plan.z);
        if(run<=at || start>=at) continue;
        float2 tex=roomUV(origin+slope*(at-start),halfSize);
        uint panel=loom==i+1 ? 89 : page+3+i;
        float4 layer=roomArt(materials,panel,tex,lod);
        float brightness=i ? .97 : .89;
        // The actual glass chimney or hanging shade on the illustrated
        // panel is the source. Let the light reach its tabletop.
        if(lamp>0 && (i ? suite==16 : suite==5 || suite==6 || suite==10 || suite==13 || suite==17)) {
            float2 wick=suite==5 ? float2(111,64) : suite==6 ? float2(129,51) :
                        suite==10 ? float2(91,58) : suite==13 ? float2(103,54) :
                        suite==16 ? float2(103,76) : float2(171,67);
            float2 delta=tex*256-wick;
            brightness+=lamp*(1.21/(1+.013*dot(delta,delta))+.21/(1+.00065*dot(delta,delta)));
        }
        c=c*(1-layer.a)+layer.rgb*brightness;
    }
    float rail=grouped ? .94 : .17;
    if(!service && suite!=4 && suite!=13 && start<rail && run>rail) {
        float blur=max(.008,pixel);
        float2 p=origin+slope*(rail-start);
        float side=abs(p.x+.12*(plan.y-.5));
        float pinch=.086*cos(p.y*2.26+.9);
        bool closed=lamp==0 && (suite==7 || suite==8 || plan.w<.17);
        float gap=.46+.91*plan.w+pinch-(closed ? 1.57*night : .18*lamp);
        if(plan.z>.25 || closed) {
            float folds=cos(55*(side-pinch))*(1-smoothstep(.022,.059,pixel));
            float3 cloth=mix(float3(.42,.21,.17),float3(.88,.79,.62),plan.x);
            if(suite==10 || suite==11) cloth*=float3(.68,.95,.83);
            c=mix(c,cloth*(.82+.18*folds),smoothstep(-blur,blur,side-gap));
        }
        if(plan.y<.34) {
            float hem=p.y-(plan.x*1.61-.42);
            float edge=1-smoothstep(.008,.024+blur,abs(hem));
            c=mix(c,float3(.79,.72,.59)*(.96-.28*edge),.87*smoothstep(-blur,blur,hem));
        } else if(suite<2 || suite==7 || suite==8) {
            float hem=.26+.035*cos(p.x*26)-p.y;
            float lace=roomArt(materials,93,fract(p*.58),lod).a;
            c=mix(c,float3(.91,.86,.72),.47*lace*smoothstep(-blur,blur,hem));
        }
    }
    return c*c;
}
