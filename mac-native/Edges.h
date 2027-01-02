#pragma once

// Surface IDs match the architectural finish table. The close mesh and
// the filtered shoulder on a distant face start from the same cut width.
inline float edgeRadius(uint kind,uint tag) {
    return kind==3 || tag==10 ? .021f : kind==14 || tag==14 ? .018f :
           kind==1 || kind==13 || tag==9 || tag==13 ? .014f :
           kind==2 || tag==11 ? .006f :
           tag==3 || tag==5 || tag==6 || tag==15 || tag==22 || tag==25 || tag==26 || tag==28 ? .003f : .008f;
}

#if defined(__ENVIRONMENT_MAC_OS_X_VERSION_MIN_REQUIRED__)
// City submits six faces, twelve connecting strips and eight corner
// caps, all sharing the original 24 split vertices. The normal at each
// shoulder stays that of its broad face. Each strip interpolates between
// those normals without bending the face or changing its measured plane.
inline float easeBox(thread Vertex& vert,Pose m,constant View& v) {
    uint kind=m.tint.w;
    uint tag=kind>=32 ? kind-32 : 0;
    bool stone=(kind>=1 && kind<=3) || kind==14 || (tag>=9 && tag<=11) || tag==14;
    bool metalwork=tag==3 || tag==5 || tag==6 || tag==15 || tag==20 || tag==21;
    if(!(stone || metalwork) || (m.flags&0xdb)!=1 || m.label || vert.normal.w!=2) return 0;
    // Each pose decides as a whole. Ineligible instances in a mixed
    // batch keep all six original faces and their extra triangles collapse.
    float3 x=m.x,y=m.y,z=m.z;
    float3 size=sqrt(float3(dot(x,x),dot(y,y),dot(z,z)));
    float small=min(size.x,min(size.y,size.z));
    float large=max(size.x,max(size.y,size.z));
    // Skip continuous facing bands, sheared joins, thin sheets and
    // structural wall runs. Keep the subdivision at openings invisible.
    if(small<.012f || small>(stone ? .64f : .24f) || large>6.f ||
       abs(size.z-.16f)<.0001f || abs(dot(x,y))>.015f*size.x*size.y ||
       abs(dot(y,z))>.015f*size.y*size.z || abs(dot(z,x))>.015f*size.z*size.x) return 0;
    float d=length(float3(m.offset)-v.eye.xyz);
    float weight=1-smoothstep(6.f,15.f,d);
    if(weight<=0) return 0;
    float cut=min(.16f*small,edgeRadius(kind,tag)*.68f)*weight;
    float3 corner=vert.position;
    float3 axis=abs(float3(vert.normal.xyz))*(1.f/127.f);
    vert.position=packed_float3(corner-sign(corner)*(1-axis)*(cut/size));
    return weight;
}
#endif
