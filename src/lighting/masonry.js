import {uploadVolume} from '../core/volume.js'
import * as T from 'three'
import {profile} from '../engine/profile.js'
import {maxGlazingDepth} from '../core/facade.js'
import {heightAt} from '../landscape/terrain.js'

// Project the undersides of sills, string courses and eaves into a small
// world-aligned volume. Keep the grid fixed to the survey as it scrolls.
// The vertical falloff is broad, so it needs fewer samples than the plan.
const span=48,height=24,scale=profile.compact?5:6,rise=4
const width=span*scale,rows=height*rise
export function wallDeposits(air,renderer){
  const bytes=new Uint8Array(width*width*rows)
  const texture=new T.Data3DTexture(bytes,width,rows,width)
  texture.format=T.RedFormat
  texture.wrapS=texture.wrapR=T.RepeatWrapping
  texture.minFilter=texture.magFilter=T.LinearFilter
  // A two-metre step spans 10 or 12 bytes. Gather each east-west
  // strip in pairs so both renderers upload only the changed texels.
  const step=2,pairs=new Uint16Array(bytes.buffer)
  const band=new Uint16Array(step*scale/2*rows*width),column=new Uint8Array(band.buffer)
  let resident=false
  texture.onUpdate=()=>{resident=true}
  const base=new T.Vector3(),matrix=new T.Matrix4()
  air.deposits={value:texture}
  air.depositBase={value:base}
  let dirty=true,cache=new Map(),cx=Infinity,cz=Infinity
  function ledges(mesh){
    const previous=cache.get(mesh)
    if(previous)return previous
    // Keep the centres and extents together for the incoming strip test.
    // A busy frontage otherwise allocates thousands of short-lived objects.
    const out=[]
    const {array,itemSize,count}=mesh.instanceMatrix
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
      out.push(x,z,(Math.abs(m[0])+Math.abs(m[8]))*.5,(Math.abs(m[2])+Math.abs(m[10]))*.5,
        y,w,d,m[0]/w,m[2]/w)
    }
    return out
  }
  function paint(parts,x0,z0,x1,z1,offsetX,offsetZ){
    const west=cx-span/2,north=cz-span/2
    for(let at=0;at<parts.length;at+=9){
      const x=parts[at]-west,z=parts[at+1]-north,sx=parts[at+2],sz=parts[at+3]
      if((x+sx)*scale<=x0||(z+sz)*scale<=z0||(x-sx)*scale>=x1||(z-sz)*scale>=z1)continue
      const y=parts[at+4],w=parts[at+5],d=parts[at+6],c=parts[at+7],s=parts[at+8]
      const top=rise*(y-base.y)
      if(top<=0||top>=rows)continue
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
  }
  function castsLedges(mesh){
    return (mesh.material.defines?.BOX||mesh.geometry.type==='WindowSill')&&
      mesh.userData.levels&&mesh.instanceMatrix.array.length
  }
  function within({center,radius}){
    return (center.x-cx)**2+(center.z-cz)**2<=(radius+35)**2
  }
  function invalidate({bounds,items}){
    if(dirty||!within(bounds))return
    for(const {mesh,sphere} of items)if(within(sphere)&&castsLedges(mesh)){
      dirty=true
      break
    }
  }
  // A two-metre step divides the volume exactly. An incoming strip
  // always replaces the outgoing one at the same texture coordinates.
  function strip(dx,dz){
    const x0=dx>0?width-dx:0,x1=dx<0?-dx:width
    const z0=dz>0?width-dz:0,z1=dz<0?-dz:width
    const ox=(cx-span/2-base.x)*scale,oz=(cz-span/2-base.z)*scale
    const x=(x0+ox)%width,z=(z0+oz)%width
    const w=x1-x0,d=z1-z0
    if(w===width)bytes.fill(0,z*rows*width,(z+d)*rows*width)
    else for(let k=x/2;k<pairs.length;k+=width/2){
      for(let i=k;i<k+w/2;i++)pairs[i]=0
    }
    for(const parts of cache.values())paint(parts,x0,z0,x1,z1,ox,oz)
    let data
    if(dx){
      for(let i=x/2,j=0;i<pairs.length;i+=width/2)
        for(let k=0;k<w/2;k++)band[j++]=pairs[i+k]
      data=column
    }else data=bytes.subarray(z*rows*width,(z+d)*rows*width)
    if(import.meta.webgpu)texture.userData.writeStrip(data,dx?x:0,dz?z:0,w,d)
    else uploadVolume(renderer,texture,data,dx?x:0,0,dz?z:0,w,rows,d)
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
      if(!castsLedges(mesh))return
      next.set(mesh,ledges(mesh))
    })
    cache=next
    if(walk&&Math.abs(ground-base.y-4)<3){
      // Shift by whole periods only, keeping the original texel origin.
      base.x+=Math.floor((x-span/2-base.x)/span)*span
      base.z+=Math.floor((z-span/2-base.z)/span)*span
      if(sx)strip(sx,0)
      if(sz)strip(0,sz)
      return
    }
    base.set(x-span/2,Math.round(ground/4)*4-4,z-span/2)
    bytes.fill(0)
    for(const parts of cache.values())paint(parts,0,0,width,width,0,0)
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
    #elif defined(CACHED_FINISH)
      int kind=(finishCode>>(abs(objectNormal.x)>.5?0:3))&7;
      if(abs(objectNormal.y)<.1)vWall=kind==4?-.25:kind==3?3.75:float(kind);
    #elif defined(USE_INSTANCING_COLOR) && !defined(PLAIN_RECORDS)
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
    vec2 shelter(vec3 site,vec3 N,vec3 U,float cloud,float wash){
      vec3 volume=vec3(${span}.,${height}.,${span}.);
      vec3 uvw=(site+N*.109+.045*U*(cloud-.5)-depositBase)/volume;
      vec2 range=abs(site.xz-cameraPosition.xz);
      float fade=(1.-smoothstep(14.,19.,max(range.x,range.y)))
        *smoothstep(0.,.08,uvw.y)*(1.-smoothstep(.82,1.,uvw.y));
      if(fade<=0.)return vec2(0.);
      float cover=texture(deposits,uvw).r;
      float trail=texture(deposits,uvw+vec3(0.,.0375,0.)).r;
      float tail=texture(deposits,uvw+vec3(0.,.078,0.)).r;
      float rain=texture(deposits,uvw+vec3(.225*U.x,.75,.225*U.z)/volume).r;
      float catchment=cover*(1.06-.5*wash)+.18*trail*(.95-wash)+.067*tail*(.88-wash)-.25*rain*wash;
      return vec2(max(0.,catchment),fade);
    }
  #endif
`

// Metres along the wall and absolute elevation are shared across cut
// panels. One joint field controls the mortar, worn edges and surface slope.
export const wallFinish=`
  #ifdef RESOLVE
    float fabric=colour.a-1.;
  #elif defined(PLAIN_RECORDS)
    const float fabric=0.;
  #elif defined(BOND)
    // A whole draw shares the specified finish. Keep it constant so
    // the forward shader can discard the other masonry calculations.
    const float fabric=float(BOND);
  #elif defined(BOX)
    float fabric=vWall;
  #endif
  bool masonry=false;
  #if defined(RESOLVE) || defined(BOX)
    #ifndef NO_STONE
    masonry=fabric>.5&&face.y<.23&&survey.y>-.1;
    #endif
    if(masonry){
      bool clay=fabric>1.5&&fabric<2.5;
      bool rubble=fabric>2.5&&fabric<3.5;
      // Keep the original iron-rich bedding colour on weathered ashlar.
      // 1.25 is exact in both the instance shader and the surface buffer.
      bool aged=fabric==1.25;
      vec4 dry=clay?dryBrick:rubble?dryRubble:dryAshlar;
      if(fabric>3.875)dry=fabric>4.5?dryFlint:dryRender;
      float limeStone=!clay&&fabric<3.5?limestone(diffuseColor.rgb):0.;
      diffuseColor.rgb=mix(diffuseColor.rgb,freestone(diffuseColor.rgb),limeStone*(aged?.06:rubble?.61:1.));
      vec3 N=normalize(vec3(axis.x,0.,axis.z)),U=vec3(N.z,0.,-N.x);
      // At street scale retain individual stains. From the air keep the
      // average soot colour as the streaks become too small to resolve.
      float detail=1.-smoothstep(55.,135.,length(vViewPosition));
      vec3 layer=fabric>3.5?layerPlaster:clay?layerBrick:rubble?layerRubble:layerStone;
      vec4 bed=vec4(0.),rock=vec4(0.),pigment=vec4(0.);
      float cloud=.5,streak=.5,wash=.5;
      if(detail>0.){
        bed=surfaceSample(uvM*.213,texel*.213)*detail;
        rock=cutSample(uvM,texel,layer)*detail;
        if(fabric>3.5)pigment=finishSample(uvM,texel,layer)*detail;
        vec2 run=vec2(.73,.065);
        float drip=surfaceSample(uvM*run,texel*run).r;
        cloud=clamp(.5+detail*(bank(uvM*.56)-.5)+.55*bed.r,0.,1.);
        streak=clamp(.5+detail*drip*1.7,0.,1.);
        wash=smoothstep(.16,.81,.48*cloud+.52*streak+.21*rock.r);
      }
      float base=1.-smoothstep(.05,1.2+1.15*cloud,survey.y);
      float cover=float((localBake>>3)&3)/3.;
      float shelteredWall=cover*(.16+.18*streak)*(1.-.55*wash);
      // The coarse drainage bit belongs to a whole panel. At arm's
      // length let the projected sill cast one trail across the cuts.
      vec2 ledge=shelter(site,N,U,cloud,wash);
      float deposit=mix(shelteredWall,ledge.x,ledge.y);
      float drainage=mix(float((localBake>>6)&1),smoothstep(.05,.58,ledge.x),ledge.y);
      float flow=drainage*smoothstep(.35,.82,streak+.18*bed.r);
      float damp=clamp((.68*base+.56*flow)*dry.y,0.,1.);
      float grime=.071+.068*cloud+.048*streak+.28*base;
      grime+=deposit*(.57+.57*streak+.28*bed.r+.25*rock.r);
      if(!clay)grime+=.09*(1.-smoothstep(2.,12.,survey.y))-.067*wash;
      float pores=.5,patina=.5;
      vec2 scale=clay?vec2(.228,.076):rubble?vec2(.323,.162):vec2(.567,.258);
      float spanM=max(texel.x/scale.x,texel.y/scale.y);
      float fade=detail*(1.-smoothstep(.24,.91,spanM));
      if(clay){
        // A stretcher still covers three pixels at one course per pixel.
        // Let the edge slope settle first. Beyond that, retain the mean
        // lime fraction of alternating header and stretcher courses.
        fade=detail*(1.-smoothstep(.38,1.58,spanM));
        vec3 fired=diffuseColor.rgb*(1.+.19*bed.r+.16*(wash-.5));
        vec3 stock=mix(fired,vec3(.29,.248,.201),.176)*.92;
        diffuseColor.rgb=mix(diffuseColor.rgb,stock,1.-fade);
      }
      // Inferred tints stop at 3.75. Only specified walls and the
      // combined surface pass can contain flint or lime render.
      #if defined(BOND) || defined(RESOLVE)
      if(fabric>4.5&&fade>0.){
        // Knapped flint in pale lime. Perturb both axes so that nodules
        // nest into adjacent beds without continuous horizontal joints.
        vec2 size=vec2(.178,.134);
        vec2 p=uvM/size;
        float grit=.5+rock.r+.33*rock.g;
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
        dry.y=mix(dryRender.y,dryFlint.y,core*visible);
        vec4 fracture=cutSample(uvM+tone,texel,layerFlint);
        pigment=mix(pigment,finishSample(uvM+tone,texel,layerFlint),visible*core);
        diffuseColor.rgb*=1.+visible*core*(.76*fracture.r+.12*fracture.g);
        pores=mix(.5,grit,visible);
        patina=mix(.5,tone,visible);
        relief=visible*(.009*core+.003*grit-.005*first+.002*core*fracture.r);
        #if NUM_DIR_LIGHT_SHADOWS != 2
          vec2 slope=visible*(chip*(.21*core+.63*rim)-core*.57*fracture.ba);
          normal=normalize(normal+mat3(viewMatrix)*(U*slope.x+vec3(0.,slope.y,0.)));
        #endif
      }else if(fabric>3.875&&fade>0.){
        // Float strokes follow the wall through window cuts. Sand is
        // exposed first under a drip and at the foot of the render.
        float scour=smoothstep(.18,.54,.43*flow+.24*base-.71*rock.g+.06*streak);
        dry.y+=.13*scour;
        pores=.5+rock.g;
        patina=.5+rock.r;
        diffuseColor.rgb*=1.+fade*(.84*rock.r+.042*rock.g+.073*(wash-.5)-vec3(.14,.17,.19)*scour*surfaceWear);
      }
      #endif
      if(fabric<3.5&&fade>0.){
        // Position a joint in each pair of stones. Sharing the boundary
        // between the two keeps the bond continuous through window cuts.
        vec2 uv=uvM+(rubble?.026:clay?.004:.006)*bed.rg+.003*rock.rg;
        vec4 cleave=vec4(0.);
        vec2 rake=vec2(0.);
        if(rubble){
          // Broad beds sag gently between levelling courses. The split
          // rock has a much shorter vertical grain than the whole face.
          vec2 freq=vec2(.41,1.62);
          cleave=surfaceSample(uvM*freq+bed.rg*.04,texel*freq);
          vec3 eye=normalize(cameraPosition-site);
          rake=vec2(dot(U,eye),eye.y)/max(.36,dot(N,eye));
          uv+=vec2(.019,.009)*vec2(rock.r,cleave.r)+vec2(0.,.025*bed.r);
          uv+=rake*(.012*cleave.r+.006*rock.g)*(1.-smoothstep(.006,.029,max(texel.x,texel.y)));
        }
        float course=uv.y/scale.y;
        float pairY=floor(course*.5);
        ${import.meta.prebuilt&&!profile.compact?`
        int row=int(pairY)+512;
        ivec2 address=ivec2(2*(row&127),row>>7);
        vec4 lower=texelFetch(courses,address,0);
        float splitY=clay?1.:1.+(rubble?.75:.32)*lower.x;
        float secondY=step(splitY,course-2.*pairY);
        float level=2.*pairY+secondY;
        vec2 bond=secondY==0.?lower.yz:texelFetch(courses,address+ivec2(1,0),0).xy;
        if(clay&&secondY>.5)scale.x*=.5;
        if(rubble)scale.x*=bond.x;
        uv.x+=clay?.058*secondY:scale.x*(.63*secondY+bond.y);
        `:`
        float splitY=clay?1.:1.+(rubble?.75:.32)*(grain(vec2(pairY,12.))-.5);
        float secondY=step(splitY,course-2.*pairY);
        float level=2.*pairY+secondY;
        float header=mod(level,2.);
        if(clay&&header>.5)scale.x*=.5;
        if(rubble)scale.x*=.63+.74*grain(vec2(level,4.));
        uv.x+=clay?.058*header:scale.x*(.63*header+.74*grain(vec2(level,7.)));
        `}
        float pairX=floor(.5*uv.x/scale.x);
        float splitX=clay?1.:1.+(rubble?1.21:.86)*(grain(vec2(pairX,level)+.31)-.5);
        float secondX=step(splitX,uv.x/scale.x-2.*pairX);
        vec2 cell=vec2(2.*pairX+secondX,level);
        vec2 split=vec2(splitX,splitY),next=vec2(secondX,secondY);
        vec2 local=uv-scale*(2.*vec2(pairX,pairY)+next*split);
        vec2 size=scale*mix(split,2.-split,next);
        if(rubble&&size.y>.153){
          // Fill a high bed with a thinner packing stone. The short
          // intermediate joint dies against its two full-height neighbours.
          float wedge=grain(cell+53.);
          if(wedge<.32){
            float part=size.y*(.29+.42*wedge/.32)+.016*(local.x/size.x-.5);
            if(local.y<part)size.y=part;
            else{
              local.y-=part;
              size.y-=part;
              cell.y+=127.;
            }
          }
        }
        vec2 border=min(local,size-local);
        float tint=grain(cell+29.),heat=grain(cell+3.);
        patina=grain(cell+17.);
        // Recessed lime, granular chips at the arris, and a small bright
        // shoulder. Filter against the projected width on each axis.
        float chip=smoothstep(.135,.39,-bed.g-.54*rock.r-.48*cleave.g);
        float joint=clay?.0046:rubble?.0045+.003*patina:.0031;
        float damage=chip*(rubble?.014:.007)*dry.w*(.54+patina+.31*damp);
        vec2 side=sign(local-.5*size);
        if(rubble){
          // Clip spalled corners in both axes and let the nearer
          // shoulder obscure the back of a deeply raked joint.
          float corner=max(0.,(.024+.016*heat)-border.x-border.y);
          border-=.39*corner;
          border+=clamp(rake*side*.006,vec2(-.004),vec2(.006));
        }
        vec2 dist=border-joint-damage;
        vec2 width=max(texel*.54,vec2(.00075));
        vec2 groove=smoothstep(-width,width,border+joint+damage)-smoothstep(-width,width,dist);
        float seam=max(groove.x,groove.y);
        dry.y=mix(dry.y,dryRender.y,seam*fade);
        float bevel=rubble?.013+.009*tint:clay?.0035:.005;
        vec2 shoulder=smoothstep(-width-bevel,width,border+joint+damage)-smoothstep(-width,width+bevel,dist);
        float edge=max(shoulder.x,shoulder.y);
        float rim=(edge-seam)*(1.-chip);
        vec2 bedding=vec2(local.x,local.y+(.5-heat)*local.x*(clay?.047:.16));
        // The head joint stays put. Inside it the exposed face shifts by
        // its own scan height along the eye ray, in metres on this bed.
        // Use the full extent of the quarry face. A split block can
        // expose either end of the same bed, reversing its across-slope.
        float across=rubble&&heat<.5?-1.:1.;
        vec2 grainUV=vec2(across,1.)*bedding+vec2(tint,patina)/layer.xy;
        vec4 cut=cutSample(grainUV,texel,layer);
        float nearCut=1.-smoothstep(.002,.009,max(texel.x,texel.y));
        if(nearCut>0.){
          vec3 ray=normalize(cameraPosition-site);
          float depth=rubble?.009:clay?.0026:.0018;
          grainUV+=vec2(across*dot(U,ray),ray.y)*(nearCut*depth*cut.g/max(.32,dot(N,ray)));
          cut=cutSample(grainUV,texel,layer);
        }
        cut.b*=across;
        pigment=finishSample(grainUV,texel,layer)*(1.-seam)*fade;
        rock=mix(rock,cut,fade*(1.-seam));
        dry.x+=fade*(.16*seam+.06*chip-.07*cut.g);
        pores=.5+.48*rock.g+.18*rock.r;
        vec3 unit=diffuseColor.rgb;
        if(clay){
          unit*=mix(vec3(.72,.83,.94),vec3(1.31,1.08,.9),heat);
          unit*=.74+.43*patina+.10*tint;
          if(patina<.065)unit*=vec3(.64,.71,.82);
          unit*=1.+.83*cut.r+vec3(.044,.13,.25)*cut.g+.055*bed.g;
          float fire=1.-smoothstep(.002,.016+min(.008,texel.y),min(border.x,border.y));
          unit*=1.-vec3(.053,.107,.125)*fire*(.3+heat);
        }else{
          // Cotswold beds run through each block at a slight angle.
          // Sparse darker shell seams and iron-rich bands break at the
          // joints. Rain staining continues down across the courses.
          vec2 layers=cut.rg;
          float seamTone=smoothstep(.13,.43,-layers.g+.41*layers.r);
          vec3 buff=mix(vec3(1.042,1.06,1.14),vec3(1.012,.932,.795),heat);
          buff*=1.+(rubble?.44:.175)*(tint-.5)+.81*layers.r+.095*layers.g;
          buff*=1.-vec3(.064,.125,.205)*seamTone;
          vec3 grey=mix(vec3(.88,.935,1.025),vec3(1.08,1.035,.91),heat);
          grey*=1.+(rubble?.54:.32)*(tint-.5)+.81*layers.r+.12*layers.g;
          unit*=mix(grey,buff,limeStone);
          if(rubble){
            // Some beds are iron-rich, others grey and finely laminated.
            // Preserve the author's quarry colour beneath both.
            float iron=smoothstep(.52,.94,heat+.25*layers.g);
            float shell=smoothstep(.13,.37,-cleave.r-.56*layers.g);
            unit*=mix(vec3(.966,.983,1.026),vec3(1.069,.99,.899),iron);
            unit*=1.+.32*cleave.r+.18*layers.g+.21*rock.g-.17*shell;
            pores+=cleave.g*.43;
          }
        }
        vec3 lime=clay?vec3(.29,.248,.201):diffuseColor.rgb*(rubble?1.05:.67+.15*limeStone);
        float salts=smoothstep(.15,.36,damp)*(1.-smoothstep(.36,.61,damp));
        float chalk=salts*(.17*seam+.065*smoothstep(.07,.31,rock.g-bed.r));
        vec4 sand=cutSample(uvM,texel,layerPlaster);
        rock.ba=mix(rock.ba,sand.ba,seam);
        vec3 albedo=mix(unit,lime*(1.+.36*sand.g+.53*sand.r),seam);
        albedo=mix(albedo,vec3(.74,.69,.58),chalk*surfaceWear);
        albedo*=1.-(.26-.08*limeStone)*edge+.24*rim-.19*chip*edge;
        if(rubble)albedo*=1.-.19*seam-.062*edge+.12*rim*side.y;
        diffuseColor.rgb=mix(diffuseColor.rgb,albedo,fade);
        // Each neighbour can have a different colour and height. Take
        // the slope from the actual joint, not a difference across it.
        vec2 slope=side*(shoulder-groove*.96)*fade*(rubble?.66:.54);
        if(clay)slope*=1.-smoothstep(.31,.82,spanM);
        if(rubble){
          // A split face sits at its own small batter. Tilt the broad
          // face, then turn it out towards the shoulder on either side.
          vec2 crown=local/size-.5;
          vec2 tilt=vec2(patina-.5,heat-.5)*vec2(.165,.21);
          slope+=fade*(1.-seam)*(tilt+crown*.215-vec2(.18,.48)*cleave.ba);
        }
        normal=normalize(normal+mat3(viewMatrix)*(U*slope.x+vec3(0.,slope.y,0.)));
        relief=0.;
      }
      diffuseColor.rgb*=max(vec3(.46),1.+.78*pigment.rgb);
      vec2 cut=dry.z*(rock.ba+.07*bed.ba);
      normal=normalize(normal-mat3(viewMatrix)*(U*cut.x+vec3(0.,cut.y,0.)));
      float crust=clamp(grime*(.81+.32*cloud+.33*(patina-.5)-.17*bed.r-.2*rock.r),0.,.82);
      if(fabric>3.5)crust*=fabric>4.5?.68:.54;
      // On freestone keep the sheltered crust and splash line quite
      // local. The washed areas between them retain their pale body.
      float sheltered=smoothstep(.11,.53,deposit+.13*(streak-.5)-.18*bed.r);
      float foot=base*smoothstep(.14,.67,base+.58*bed.r+.25*rock.g);
      // A plinth can be both sheltered and splashed. Count the thicker
      // deposit once so its coverage stays within the colour range.
      crust*=mix(1.,.31+max(.45*sheltered,.51*foot),limeStone);
      if(aged){
        float runoff=smoothstep(.33,.78,streak+.27*rock.r-.22*bed.g);
        float residue=max(foot*.36,sheltered*.46);
        crust=min(.82,crust*1.26+(.045+residue)*(.44+.83*runoff)
          +.105*detail*runoff*cloud);
      }
      crust*=1.-.28*flow;
      float moss=smoothstep(.47,.75,base*.36+deposit*.21+bed.r*.51+rock.g*.24+.3*damp);
      diffuseColor.rgb*=1.-surfaceWear*(.14*damp+.09*flow);
      float waterPath=max(max(damp,flow),sheltered);
      weather=1.+surfaceWear*waterPath*(.16*bed.r+.14*(pores-.5));
      diffuseColor.rgb*=1.-vec3(.41,.29,.46)*moss*surfaceWear;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.036,.035,.031),min(.94,crust*surfaceWear));
      // Recessed joints lose diffuse skylight under projecting beds.
      diffuseColor.rgb*=1.-.17*sheltered;
      intrinsicUptake=dry.y;
      polish=clamp(1.-dry.x-pigment.a-.16*(pores-.5)-.12*(patina-.5)-.16*crust*surfaceWear+.08*damp,0.,1.);
    }
  #endif
`
