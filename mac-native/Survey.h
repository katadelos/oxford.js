#pragma once

// The first row is the registration of the survey grid at world zero.
// The following rows contain opacity, contours and the three north-up
// plate rectangles, in the same stacking order as the illustrated map.
fragment half4 surveyPrint(Surface s [[stage_in]], constant float4* layout [[buffer(1)]],
                           array<texture2d<half>,3> sheets [[texture(0)]]) {
    constexpr sampler ink(coord::normalized,address::clamp_to_edge,filter::linear,
                          mip_filter::linear,max_anisotropy(4));
    float4 grid=layout[0], options=layout[1];
    float2 os=grid.xy+float2(dot(grid.zw,s.world.xz),dot(grid.zw,s.world.zx*float2(1,-1)));
    float2 dx=dfdx(os), dy=dfdy(os);
    float3 paper=0;
    float edge=1;
    for(uint i=0;i<3;i++) {
        float4 bounds=layout[2+i];
        if(bounds.z<=0) break;
        float2 uv=(os-bounds.xy)/bounds.zw;
        if(any(uv<0) || any(uv>1)) continue;
        // The Cherwell scan overlaps the Oxford sheets only inside
        // these survey boundaries (src/lighting/surveyShader.js).
        if(i==uint(options.z) && !((os.x>=1050 && os.y>=-1600 && os.y<=150) ||
             (os.x<=1450 && os.y<=-150) || (os.x>=1450 && os.x<=2100 && os.y>=50))) continue;
        paper=float3(sheets[i].sample(ink,uv,gradient2d(dx/bounds.zw,dy/bounds.zw)).rgb);
        edge=i==uint(options.w) ? max(abs(uv.x-.5),abs(uv.y-.5)) : 0;
    }
    float3 normal=normalize(cross(dfdx(s.world),dfdy(s.world)));
    if(normal.y<0) normal=-normal;
    float relief=dot(normal,normalize(float3(-.8,1,.43)));
    paper*=.986*mix(1.,clamp(.52+.61*relief,.46,1.04),smoothstep(.01,.24,1.-normal.y));
    float alpha=options.x*(1.-smoothstep(.49,.5,edge));
    if(options.y>0) {
        float height=s.world.y+64;
        float width=max(.012f,fwidth(height));
        float elevation=abs(fract(height*.2+.5)-.5)*5;
        float contour=.83*(1-smoothstep(0.f,width,elevation))*(1-smoothstep(1.2f,3.f,width));
        float coverage=alpha+(1-alpha)*contour;
        paper=mix(paper,float3(.068,.038,.009),contour/max(.00001f,coverage));
        alpha=coverage;
    }
    return half4(half3(paper),half(alpha));
}

fragment half4 surveySky(Sky s [[stage_in]], constant View& v [[buffer(0)]],
                         constant float2& pixel [[buffer(2)]],constant EyeResponse& exposure [[buffer(3)]],
                         texture3d<float> vapour [[texture(4)]]) {
    float3 sky=skyRadiance(normalize(s.ray),v.up.w*pixel.y,v,vapour);
    return half4(half3(film(sky,exposure,v.lightRight.w)),1);
}

// A survey line follows the same piecewise planar terrain as the print.
// Clip at the camera before expanding to a screen-space strip, including
// the line the walker stands on when looking along the street.
struct SurveyStroke {
    float4 position [[position]];
    float side;
};
vertex SurveyStroke surveyStroke(uint i [[vertex_id]],uint j [[instance_id]],
                                constant View& v [[buffer(0)]],device const float4* segments [[buffer(1)]],
                                constant float2& pixel [[buffer(2)]],device const ushort* heights [[buffer(3)]]) {
    float4 line=segments[j];
    float4 a=project(float3(line.x,elevation(line.xy,v,heights),line.y),v);
    float4 b=project(float3(line.z,elevation(line.zw,v,heights),line.w),v);
    if(max(a.w,b.w)<=.04f) return {float4(2,2,2,1),0};
    if(a.w<.04f) a=mix(a,b,(.04f-a.w)/(b.w-a.w));
    if(b.w<.04f) b=mix(b,a,(.04f-b.w)/(a.w-b.w));
    float2 span=(b.xy/b.w-a.xy/a.w)/pixel;
    float2 tangent=span*rsqrt(max(1.e-9f,dot(span,span)));
    float side=(i&1) ? 1 : -1;
    float4 clip=i<2 ? a : b;
    clip.xy+=clip.w*pixel*(side*float2(-tangent.y,tangent.x)*1.78f+tangent*(i<2 ? -.52f : .52f));
    return {clip,side};
}
fragment half4 surveyInk(SurveyStroke s [[stage_in]],constant float3& colour [[buffer(4)]]) {
    return half4(half3(colour),half(1-smoothstep(.39f,1.f,abs(s.side))));
}
