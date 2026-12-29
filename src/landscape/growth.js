import * as T from 'three'
import {profile} from '../engine/profile.js'
import {grid,world,angle} from '../survey/southRoads.js'
import {iffleyDeck,ferryDeck} from '../survey/iffley.js'
import {cereals} from '../data/fields.js'
import {spatialIndex} from '../core/spatial.js'
import {heightAt,terrainRevision,carriagewayHeight} from './terrain.js'
import {current} from './v2/season.js'
import {habitat} from './v2/habitat.js'
import {habitatRevision,soilNoise} from './v2/groundRegion.js'
import {treeSeed} from './v2/random.js'
import {communities} from './v2/communities.js'
import {clearance} from './v2/landUse.js'
import {workedParcels,workedAt,grainCycle,hayCycle,pastureWave} from './v2/husbandry.js'
import {cropAt,laneWindow} from './v2/fieldMap.js'
import {west,north,pitch} from './v2/fieldSurface.js'
import {sward,furrows} from './v2/sward.js'
import {growthAt} from './cover.js'
import {landRevision,landUse} from './ground.js'
import {onRailway} from '../rail/line.js'
import {shoreAt,bankSurface,bankHeight} from '../water/bankSurface.js'
import {lockCoping} from '../water/lockLevels.js'

const smooth=T.MathUtils.smoothstep
const turf={radius:profile.compact?8:12,reach:profile.compact?29:44}
const corn={radius:profile.compact?10:14,reach:profile.compact?39:54}
const green=new T.Color('#6e8944'),hay=new T.Color('#849149')
const rush=new T.Color('#758648'),straw=new T.Color('#998653')
const cycles=[]
function cycle(tone){
  if(!cycles[tone]){
    const state=tone>=130?grainCycle(tone,current.day):hayCycle(tone,current.day)
    cycles[tone]={...state,tint:new T.Color(state.colour)}
  }
  return cycles[tone]
}

// Rotate each surveyed polygon once into its drill frame. Only store
// the transverse and longitudinal stations needed to cut a row at either
// end. Authored plots can arrive later, with the next terrain archive.
function drills(){
  const index=spatialIndex(96)
  let id=0
  function add(points,bearing,tone,owner){
    const state=cycle(tone)
    const c=Math.cos(bearing),s=Math.sin(bearing),rows=[]
    let l=Infinity,t=Infinity,r=-Infinity,d=-Infinity
    for(const [a,b] of points){
      l=Math.min(l,a);t=Math.min(t,b);r=Math.max(r,a);d=Math.max(d,b)
      rows.push(a*c+b*s,b*c-a*s)
    }
    const pad=corn.reach+1
    index.add({id:++id,owner,state,bearing,c,s,rows,head:owner?.head??3.6},
      l-pad,t-pad,r+pad,d+pad)
  }
  for(const [tone,direction,...line] of cereals){
    const points=[]
    for(let i=0;i<line.length;i+=2)points.push([line[i],line[i+1]])
    add(points,direction*Math.PI/255,tone)
  }
  for(const p of workedParcels)if(p.tone>=130)add(p.points,p.bearing,p.tone,p)
  return index
}

function rootLevel(x,z){
  const [a,b]=grid(x,z),h=heightAt(x,z)
  return Math.max(h,bankSurface(a,b,h)?.height??h)
}

// The sloping footway and pale copings close at different angles. Test
// both the deck and the lock chamber, including the corner of each tuft.
function lockStone(a,b){
  if(a<0&&lockCoping(a,b,.12)!==null)return true
  if(a>1400&&a<1642&&b>1965&&b<2870&&ferryDeck(a,b)!==null)return true
  if(a<1571||a>1603||b<2842||b>2884)return false
  const x=a-1594,z=b-2851,along=(2*z-x)/Math.sqrt(5)
  return iffleyDeck(a,b)!==null||along> -5&&along<35&&Math.abs(2*x+z)<4.45*Math.sqrt(5)
}

// Mix the high bits as well as the low ones. Multiplying neighbouring
// integer stations directly left the same diagonal bands in every field.
function seedAt(x,z){
  let seed=treeSeed(x,z)
  seed=Math.imul(seed^(seed>>>16),0x7feb352d)
  return (seed^(seed>>>15))>>>0
}

// At Crawley the dry, rooted lip overhangs a shingle shelf and the
// return is buried in the pasture. Only the exposed surface governs
// the cut. Colonies on the wet step itself belong to wetMargin.
function bareBank(edge,ground,upper){
  if(upper){
    if(ground>=edge.height)return ground<edge.water+.046
    if(edge.turf<.52)return true
  }
  return edge.tread||edge.firm&&!(edge.turf>.32)||edge.height<edge.water+.046
}

// The blade roots fill a square. Clip to exact measured walks and banks,
// then check the atlas along the sides and corners for bare soil or paving.
// A marginal clump keeps its centre: wind can still lean over a path.
function clippedWidth(x,z,step,distance,bearing,field,shore,lip,pavement){
  function blocked(X,Z){
    const [a,b]=grid(X,Z)
    const cut=growthAt(a,b),code=landUse(X,Z,a,b)
    if(code===2||lockStone(a,b))return true
    // An independent flag course can extend past the street mask.
    // Leave room for the basal leaves to spread below its raised edge.
    if(pavement(X+(X-x)*spread,Z+(Z-z)*spread))return true
    // A patch on a bend can straddle a shallow bar, quay or towpath
    // even where the centre root is on a good grass bank.
    if(shore){
      const section=shoreAt(a,b)
      const h=heightAt(X,Z),edge=bankSurface(a,b,h,section)
      if((edge?.distance??section?.distance)<=0||edge&&bareBank(edge,h,section?.depth!==undefined))return true
      // A single inclined root plane cannot bridge a bite taken out
      // of the bank. Reduce just this patch until its corners sit down.
      if(lip&&lip.y+(X-x)*lip.dx+(Z-z)*lip.dz>Math.max(h,edge?.height??h)+.022)return true
    }
    if(field)return !drillHeight(field,cut)||(field.code&&cropAt(a,b)!==field.code)
    return cut===0||cut===undefined&&code===1
  }
  let spread
  function edge(r){
    spread=.06/r
    const u=r*Math.cos(bearing),v=r*Math.sin(bearing)
    return blocked(x+u,z+v)||blocked(x-u,z-v)||blocked(x-v,z+u)||blocked(x+v,z-u)||
      blocked(x+u-v,z+v+u)||blocked(x-u+v,z-v-u)||blocked(x-u-v,z-v+u)||blocked(x+u+v,z+v-u)
  }
  const width=Math.min(step,distance/.75)
  if(width<.12)return 0
  if(!edge(width*.51))return width
  if(!edge(width*.34))return width*.65
  if(!edge(width*.19))return width*.36
  return width>.66&&!edge(width*.098)?width*.18:0
}

// The mask stores centimetres. A pass of the same height over the base
// can lose another centimetre at the antialiased edges of a swath.
function drillHeight(field,cut){
  if(field.owner&&field.state.stage==='plough')return cut===0
  return field.owner?Math.abs(cut-field.state.height)<.0151:cut===undefined
}

// Surveyed headlands and banks can lie inside the vector field. Only
// exclude meadow herbs where the painted cut belongs to the drilling
// or to the freshly mown swath itself.
function cultivated(a,b,cut){
  if(cut===undefined){
    const tone=cropAt(a,b)&255
    return tone>=130||tone>=64&&cycle(tone).stage==='cut'
  }
  if(!cut)return false
  const owner=workedAt(a,b)
  if(!owner)return false
  const state=cycle(owner.tone)
  return (owner.tone>=130||state.stage==='cut')&&Math.abs(cut-state.height)<.0151
}

// Carry the pitch of the grouped passes into the standing crop. Leave
// a little more loose hay on the rake line until the aftermath grows up.
function boutAt(owner,a,b,bearing){
  if(owner){
    if(!owner.pitch)return 0
    a-=owner.points[0][0]
    b-=owner.points[0][1]
  }
  const across=a*Math.cos(bearing-angle)+b*Math.sin(bearing-angle)
  return Math.cos(across*2*Math.PI/(owner?.pitch??4))
}

// Sample a single patch, independently of the camera. A named worked
// parcel only owns its painted crop height; headlands, grass banks and
// later cuts in the atlas must keep their own shorter vegetation.
function patch(x,z,step,field,clear,pavement){
  const [a,b]=grid(x,z)
  const code=landUse(x,z,a,b),cut=growthAt(a,b)
  const plough=field?.state.stage==='plough'
  if(cut===0&&!plough||code===2||lockStone(a,b))return
  const owner=workedAt(a,b)
  let state,bearing
  if(field){
    if(owner!==field.owner||!drillHeight(field,cut))return
    state=field.state
    bearing=field.bearing+angle
  }else if(cut===undefined){
    const crop=cropAt(a,b),tone=crop&255
    if(code===1||tone>=130)return
    if(tone){
      state=cycle(tone)
      if(!state.height)return
      bearing=(crop>>8)*Math.PI/255+angle
    }
  }else if(owner){
    const crop=cycle(owner.tone)
    if(Math.abs(cut-crop.height)<.0151){
      if(owner.tone>=130)return
      state=crop
      bearing=owner.bearing+angle
    }
  }
  if(onRailway(a,b)||!clear(a,b,x,z))return
  const shore=shoreAt(a,b)
  // The horse road swings inland of the bank at bridge landings.
  const ground=heightAt(x,z),edge=bankSurface(a,b,ground,shore)
  const bank=edge?.distance??shore?.distance??6
  if(bank<=0)return
  const upper=edge&&shore?.depth!==undefined
  if(edge&&(field||bareBank(edge,ground,upper)))return
  const y=upper?Math.max(ground,edge.height):edge?bankHeight(x,z,ground,a,b,heightAt,carriagewayHeight):ground
  const site=habitat(a,b,ground,heightAt)
  if(!site||site.water&&!upper||site.use==='bed'||site.trunk<=0)return
  if(plough&&(site.use==='garden'||site.use==='lawn'||site.use==='walk'||
    site.hedge||site.margin||site.walk<.4||bank<1.6))return
  const {shadow:shade,litter,wear,fertility}=site
  const wet=edge?.moisture??Math.max(site.moisture,1-smooth(bank,0,3))
  const light=Math.max(0,1-.79*shade-.46*litter)
  const wave=pastureWave(a,b)
  const seed=seedAt(a,b),roll=seed/4294967296
  const vigour=(.72+.25*wet+.27*fertility)*(.96+.08*wave)*light*(1-.52*wear)
  const grazed=state?.stage==='pasture',reaped=state?.stage==='cut'
  const arable=state?.stage==='grain'||state?.stage==='stubble'
  const lawn=edge?.firm||site.use==='lawn'||site.use==='garden'||(!state&&cut<.1&&!site.hedge&&site.wall>1)
  const shelter=1-smooth(Math.min(site.bottom,site.wall),.22,1.62)
  const hold=field?0:soilNoise(.31*a-.14*b,.18*b+.12*a)+.58*soilNoise(.81*a,.9*b)
  const margin=shelter*(site.brush||!site.managed?1:.52)*(1-wear)
  // The outer edge of a wood receives light through the side of the
  // crown. Keep low grass between the leaf mat and the open field.
  const glade=!state&&!lawn&&!edge&&(site.use==='wood'||site.use==='rough')?
    smooth(site.shade,.05,.34)*(1-smooth(site.overhead,.36,.83))*(1-wear):0
  const density=(.85+.18*wet+.09*current.growth+.06*wave)*light*(1-.68*wear)
    *(grazed?.94+.055*wave:reaped?.86:1)+.28*glade
  if(!plough&&roll>density+(field?.09:lawn?.13:.17*hold+.21*margin)-(edge?.39*edge.gravel:0))return

  let height=state?.height??cut??.18,lean=0
  let color=state?.tint??(height>.15?hay:green),kind='turf'
  if(plough){
    kind='plough'
    height=(.069+.024*roll+.015*wet)*(1+.12*boutAt(owner,a,b,bearing))
  }else if(arable){
    kind=state.stage==='stubble'?'stubble':(seed&255)<255*state.heads?'grain':'shoot'
    height*=(.58+.42*vigour)*(1+.046*boutAt(owner,a,b,bearing))
    if(kind==='grain'){
      // Bent lengths keep their lay as the gust moves on. Use stands
      // several bouts wide, with shorter kinks along the drilled row.
      const patch=soilNoise(.117*a+.052*b,.16*b-.037*a)
      const laid=smooth(patch+.143*wave,.14,.84)
      lean=(.045+.49*laid)*smooth(Math.min(site.walk,site.bottom,site.ditch,site.wall,bank),.25,1.5)
      height*=1-.18*laid
    }
    // Reverse the stand without disturbing the four drill stations.
    if(seed&256)bearing+=Math.PI
  }else{
    const damp=!lawn&&!edge&&(site.margin||site.use==='marsh')&&wet>.58
    const summer=current.growth
    if(!state)height*=.13+.87*summer
    if(edge?.firm)height=Math.min(height,.095*edge.turf)
    // Remnant tussocks stand above the short bites of a grazed field.
    if(grazed){
      const stand=smooth(hold+.29*wave+.37*margin,.19,.82)
      height*=.83+.134*wave+.79*stand
      height+=.117*stand*summer*(1-wear)
      if(stand>.56&&summer>.68)kind='seed'
    }
    if(lawn)height*=.91+.09*hold
    else if(!reaped){
      const tuft=smooth(hold,-.48,.61)
      height*=.71+.49*tuft
      height+=(margin+.54*glade)*(.117+.32*tuft)*summer
      if(edge)height*=.46+.57*(1-edge.gravel)
    }
    if(reaped){
      const row=boutAt(owner,a,b,bearing),dry=1-smooth(height,.08,.18)
      if(roll<(.61+.39*row)*dry)kind='swath'
      height*=1+.23*dry*row
    }else if(damp){
      kind=summer<.48?'bent':'rush'
      color=summer<.48?straw:rush
      height=Math.max(height,(.21+.39*summer)*(.73+.27*hold))
    }else if(!lawn){
      const rough=site.brush||site.hedge||site.use==='rough'||state?.stage==='hay'||cut>.24
      if(summer<.46&&rough&&roll<.48){
        kind='bent'
        color=straw
        height=Math.max(.19,height)
      }else if((seed&255)/255<(state?.heads??(rough?.56:.16)*current.bloom)+
        .46*current.bloom*smooth(hold+.37*margin,.22,.88))kind='seed'
    }
    if(kind!=='swath')bearing=((seed>>>8)&65535)*Math.PI/32768
    if(kind==='seed'&&!edge)lean=.16*smooth(hold,-.48,.61)
    height*=vigour
  }
  if(height<.014)return
  // Shear all the roots together to the local terrain tangent.
  const dx=edge?(rootLevel(x+.19,z)-rootLevel(x-.19,z))/.38:heightAt(x+.5,z)-heightAt(x-.5,z)
  const dz=edge?(rootLevel(x,z+.19)-rootLevel(x,z-.19))/.38:heightAt(x,z+.5)-heightAt(x,z-.5)
  const span=edge&&!upper?Math.min(.55,step):step
  const width=clippedWidth(x,z,span,Math.min(bank,site.trunk,clearance(a,b)),bearing,field,edge,upper&&{y,dx,dz},pavement)
  if(!width||plough&&width<.86*step)return
  // At a trampled edge the roots are clipped in both horizontal axes.
  // Shorten the leaves too, so a narrow bite of turf cannot stand out
  // as a vertical bundle against an otherwise bare walk.
  if(!field&&kind!=='rush')height*=.49+.51*smooth(width/step,.18,.92)
  const tint=color.clone().lerp(green,field?0:reaped?.07*wet:.18+.22*wet)
  if(!field&&!lawn&&!reaped)tint.lerp(straw,(1-current.growth)*.66+.24*smooth(.39-wet-hold,.19,.95))
  tint.multiplyScalar((1.02+.05*wave+.07*roll+.056*hold)*(1-.3*shade))
  const c=Math.cos(bearing)*width,s=Math.sin(bearing)*width
  return {x,y,z,c,s,rise:dx*c+dz*s,fall:dz*c-dx*s,height,lean,tint,kind}
}

// Install all materials before daylight traverses the scene. Inactive
// species cost no draws. The renderer sees only the moving ring around
// the eye, even when a harvested parcel runs for several hundred metres.
export function growth(scene,clear,pavement){
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const soil=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
  material.defines={GROWTH:1}
  const batches=[],pose=new T.Matrix4(),white=new T.Color()
  const last=new T.Vector3(Infinity,0,0)
  const herbs=communities(scene,(a,b,x,z,wet=false)=>
    !lockStone(a,b)&&!onRailway(a,b)&&(wet||(shoreAt(a,b)?.distance??6)>0)&&
    landUse(x,z,a,b)!==2&&clear(a,b,x,z),cultivated)

  function ring(step){
    const meshes={}
    for(const kind of ['turf','seed','swath','bent','rush','grain','shoot','stubble','plough']){
      const tilth=kind==='plough'
      const stand=tilth||kind==='grain'||kind==='shoot'||kind==='stubble'?corn:turf
      const r=step===1?stand.radius:stand.reach/2
      const shape=tilth?furrows(step===1):sward(kind,step===1)
      const mesh=new T.InstancedMesh(shape,tilth?soil:material,Math.ceil(3.4*(r+1)**2))
      mesh.name='Field · '+kind+(step===1?'':' · outer')
      mesh.userData.level=mesh.receiveShadow=true
      mesh.frustumCulled=mesh.visible=false
      mesh.count=0
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.setColorAt(0,white)
      mesh.instanceColor.setUsage(T.DynamicDrawUsage)
      scene.add(mesh)
      batches.push(mesh)
      meshes[kind]=mesh
    }

    // Keep only this visit's footprint. A step along the line samples
    // the entering arc; rejected roots are cached as well as live ones.
    let previous=new Map(),active=new Map(),stamp
    function plant(eye,i,j,dist,field,margin=Infinity){
      const key=(field?.id??0)*4294967296+(j+32768)*65536+i+32768
      let item=previous.get(key)
      if(item===undefined){
        // Sward drifts between drill stations. Move roots before testing
        // the verge and the tangent, so no displaced square straddles a path.
        const seed=seedAt(i,j)
        const [x,z]=field?world(i*field.c-j*field.s,i*field.s+j*field.c):
          [i+.218*((seed&255)/127.5-1),j+.218*(((seed>>>8)&255)/127.5-1)]
        item=patch(x,z,step,field,clear,pavement)??null
      }
      active.set(key,item)
      if(!item)return
      const {x,y,z,c,s,rise,fall,height,lean,tint,kind}=item
      const mesh=meshes[kind]
      if(mesh.count>=mesh.instanceMatrix.count)return
      const stand=field?corn:turf,near=stand.radius**2,far=stand.reach**2
      const d=dist+(eye.y-y)**2
      const fade=step===1?1-smooth(d,(field?.36:.51)*near,near):
        smooth(d,.21*near,.6*near)*(1-smooth(d,(field?.23:.36)*far,far))
      if(!fade||!field&&height*fade<.008)return
      // Lower the rigid slice into the ground as it meets the turning
      // strip. Scaling a blade to nothing would leave a floating plate.
      const sink=kind==='plough'?height*(1.37*(1-fade)+.72*(1-smooth(margin,0,1.7))):
        field?0:Math.min(.007*step,.12*height*fade)
      const bend=lean*height*fade
      pose.set(c,.91*bend,-s,x,rise,height*fade,fall,y-sink,s,.41*bend,c,z,0,0,0,1)
      mesh.setMatrixAt(mesh.count,pose)
      mesh.setColorAt(mesh.count++,tint)
    }

    // Intersect each bout with the edges, including any re-entrant
    // corners. End both runs short of the turning strip at the break.
    function drill(eye,a,b,field){
      const {c,s,head,rows}=field
      const r=step===1?corn.radius:corn.reach
      const u=a*c+b*s,v=b*c-a*s,cuts=[]
      for(let i=Math.ceil((u-r)/step)*step;i<=u+r;i+=step){
        cuts.length=0
        for(let j=0,k=rows.length-2;j<rows.length;k=j,j+=2){
          const x=rows[k],X=rows[j]
          if((x<i)!==(X<i))cuts.push(rows[k+1]+(rows[j+1]-rows[k+1])*(i-x)/(X-x))
        }
        cuts.sort((a,b)=>a-b)
        for(let k=1;k<cuts.length;k+=2){
          const first=Math.ceil(Math.max(v-r,cuts[k-1]+head)/step)*step
          const end=Math.min(v+r,cuts[k]-head)
          for(let j=first;j<=end;j+=step){
            const d=(i-u)**2+(j-v)**2
            if(d<r*r)plant(eye,i,j,d,field,Math.min(j-cuts[k-1],cuts[k]-j)-head)
          }
        }
      }
    }

    // The western sheet and old stubbles have axes but no vector row
    // cuts. Intersect the same survey lattice with the half-open atlas
    // cells. Adjacent samples of a field share a phase even on a diagonal.
    function sheet(eye,a,b){
      const r=step===1?corn.radius:corn.reach
      for(let x=west+pitch*Math.floor((a-r-west)/pitch);x<=a+r;x+=pitch){
        for(let z=north+pitch*Math.floor((b-r-north)/pitch);z<=b+r;z+=pitch){
          const X=x+pitch*.5,Z=z+pitch*.5,code=cropAt(X,Z),tone=code&255
          // A surveyed parcel also coloured this atlas cell for the
          // distant ground. Never let the cell's square corners sow or
          // turn earth beyond the true edge of its vector parcel.
          if(tone<130||workedAt(X,Z))continue
          if(tone<=200&&X>=-7750&&X<8250&&Z>=-7500&&Z<8500)continue
          const state=cycle(tone)
          const bearing=(code>>8)*Math.PI/255,c=Math.cos(bearing),s=Math.sin(bearing)
          const field={id:65536+code,code,bearing,c,s,state}
          const u=X*c+Z*s,v=Z*c-X*s,w=(Math.abs(c)+Math.abs(s))*pitch*.5
          for(let i=Math.ceil((u-w)/step)*step;i<=u+w;i+=step){
            for(let j=Math.ceil((v-w)/step)*step;j<=v+w;j+=step){
              const A=i*c-j*s,B=i*s+j*c
              if(A<x||B<z||A>=x+pitch||B>=z+pitch)continue
              const d=(A-a)**2+(B-b)**2
              if(d<r*r)plant(eye,i,j,d,field)
            }
          }
        }
      }
    }

    return (eye,fields,a,b,epoch)=>{
      if(stamp!==epoch)previous.clear()
      stamp=epoch
      active.clear()
      for(const field of fields)drill(eye,a,b,field)
      sheet(eye,a,b)
      const r=step===1?turf.radius:turf.reach
      for(let z=Math.ceil((eye.z-r)/step)*step;z<=eye.z+r;z+=step){
        for(let x=Math.ceil((eye.x-r)/step)*step;x<=eye.x+r;x+=step){
          const d=(x-eye.x)**2+(z-eye.z)**2
          if(d<r*r)plant(eye,x,z,d)
        }
      }
      const old=previous
      previous=active
      active=old
    }
  }

  const dense=ring(1),outer=ring(2)
  let revision,enclosures,count,first,epoch=0
  return (camera,clock=0)=>{
    const eye=camera.position
    laneWindow(eye)
    herbs(eye,clock)
    const changed=count!==workedParcels.length||first!==workedParcels[0]
    const reset=changed||revision!==landRevision+terrainRevision+habitatRevision
    if(!reset&&eye.distanceToSquared(last)<.36)return
    if(reset)epoch++
    revision=landRevision+terrainRevision+habitatRevision
    last.copy(eye)
    for(const mesh of batches){
      mesh.count=0
      mesh.visible=false
    }
    if(changed){
      enclosures=drills()
      count=workedParcels.length
      first=workedParcels[0]
    }
    const above=eye.y-heightAt(eye.x,eye.z)
    if(above>corn.reach+8)return
    const [a,b]=grid(eye.x,eye.z)
    const fields=enclosures.at(a,b)??[]
    dense(eye,fields,a,b,epoch)
    outer(eye,fields,a,b,epoch)
    for(const mesh of batches)if(mesh.count){
      mesh.visible=true
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
    }
  }
}
