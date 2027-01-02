// Shared by the multi-frame city resolve and single workshop exposures.
// The camera supplies point(uv) and the projected height of a pixel.
export const contactShade=samples=>`
    // Recover the local tangent plane from the closer neighbour on
    // each axis, avoiding false creases on silhouettes.
    vec3 tangentAt(vec3 p,vec2 delta,out vec3 other){
      vec3 a=p-point(coord-delta),b=point(coord+delta)-p;
      other=abs(a.z)<abs(b.z)?b:-a;
      return abs(a.z)<abs(b.z)?a:b;
    }
    float contact(vec3 n,vec3 delta,float metres){
      float d=length(delta);
      float angle=dot(n,delta)/max(d,.0001);
      return smoothstep(.14,.85,angle)*(1.-smoothstep(.04,.20,d))*min(1.,.04/metres);
    }
    vec4 contactLight(vec3 p,vec3 colour){
      if(-p.z>420.)return vec4(colour,0.);
      vec3 a,b;
      vec3 axis=cross(tangentAt(p,vec2(pixel.x,0.),a),tangentAt(p,vec2(0.,pixel.y),b));
      vec3 n=axis*inversesqrt(max(dot(axis,axis),1e-24));
      float metres=metresPerPixel(p);
      float tight=contact(n,a,metres)+contact(n,b,metres);
      // At arm's length a hand or the lip of a shelf can cover more
      // than 56 pixels. Keep a physical neighbourhood around the joint.
      float radius=min(.64-.012*p.z,clamp(.22,metres*56.,metres*140.));
      float span=radius/metres;
      float seed=fract(phase+52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      float sum=0.;
      vec3 returned=vec3(0.);
      vec2 dir=vec2(cos(seed*6.283),sin(seed*6.283));
      for(int i=0;i<${samples};i++){
        float t=(float(i)+seed)/${samples}.;
        vec2 offset=round(dir*(1.5+t*t*span))*pixel;
        vec3 v=point(coord+offset)-p;
        float d=length(v);
        float cosine=(dot(n,v)-.08*metres)/max(d,.0001);
        float block=max(0.,cosine-.08)*(1.-smoothstep(.18*radius,radius,d));
        // A nearby edge covers a larger solid angle than an equally
        // steep edge behind it. Only the former makes a contact shadow.
        float close=1.-smoothstep(.027,.14,d);
        // A penumbra at a foot, rim or seam shrinks to the contact.
        // Fade this shortest lobe once a pixel is wider than the gap.
        sum+=block*(1.+.62*close+.74*(1.-smoothstep(.005,.036,d))*(1.-smoothstep(.002,.012,metres)));
        if(block>.025&&d<.82){
          vec3 source=textureLod(image,coord+offset,0.).rgb;
          // Bound radiance, not the individual channels. A scarlet
          // stall front returns scarlet light even in direct sun.
          float peak=max(source.r,max(source.g,source.b));
          returned+=block*source*(1.-smoothstep(.32,.82,d))/max(1.,1.5*peak);
        }
        dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
      }
      float obscured=sum*(3.05/${samples}.)+.26*tight;
      float loss=min(.69,obscured/(1.+.54*obscured))*(1.-smoothstep(155.,420.,-p.z));
      float diffuse=1.-smoothstep(.24,.80,max(colour.r,max(colour.g,colour.b)));
      // Estimate receiver reflectance from the current scene, separating
      // the colour of the object from the low light under a shelf.
      float light=dot(colour,vec3(.2126,.7152,.0722));
      vec3 tint=min(vec3(.78),colour*inversesqrt(max(.032,2.*light)));
      vec3 fill=returned*(1.18/${samples}.)*diffuse*tint;
      return vec4(colour+fill,loss*(.45+.55*diffuse));
    }
`
