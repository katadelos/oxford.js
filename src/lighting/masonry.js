import * as T from 'three'
import {mobile} from '../core/device.js'
import {maxGlazingDepth} from '../core/facade.js'
import {heightAt} from '../landscape/terrain.js'

// Project the undersides of sills, string courses and eaves into a small
// world-aligned volume. Keep the grid fixed to the survey as it scrolls.
// The vertical falloff is broad, so it needs fewer samples than the plan.
const span=48,height=24,scale=mobile?5:6,rise=4
const width=span*scale,rows=height*rise
export function wallDeposits(air){
  const bytes=new Uint8Array(width*width*rows)
  const texture=new T.Data3DTexture(bytes,width,rows,width)
  texture.format=T.RedFormat
  texture.minFilter=texture.magFilter=T.LinearFilter
  const base=new T.Vector3(),matrix=new T.Matrix4()
  air.deposits={value:texture}
  air.depositBase={value:base}
  let dirty=true,cache=new Map()
  function ledges(mesh){
    const out=[]
    const {array,itemSize,count}=mesh.instanceMatrix
    const previous=cache.get(mesh)
    if(previous)return previous
    for(let i=0,j=itemSize/4;i<count;i++,j+=itemSize){
      // Reject uprights and pitched roofs before expanding affine matrices.
      if(array[j+1]<.035||array[j+1]>.53||Math.abs(array[j])+Math.abs(array[j+2])>.01)continue
      mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      const m=matrix.elements,w=Math.hypot(m[0],m[2]),d=Math.hypot(m[8],m[10])
      if(Math.max(w,d)<.28||Math.min(w,d)<.064||w*d>26)continue
      const x=m[12],z=m[14],ground=heightAt(x,z)
      const y=m[13]-.5*m[5]+(mesh.userData.level?0:ground)
      if(y<ground+.28)continue
      out.push({x,y,z,w,d,c:m[0]/w,s:m[2]/w,
        sx:(Math.abs(m[0])+Math.abs(m[8]))*.5,sz:(Math.abs(m[2])+Math.abs(m[10]))*.5})
    }
    return out
  }
  function paint({x,y,z,w,d,c,s,sx,sz}){
    x-=base.x;z-=base.z
    const top=rise*(y-base.y)
    if(x+sx<0||x-sx>span||z+sz<0||z-sz>span||top<=0||top>=rows)return
    const left=Math.max(0,Math.floor((x-sx)*scale)),right=Math.min(width,Math.ceil((x+sx)*scale))
    const front=Math.max(0,Math.floor((z-sz)*scale)),back=Math.min(width,Math.ceil((z+sz)*scale))
    const extent=rise*(.5+Math.min(1.5,3.5*Math.min(w,d)))
    const first=Math.max(0,Math.ceil(top-extent)),end=Math.ceil(top)
    for(let j=front;j<back;j++)for(let i=left;i<right;i++){
      const u=(i+.5)/scale-x,v=(j+.5)/scale-z
      if(Math.abs(c*u+s*v)>.5*w+.04||Math.abs(c*v-s*u)>.5*d+.04)continue
      for(let k=first;k<end;k++){
        const offset=(j*rows+k)*width+i
        const strength=1-Math.max(0,top-.5-k)/extent
        bytes[offset]=Math.max(bytes[offset],255*strength*strength)
      }
    }
  }
  function invalidate({center,radius}){
    if((center.x-base.x-span/2)**2+(center.z-base.z-span/2)**2<(radius+35)**2)dirty=true
  }
  function update(eye,nearby){
    const x=Math.round(eye.x/8)*8,z=Math.round(eye.z/8)*8
    if(!dirty&&base.x===x-span/2&&base.z===z-span/2)return
    const ground=heightAt(x,z)
    if(eye.y>ground+50){
      cache.clear()
      return
    }
    base.set(x-span/2,Math.round(ground/4)*4-4,z-span/2)
    const next=new Map()
    bytes.fill(0)
    nearby(x,z,35,mesh=>{
      if(!mesh.material.defines?.BOX&&mesh.geometry.type!=='WindowSill')return
      if(!mesh.userData.levels||!mesh.instanceMatrix.array.length)return
      const parts=ledges(mesh)
      next.set(mesh,parts)
      for(const ledge of parts)paint(ledge)
    })
    cache=next
    texture.needsUpdate=true
    dirty=false
  }
  return {update,invalidate}
}

// Positive values identify masonry, -.25 is thin shop and custom glazing.
// Explicit workshop walls carry their bond. For unlabelled boxes consider
// only broad upright faces, keeping narrow surrounds and painted wood clear.
export const wallVertex=`
  #ifdef BOX
    vWall=0.;
    #ifdef BOND
      vWall=float(BOND);
    #elif defined(USE_INSTANCING_COLOR)
      vec3 tint=instanceColor;
      float spanX=length(abs(objectNormal.x)>.5?basis[2]:basis[0]);
      if(spanX>=.256&&abs(basis[1].y)>=.256&&abs(objectNormal.y)<.1){
        if(tint.r>.216&&tint.g<tint.r*.54&&tint.b<tint.g*.87)vWall=2.;
        // Pale unlabelled panels can also be joinery. Keep the pale
        // deposit strength, but reserve the lime finish for BOND 4.
        else if(tint.r>.235&&tint.g>tint.r*.54&&tint.g<tint.r*.94&&tint.b<tint.g*.88)
          vWall=tint.r>.65&&tint.g>tint.r*.82?3.75:1.;
        else if(tint.r<.09&&tint.g>=tint.r&&tint.b>1.09*tint.r&&spanX>=.29&&spanX<=14.&&
          abs(basis[1].y)>=.48&&abs(basis[1].y)<=6.&&length(basis*objectNormal)<=${maxGlazingDepth})vWall=-.25;
      }
    #endif
  #endif
`

export const wallSurface=`
  #if defined(RESOLVE) || defined(BOX)
    uniform highp sampler3D deposits;
    uniform vec3 depositBase;
    float shelter(vec3 site,vec3 N,vec3 U,float cloud,float wash){
      vec3 volume=vec3(${span}.,${height}.,${span}.);
      vec3 uvw=(site+N*.109+.045*U*(cloud-.5)-depositBase)/volume;
      vec2 range=abs(site.xz-cameraPosition.xz);
      float fade=(1.-smoothstep(14.,19.,max(range.x,range.y)))
        *smoothstep(0.,.08,uvw.y)*(1.-smoothstep(.82,1.,uvw.y));
      if(fade<=0.||any(greaterThan(abs(uvw.xz-.5),vec2(.5))))return 0.;
      float cover=texture(deposits,uvw).r;
      float trail=texture(deposits,uvw+vec3(0.,.0375,0.)).r;
      float tail=texture(deposits,uvw+vec3(0.,.078,0.)).r;
      float rain=texture(deposits,uvw+vec3(.225*U.x,.75,.225*U.z)/volume).r;
      return fade*(cover*(1.06-.5*wash)+.18*trail*(.95-wash)+.067*tail*(.88-wash)-.25*rain*wash);
    }
  #endif
`

// Metres along the wall and absolute elevation are shared across cut
// panels. A single joint field controls parallax, colour and surface slope.
export const wallFinish=`
  #ifdef RESOLVE
    float fabric=colour.a-1.;
  #elif defined(BOX)
    float fabric=vWall;
  #endif
  bool masonry=false;
  #if defined(RESOLVE) || defined(BOX)
    masonry=fabric>.5&&face.y<.23&&survey.y>-.1;
    if(masonry){
      bool clay=fabric>1.5&&fabric<2.5;
      bool rubble=fabric>2.5&&fabric<3.5;
      vec3 N=normalize(vec3(axis.x,0.,axis.z)),U=vec3(N.z,0.,-N.x);
      // At street scale retain individual stains. From the air keep the
      // average soot colour as the streaks become too small to resolve.
      float detail=1.-smoothstep(55.,135.,length(vViewPosition));
      float cloud=.5,streak=.5,wash=.5;
      if(detail>0.){
        cloud=mix(.5,bank(uvM*.71),detail);
        streak=mix(.5,bank(vec2(uvM.x*6.4,uvM.y*.54)),detail);
        wash=mix(.5,smoothstep(.18,.87,bank(uvM*vec2(2.15,.56))*.64+.36*streak),detail);
      }
      float base=1.-smoothstep(0.,1.5+1.45*cloud,survey.y);
      float grime=.08+.22*cloud+.09*streak+.44*base+shelter(site,N,U,cloud,wash);
      if(!clay)grime+=.08+.15*wash+.26*(1.-smoothstep(2.,12.,survey.y))-.4*smoothstep(.32,.75,cloud)*wash;
      float pores=.5,patina=.5;
      vec2 scale=clay?vec2(.228,.076):rubble?vec2(.36,.173):vec2(.535,.245);
      float fade=detail*(1.-smoothstep(.17,.8,texel.y/scale.y));
      if(fabric>3.875&&fade>0.){
        // The same wall coordinates carry the limewash through window
        // cuts. A single float mark field gives the long, shallow strokes
        // and their slopes. Reuse the filtered weather grain for sand.
        vec2 frequency=vec2(2.4,6.8);
        vec3 stroke=billow(turn*uvM*frequency+vec2(cloud,.29*streak));
        float sand=clamp(.5+2.3*(weather-.97)+.31*fleck,0.,1.);
        float scour=smoothstep(.59,.83,.48*wash+.29*stroke.x+.23*sand);
        pores=mix(.5,sand,.67*fade);
        patina=mix(.5,stroke.x,fade);
        float lime=.17*(stroke.x-.5)+.09*(sand-.5)+.15*(wash-.5);
        diffuseColor.rgb*=1.+fade*(lime-vec3(.21,.24,.26)*scour);
        relief=fade*(.0037*(stroke.x-.5)+.0016*(sand-.5)-.002*scour);
        #if NUM_DIR_LIGHT_SHADOWS != 2
          vec2 slope=(stroke.yz*frequency)*turn*(.0037*fade);
          normal=normalize(normal-mat3(viewMatrix)*(U*slope.x+vec3(0.,slope.y,0.)));
        #endif
      }else if(fabric<3.5&&fade>0.){
        vec3 V=normalize(cameraPosition-site);
        float finegrain=mix(.5,mottled(uvM*135.),fine);
        vec2 warp=vec2(mottled(uvM*12.),mottled(uvM*19.))-.5;
        vec2 uv=uvM+(rubble?.016:.0025)*warp+.002*(finegrain-.5);
        float level=floor(uv.y/scale.y),header=mod(level,2.);
        if(clay&&header>.5)scale.x*=.5;
        if(rubble)scale.x*=.58+.84*grain(vec2(level,4.));
        uv.x+=clay?.058*header:.22*header+.12*grain(vec2(level,7.));
        vec2 ratio=uv/scale;
        vec2 bw=clay?vec2(.0047,.0041):rubble?vec2(.009,.008):vec2(.0055,.005);
        vec2 border=(.5-abs(fract(ratio)-.5))*scale;
        float gap=1.-smoothstep(-.001,.004,min(border.x-bw.x,border.y-bw.y));
        ratio-=vec2(dot(V,U),V.y)*(.0045*gap/max(.31,dot(V,N)))/scale;
        vec2 cell=floor(ratio);
        float tint=grain(cell+29.),heat=grain(cell+3.);
        patina=grain(cell+17.);
        vec2 delta=(.5-abs(fract(ratio)-.5))*scale;
        float damage=(1.-smoothstep(.05,.42,finegrain))*(.002+.004*patina);
        vec2 edgeDist=delta-bw-damage;
        vec2 width=max(texel*.55,vec2(.0008));
        vec2 groove=(1.-smoothstep(-width,.001+width,edgeDist))*min(vec2(1.),bw/width);
        float seam=max(groove.x,groove.y);
        float arris=1.-smoothstep(-.002,.005+damage,min(edgeDist.x,edgeDist.y));
        float pit=mix(.5,mottled(uvM*vec2(68.,152.)),fine);
        float firing=mottled(uvM*vec2(11.,27.)+patina);
        pores=finegrain*.46+pit*.34+firing*.2;
        float veining=mottled(uvM*vec2(2.7,14.5)+4.*warp);
        vec3 unit=diffuseColor.rgb*mix(vec3(.88,.86,.84),vec3(1.16,1.13,1.07),tint);
        if(clay){
          unit*=mix(vec3(.71,.84,.9),vec3(1.22,1.035,.91),heat);
          unit*=.75+.44*patina;
          if(patina<.072)unit*=vec3(.64,.71,.83);
          unit*=.7+.38*firing+.23*veining;
        }else unit*=.86+.21*veining+.08*patina;
        vec3 lime=(clay?vec3(.271,.225,.183):diffuseColor.rgb*.64)*(.63+.63*pores);
        vec3 albedo=mix(unit,lime,seam)*(.74+.50*pores);
        albedo*=1.-.39*arris*(1.-.54*seam);
        diffuseColor.rgb=mix(diffuseColor.rgb,albedo,fade);
        relief=fade*(-.006*arris+.0026*pores-.0015*pit*pit+.002*(heat-.5));
        #if NUM_DIR_LIGHT_SHADOWS != 2
          // Analytic joint slopes keep low-cost lighting sensitive to the sun.
          vec2 slope=sign(fract(ratio)-.5)*groove*(1.-groove)*1.35*fade;
          normal=normalize(normal+mat3(viewMatrix)*(U*slope.x+vec3(0.,slope.y,0.)));
        #endif
      }
      float crust=clamp(grime,0.,.96)*(.37+.67*cloud+.25*pores+.19*patina+.19*(streak-.5));
      if(fabric>3.5)crust*=.54;
      weather=(.78+.27*cloud+.12*streak)*mix(1.,.53+.78*pores,fine);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.026,.024,.021),min(.92,crust));
    }
  #endif
`
