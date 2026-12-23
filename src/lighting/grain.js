import * as T from 'three'

// One seamless sample for the whole town. R carries the broken surface,
// G the finer inclusions, BA the slopes of the same relief. Filtering the
// signed slopes along with the colour lets distant grit settle to flat.
export function grainPixels(){
  const n=512,count=n*n,mask=n-1
  let seed=1876
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5)
  const field=new Float32Array(count),sand=new Float32Array(count)
  const lattice=new Float32Array(count/4)
  function layer(target,size,weight){
    const step=n/size
    for(let i=0;i<size*size;i++)lattice[i]=random()*weight
    for(let y=0;y<n;y++){
      const row=Math.floor(y/step)*size,next=(row+size)%(size*size)
      const t=y%step/step,v=t*t*(3-2*t)
      for(let x=0,i=y*n;x<n;x+=step){
        const a=x/step,b=(a+1)%size
        const left=lattice[row+a]*(1-v)+lattice[next+a]*v
        const right=lattice[row+b]*(1-v)+lattice[next+b]*v
        for(let j=0;j<step;j++){
          const u=j/step
          target[i++]+=left+(right-left)*u*u*(3-2*u)
        }
      }
    }
  }
  for(const size of [4,8,16,32,64,128,256])layer(field,size,size<32?.28:.21)
  for(const size of [32,64,128,256])layer(sand,size,.36)
  const pixels=new Uint8ClampedArray(4*count)
  for(let i=0;i<count;i++){
    // Irregular hollows and small pale grains, clustered in the softer beds.
    const g=sand[i]+.32*random(),bed=field[i]
    const pit=Math.max(0,-g-.17+.23*bed),chip=Math.max(0,g-.21)
    field[i]=bed+.16*g-1.15*pit+.39*chip
    pixels[4*i]=128+255*field[i]
    pixels[4*i+1]=128+178*g+268*(chip-pit)
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x
    pixels[4*i+2]=128+325*(field[y*n+((x+1)&mask)]-field[y*n+((x-1)&mask)])
    pixels[4*i+3]=128+325*(field[((y+1)&mask)*n+x]-field[((y-1)&mask)*n+x])
  }
  return new Uint8Array(pixels.buffer)
}

export function surfaceGrain(data){
  const texture=new T.DataTexture(import.meta.prebuilt?data:grainPixels(),512,512)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.generateMipmaps=true
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.magFilter=T.LinearFilter
  texture.anisotropy=2
  texture.needsUpdate=true
  return texture
}

// Capture and forward shading need the same metric projection before
// taking derivatives, especially on foreshortened roof slopes.
export const surfaceCoordinates=`
  vec2 surfaceUV(vec3 site,vec3 axis,vec3 face,float height){
    if(height>2.8&&axis.y>.33&&axis.y<.985){
      // Run along the eave, with rise divided by sin(pitch) up the slope.
      return vec2(dot(site.xz,vec2(axis.z,-axis.x)),site.y)/length(axis.xz);
    }
    if(face.y>.74)return site.xz;
    return vec2(dot(site.xz,normalize(vec2(axis.z,-axis.x)+vec2(.000001))),site.y);
  }
  // Integrate both edges of a narrow joint when it projects below a pixel.
  float flagShade(vec4 slab,vec2 footprint){
    vec2 d=slab.zw-abs(slab.xy);
    vec2 width=max(footprint*.52,vec2(.0005));
    vec2 edge=(1.-smoothstep(-width,.016+width,d))*min(vec2(1.),.015/width);
    return 1.-.63*max(edge.x,edge.y);
  }
`

export const grainShader=`
  ${surfaceCoordinates}
  // Oxfordshire Strategic Stone Study, pp. 5 and 9. Buff, shelly oolites
  // weather cream through golden brown. Preserve dark stone and grey
  // granite, and let the authored tint distinguish different quarries.
  float pigmentLime(vec3 tint){
    if(tint.r<=.19)return 0.;
    return smoothstep(.19,.39,tint.r)*smoothstep(.04,.14,tint.r-tint.b)
      *smoothstep(.5,.69,tint.g/tint.r)*smoothstep(.21,.38,tint.b/tint.r);
  }
  #ifdef CACHED_FINISH
    flat in float cachedLime;
    // Snow can tint the pigment before the limestone test.
    #define limestone(tint) (snow>0.?pigmentLime(tint):cachedLime)
  #else
    #define limestone(tint) pigmentLime(tint)
  #endif
  vec3 freestone(vec3 tint){
    return mix(tint,vec3(.776,.637,.419),.52);
  }
  uniform sampler2D mineral;
  // In the combined pass adjacent pixels can belong to different objects.
  // Use the footprint recorded on the original face for all three scales.
  vec4 surfaceSample(vec2 uv,vec2 footprint){
    return textureGrad(mineral,uv,vec2(footprint.x,0.),vec2(0.,footprint.y))-.5;
  }
`

// Trim and paving are cut to size by the model. Give these a continuous
// grain without drawing a second set of joints through the mouldings.
export const exposedFinish=`
  float polish=0.;
  #if (defined(USE_COLOR) || defined(BOX)) && !defined(GROWTH) && !defined(GROUND) && !defined(AUDITORIUM) && !defined(ACTOR) && !defined(PANE) && !defined(SHOP_PLATE) && !defined(USE_MAP) && !defined(TREE)
    bool opaque=exterior&&!masonry;
    #if defined(RESOLVE)
      opaque=opaque&&colour.a==1.;
    #elif defined(BOX)
      opaque=opaque&&fabric>=0.;
    #elif defined(DOOR)
      opaque=opaque&&doorGlass<.5;
    #endif
    if(opaque&&distanceFade>0.){
      vec3 tint=diffuseColor.rgb;
      bool paving=axis.y>.92&&survey.y<.42;
      bool roof=axis.y>.33&&axis.y<.985&&survey.y>2.8&&tint.r<.32&&tint.g<.17&&tint.b<.21;
      if(roof){
        vec2 uv=uvM;
        vec2 width=max(texel,vec2(.0005));
        vec4 cleft=surfaceSample(uv*vec2(.56,1.36),width*vec2(.56,1.36));
        bool clay=tint.r>1.3*tint.g;
        // Shallow lead roofs are laid in long bays with raised rolls.
        bool lead=!clay&&axis.y>.87&&tint.g>.115&&tint.g>.95*tint.r;
        vec2 gauge=lead?vec2(.63,2.1):clay?vec2(.167,.115):vec2(.264,.19);
        float row=floor((uv.y+.002*cleft.r)/gauge.y);
        if(!lead)uv.x+=gauge.x*(.5*mod(row,2.)+.085*grain(vec2(row,5.)));
        vec2 tile=(uv+.002*cleft.r)/gauge;
        float tone=grain(floor(tile));
        vec2 local=fract(tile)*gauge;
        vec2 edge=min(local,gauge-local);
        vec2 blur=.001+.56*width;
        vec2 joint=(1.-smoothstep(-blur,blur,edge-vec2(.0028,.0052)))*min(vec2(1.),vec2(.005,.01)/blur);
        float lip=1.-smoothstep(.002,.008+blur.y,abs(local.y-.009));
        float visibility=distanceFade*(1.-smoothstep(.4,1.28,width.y/gauge.y));
        float value=.98+(lead?.13:.28)*(tone-.5);
        value*=1.-.46*joint.x-.46*joint.y+.26*lip*min(1.,.009/blur.y);
        float roll=lead?1.-smoothstep(.009,.028+blur.x,edge.x):0.;
        value+=roll*(local.x<.1?.25:-.22)*min(1.,.024/blur.x);
        diffuseColor.rgb*=1.+distanceFade*(.43*cleft.r+.18*cleft.g);
        diffuseColor.rgb*=mix(vec3(1.),vec3(value)+vec3(.076,0.,-.064)*(tone-.5),visibility);
        if(!clay)polish=visibility*(.25+.17*tone);
        relief=visibility*(.008*(local.y/gauge.y-joint.y)-.004*joint.x+.002*cleft.r+.024*roll);
      }else{
        bool timber=!paving&&tint.r<.23&&tint.g<.185&&tint.b<.19;
        vec2 freq=timber?vec2(2.6,.16):paving?vec2(1.33,.93):vec2(.89);
        #ifdef BOX
          if(timber&&panel.z>panel.w)freq=freq.yx;
        #endif
        // On a rounded shaft the interpolated normal sweeps across the
        // entire town when used as a projection axis. Project each facet
        // onto a fixed plane so that the grain keeps its physical size.
        vec2 uv=uvM,width=texel;
        if(face.y<.74&&texel.x>max(.12,texel.y*8.)){
          uv=face.x>face.z?site.zy:site.xy;
          width.x=texel.y;
        }
        vec4 finish=surfaceSample(uv*freq,width*freq);
        vec4 worn=surfaceSample(uv*.167,width*.167);
        float textureGrain=finish.r+.47*finish.g;
        float age=surfaceWear*smoothstep(.17,.45,-worn.r-.32*textureGrain);
        float mark=textureGrain*(timber?.36:.47)+worn.r*(paving?.55:.29);
        float lime=paving||timber?0.:limestone(tint);
        diffuseColor.rgb=mix(tint,max(tint,freestone(tint)),lime);
        diffuseColor.rgb*=1.+distanceFade*(mark-vec3(.2,.19,.16)*age)*(1.-.41*lime);
        relief+=distanceFade*((paving?.006:.002)*textureGrain+.002*worn.r);
        if(timber)polish=distanceFade*(.63+.36*finish.r-.32*age);
        if(paving)polish=distanceFade*.18;
      }
    }
  #endif
`
