import * as T from 'three'
import {mobile} from '../core/device.js'
import {maxGlazingDepth} from '../core/facade.js'
import {heightAt} from '../landscape/terrain.js'

// Project the undersides of sills, string courses and eaves into a small
// world-aligned volume. Keep the grid fixed to the survey as it scrolls.
// The vertical falloff is broad, so it needs fewer samples than the plan.
const span=48,height=24,scale=mobile?5:6,rise=4
const width=span*scale,rows=height*rise
export function wallDeposits(air,renderer){
  const bytes=new Uint8Array(width*width*rows)
  const texture=new T.Data3DTexture(bytes,width,rows,width)
  texture.format=T.RedFormat
  texture.wrapS=texture.wrapR=T.RepeatWrapping
  texture.minFilter=texture.magFilter=T.LinearFilter
  // The staging view shares the CPU data. Keep the complete volume
  // current for a context restore, but upload only newly exposed strips.
  const staging=new T.Data3DTexture(bytes,width,rows,width),box=new T.Box3()
  let resident=false
  texture.onUpdate=()=>{resident=true}
  const base=new T.Vector3(),matrix=new T.Matrix4()
  air.deposits={value:texture}
  air.depositBase={value:base}
  let dirty=true,cache=new Map(),cx=Infinity,cz=Infinity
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
  function paint({x,y,z,w,d,c,s,sx,sz},x0,z0,x1,z1,offsetX,offsetZ){
    x-=cx-span/2;z-=cz-span/2
    const top=rise*(y-base.y)
    if(top<=0||top>=rows||(x+sx)*scale<=x0||(z+sz)*scale<=z0||
      (x-sx)*scale>=x1||(z-sz)*scale>=z1)return
    const left=Math.max(x0,Math.floor((x-sx)*scale)),right=Math.min(x1,Math.ceil((x+sx)*scale))
    const front=Math.max(z0,Math.floor((z-sz)*scale)),back=Math.min(z1,Math.ceil((z+sz)*scale))
    const extent=rise*(.5+Math.min(1.5,3.5*Math.min(w,d)))
    const first=Math.max(0,Math.ceil(top-extent)),end=Math.ceil(top)
    for(let j=front;j<back;j++)for(let i=left;i<right;i++){
      const u=(i+.5)/scale-x,v=(j+.5)/scale-z
      if(Math.abs(c*u+s*v)>.5*w+.04||Math.abs(c*v-s*u)>.5*d+.04)continue
      let offset=(((j+offsetZ)%width)*rows+first)*width+(i+offsetX)%width
      for(let k=first;k<end;k++,offset+=width){
        const strength=1-Math.max(0,top-.5-k)/extent
        bytes[offset]=Math.max(bytes[offset],255*strength*strength)
      }
    }
  }
  function invalidate({center,radius}){
    if((center.x-cx)**2+(center.z-cz)**2<(radius+35)**2)dirty=true
  }
  // A two-metre step divides the volume exactly. An incoming strip
  // always replaces the outgoing one at the same texture coordinates.
  const step=2
  function strip(dx,dz){
    const x0=dx>0?width-dx:0,x1=dx<0?-dx:width
    const z0=dz>0?width-dz:0,z1=dz<0?-dz:width
    const ox=(cx-span/2-base.x)*scale,oz=(cz-span/2-base.z)*scale
    const x=(x0+ox)%width,z=(z0+oz)%width
    const w=x1-x0,d=z1-z0
    if(w===width)bytes.fill(0,z*rows*width,(z+d)*rows*width)
    else for(let k=x;k<bytes.length;k+=width){
      for(let i=k;i<k+w;i++)bytes[i]=0
    }
    for(const parts of cache.values())for(const part of parts)paint(part,x0,z0,x1,z1,ox,oz)
    box.min.set(dx?x:0,0,dz?z:0)
    box.max.set(box.min.x+w,rows,box.min.z+d)
    renderer.copyTextureToTexture(staging,texture,box,box.min)
  }
  function update(eye,nearby){
    // Shelter fades out by 19 m. Leave a guard for the widest tap
    // and enough hysteresis to walk back and forth across a grid line.
    const dx=eye.x-cx,dz=eye.z-cz
    if(!dirty&&Math.max(Math.abs(dx),Math.abs(dz))<=4.25)return
    const walk=resident&&!dirty&&Math.max(Math.abs(dx),Math.abs(dz))<=6
    const x=walk?cx+(Math.abs(dx)>4.25?Math.sign(dx)*step:0):Math.round(eye.x/step)*step
    const z=walk?cz+(Math.abs(dz)>4.25?Math.sign(dz)*step:0):Math.round(eye.z/step)*step
    const ground=heightAt(x,z)
    if(eye.y>ground+50){
      cache.clear()
      return
    }
    const sx=(x-cx)*scale,sz=(z-cz)*scale
    cx=x;cz=z
    const next=new Map()
    nearby(x,z,35,mesh=>{
      if(!mesh.material.defines?.BOX&&mesh.geometry.type!=='WindowSill')return
      if(!mesh.userData.levels||!mesh.instanceMatrix.array.length)return
      next.set(mesh,ledges(mesh))
    })
    cache=next
    if(walk&&Math.abs(ground-base.y-4)<3){
      // Shift by whole periods only, keeping the original texel origin.
      base.x+=Math.floor((x-span/2-base.x)/span)*span
      base.z+=Math.floor((z-span/2-base.z)/span)*span
      renderer.state.activeTexture(renderer.getContext().TEXTURE0)
      if(sx)strip(sx,0)
      if(sz)strip(0,sz)
      return
    }
    base.set(x-span/2,Math.round(ground/4)*4-4,z-span/2)
    bytes.fill(0)
    for(const parts of cache.values())for(const part of parts)paint(part,0,0,width,width,0,0)
    resident=false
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
      if(fade<=0.)return 0.;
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
  #elif defined(BOND)
    // A whole draw shares the specified finish. Keep it constant so
    // the forward shader can discard the other masonry calculations.
    const float fabric=float(BOND);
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
      // Inferred tints stop at 3.75. Only specified walls and the
      // combined surface pass can contain flint or lime render.
      #if defined(BOND) || defined(RESOLVE)
      if(fabric>4.5&&fade>0.){
        // Knapped flint in pale lime. Perturb both axes so that nodules
        // nest into adjacent beds without continuous horizontal joints.
        vec2 size=vec2(.178,.134);
        vec2 p=uvM/size;
        float grit=mottled(uvM*87.);
        p+=.23*(vec2(mottled(uvM*11.),mottled(uvM*17.))-.5)+.072*(grit-.5);
        vec2 grid=floor(p),local=fract(p),chip=vec2(0.),stone=vec2(0.);
        float first=9.,second=9.;
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
          vec2 q=vec2(float(i),float(j)),id=grid+q;
          vec2 centre=.15+.7*vec2(grain(id),grain(id+71.));
          vec2 d=local-q-centre;
          float dist=dot(d,d);
          if(dist<first){
            second=first;
            first=dist;
            chip=d;
            stone=id;
          }else second=min(second,dist);
        }
        float tone=grain(stone+37.),sizeNoise=grain(stone+11.);
        float edge=min((second-first)*.55,.31+.19*sizeNoise-first);
        float blur=.012+min(.13,texel.y*2.1);
        float core=smoothstep(.052-blur,.085+blur,edge);
        float faceTone=.21+.72*tone*tone+.15*grit;
        vec3 rock=mix(vec3(.81,.89,1.),vec3(1.16,.98,.84),sizeNoise)*faceTone;
        vec3 mortar=vec3(1.42,1.34,1.19)*(.78+.45*grit);
        float rim=smoothstep(.02,.07,edge)*(1.-smoothstep(.07,.125,edge));
        float visible=fade*(1.-smoothstep(.035,.12,texel.y));
        diffuseColor.rgb*=mix(vec3(1.),mix(mortar,rock,core)*(1.-.26*rim),visible);
        pores=mix(.5,grit,visible);
        patina=mix(.5,tone,visible);
        relief=visible*(.009*core+.003*grit-.005*first);
        #if NUM_DIR_LIGHT_SHADOWS != 2
          vec2 slope=chip*visible*(.21*core+.63*rim);
          normal=normalize(normal+mat3(viewMatrix)*(U*slope.x+vec3(0.,slope.y,0.)));
        #endif
      }else if(fabric>3.875&&fade>0.){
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
      }
      #endif
      if(fabric<3.5&&fade>0.){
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
      if(fabric>3.5)crust*=fabric>4.5?.68:.54;
      weather=(.78+.27*cloud+.12*streak)*mix(1.,.53+.78*pores,fine);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.026,.024,.021),min(.92,crust));
    }
  #endif
`
