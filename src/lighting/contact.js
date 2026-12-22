// Shared by the multi-frame city resolve and single workshop exposures.
// The camera supplies point(uv) and the projected height of a pixel.
export const contactShade=samples=>`
    // Recover the local tangent plane from the closer neighbour on
    // each axis, avoiding false creases on silhouettes.
    vec3 tangentAt(vec3 p,vec2 delta){
      vec3 a=p-point(coord-delta),b=point(coord+delta)-p;
      return abs(a.z)<abs(b.z)?a:b;
    }
    float shade(vec3 p){
      if(-p.z>420.)return 0.;
      vec3 n=normalize(cross(tangentAt(p,vec2(pixel.x,0.)),tangentAt(p,vec2(0.,pixel.y))));
      float metres=metresPerPixel(p);
      float radius=min(.74-.018*p.z,metres*56.);
      float span=radius/metres;
      float seed=fract(phase+52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      float sum=0.;
      vec2 dir=vec2(cos(seed*6.283),sin(seed*6.283));
      for(int i=0;i<${samples};i++){
        float t=(float(i)+seed)/${samples}.;
        vec2 offset=round(dir*(1.5+t*t*span))*pixel;
        vec3 v=point(coord+offset)-p;
        float d=length(v);
        float cosine=(dot(n,v)-.08*metres)/max(d,.0001);
        sum+=max(0.,cosine-.08)*(1.-smoothstep(.15*radius,radius,d));
        dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
      }
      return min(.68,sum*(2.65/${samples}.))*(1.-smoothstep(155.,420.,-p.z));
    }
`
