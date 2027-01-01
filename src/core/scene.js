import {placements,registerBatch} from '../world/placements.js'
import {recorder,costs} from './inspection.js'
import {doorcaseShape} from '../architecture/doorcase.js'
import {doorLeaf,openLeaf} from '../architecture/doorLeaf.js'
import {leafMaterial} from '../activity/doors.js'
import {fabric as wallFabric,surfaceIds,cutPaint} from '../architecture/materials.js'
import {stockGeometry} from '../architecture/geometry/stock.js'
import {windowJoinery} from './reveals.js'
import {sillHorn} from './sash.js'
import {maxGlazingDepth} from './facade.js'
import {timberGlass,sillShape,windowShape} from './windowShapes.js'
import {AffineInstances,unitBox} from './instanceGeometry.js'
import {lettering,signWidth} from './signs.js'
import {clearance} from '../world/obstacles.js'
import {spatialIndex} from './spatial.js'
import {profile} from '../engine/profile.js'
import {level,detailRanges as ranges} from './placement.js'
import {ground} from '../landscape/terrain.js'
import * as T from 'three'
// Store large forms first. Each distance band draws a shorter prefix of the
// same GPU buffers, leaving nearby masonry, fittings and shop stock intact.
const sharedShapes=new Map(),palette=new Map()
// A CSS string or hex number is just a tint. Keep these common inputs
// out of the property lookups for glass, joinery and surface treatments.
function paintOptions(color){
  return typeof color==='object'?color:null
}
function colour(tint){
  // Read a supplied linear colour directly. The page copies its three
  // components before the author can reuse or recolour it.
  if(typeof tint==='object'&&tint?.isColor)return tint
  let c=palette.get(tint)
  if(!c){
    c=new T.Color(tint)
    if(typeof tint!=='object')palette.set(tint,c)
  }
  return c
}
const unitBall=()=>new T.SphereGeometry(1,9,6)
// An illuminated globe reads in silhouette under the sign. Share a
// smooth shade across the street, including in the close workshop.
const globe=()=>new T.SphereGeometry(1,36,18)

// Roof ends and subdivided terrain strips are sparse and persist to the
// horizon. Share a draw across several streets, keeping dense window and
// shop fittings in small, independently culled batches.
const streetCells=import.meta.worldCompiler||profile.compact
function batchSize(key,band,rigid){
  if(key==='ball'||key==='globe')return streetCells?64:18
  if(key==='box1,1'){
    // Large rigid boxes survive to the horizon. Give the dense permanent
    // shell its own street-sized cells without splitting sparse fabrics.
    if(ranges[band]>800)return streetCells&&rigid?80:178
    return streetCells?40:64
  }
  if(key.startsWith('frame/'))return 40
  if(key==='gable')return 256
  return key.startsWith('box')?320:streetCells?80:144
}
function detail(m){
  const x=m[0]**2+m[1]**2+m[2]**2,y=m[4]**2+m[5]**2+m[6]**2,z=m[8]**2+m[9]**2+m[10]**2
  // Area of the largest face. A long thin rail should outlast a button.
  const a=Math.max(x*y,x*z,y*z)
  // Split distant shells by projected face area. Preserve tall spires
  // and narrow towers even when a whole street is barely a pixel high.
  if(a>=16){
    if(!profile.compact||a>=1024||Math.max(x,y,z)>=24**2)return 0
    return a>=256?1:a>=64?2:3
  }
  return a>=1?4:a>=.0625?5:a>=.004?6:a>=.00025?7:a>=.000016?8:9
}
// A compiler flattens the same resolved workshop columns into archive
// records. Interactive workshops bind them to live Three instances.
let PlacementList
export function compilePlacements(List){PlacementList=List}

export function workshop(scene,fixed=false,{compact=profile.compact,architecture=!fixed,blocks=[],footprints=[],shapes=sharedShapes}={}){
  // Storage precision never decides which members the workshop draws.
  // The city archive stores static architecture as four xyz columns.
  // Leave source workshops and moving stock on their requested layout.
  const affine=profile.compact&&compact
  const Instances=affine?AffineInstances:T.InstancedMesh
  function section(tint,role,measured=false){
    return {fabric:cutPaint(tint,role,measured,fixed),tint:tint?.tint??tint}
  }
  let rigid
  function buildings(){
    if(!rigid){
      rigid=workshop(scene,true,{compact,architecture,blocks,footprints,shapes})
    }
    return rigid
  }
  const globes=new Map()
  // Keep insertion order independent of the spatial lookup. A run of
  // masonry usually emits thousands of boxes with the same two paints.
  const batches=[],stocks=new Map(),boxes=new Map()
  const matrix=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),scale=new T.Vector3(),rotation=new T.Euler()
  // Four affine columns (xyz) and one RGB tint. Only slot indices are
  // sorted into the detail bands, keeping each transform in one place.
  const pages=[],capacity=4096,stride=15
  let used=0
  function batch(key,geometry,transform,color){
    let paint=paintOptions(color)
    const minimum=paint?.memberBand
    if(minimum){
      color=color.finish
      paint=paintOptions(color)
    }
    if(paint?.stockShape){
      color=paint.paint
      paint=paintOptions(color)
    }
    const m=transform.elements,x=m[12],z=m[14]
    recorder?.check(key,m,x,z)
    const source=paint?.gas?'gas':paint?.display?'display':paint?.pendant?'pendant':''
    // Even the farthest lit pane must survive a view along the 62 m hall.
    const normal=source==='pendant'||key.startsWith('frame/')||key.startsWith('doorcase/')?6:
      key.startsWith('spandrel/')||key.startsWith('leaf/')?5:detail(m)
    const bandIndex=minimum?Math.min(normal,minimum):normal
    const role=paint?.role
    const box=key.startsWith('box')
    const packedRoof=import.meta.worldCompiler&&box&&(role==='slate'||role==='lead'||role==='tile')
    const piece=role&&(key.startsWith('stock/')||key==='ball'||key[0]==='c')
    if(paint?.finishId)paint=section(paint)
    const fabric=role&&!packedRoof&&(box||piece||key.startsWith('spandrel/')||key==='gable')
      ?wallFabric(role,!box,piece,fixed):paint?.fabric
    const shimmer=paint?.shimmer,burner=paint?.burner
    const fine=import.meta.worldCompiler&&architecture&&ranges[bandIndex]<=90&&!source&&!shimmer
    const size=fine?32:batchSize(key,bandIndex,fixed&&!fabric)
    // Fine workshop fittings can leave memory independently of the
    // silhouette, fixed lights, bird perches and aircraft collision hull.
    const fittings=architecture&&ranges[bandIndex]<800&&!fabric&&!source&&!shimmer
    let stock=key==='box1,1'?boxes:stocks.get(key)
    if(!stock)stocks.set(key,stock=new Map())
    const style=fittings?'detail':fabric?fabric.id:shimmer?'shimmer':burner===undefined?source:source+burner
    let cells=stock.get(style)
    if(!cells)stock.set(style,cells=new Map())
    // The finest cells are 18 m. A signed 16-bit cell coordinate spans
    // over 580 km either side of Carfax. Include the pitch so the narrow
    // 32 m fine band and long-range boxes can share the same paint.
    const i=Math.floor(x/size),j=Math.floor(z/size),cell=(size*65536+j)*65536+i
    let group=cells.get(cell)
    if(!group){
      if(!shapes.has(key))shapes.set(key,geometry())
      group={geometry:shapes.get(key),fabric,source,shimmer,burner,fittings,bands:[],count:0}
      if(costs)group.trace={key,cell:size+':'+i+':'+j,owners:[]}
      cells.set(cell,group)
      batches.push(group)
    }
    const tint=fabric||role?paint?.tint??color:source?color[source]:paint?.ornament??color
    const c=colour(tint)
    const slot=used%capacity
    if(slot===0)pages.push(new Float32Array(capacity*stride))
    const page=pages[pages.length-1],start=slot*stride
    for(let i=0,j=start;i<16;i+=4,j+=3){
      page[j]=m[i];page[j+1]=m[i+1];page[j+2]=m[i+2]
    }
    page[start+12]=c.r;page[start+13]=c.g;page[start+14]=c.b
    if(import.meta.worldCompiler&&c.districtPaint){
      c.districtPaint.placed++
      const bindings=page.paintSlots??=new Map()
      bindings.set(slot,c.districtPaint)
    }
    if(import.meta.worldCompiler&&role&&surfaceIds[role]&&key.startsWith('box')){
      const ids=page.surfaceIds??=new Uint8Array(capacity)
      ids[slot]=surfaceIds[role]
    }
    const band=group.bands[bandIndex]??=[]
    if(costs)(group.trace.owners[bandIndex]??=[]).push(costs.active)
    band.push(used++)
    group.count++
  }
  // Adjacent fittings usually share their host's bearing. Keep +0
  // and -0 distinct so the affine columns retain the same sign bits.
  let yaw=0,cos=1,sin=0
  function place(key,geometry,x,y,z,w,h,d,color,ry=0,rz=0,rx=0){
    if(!rx&&!rz){
      if(!Object.is(ry,yaw)){
        yaw=ry;cos=Math.cos(ry);sin=Math.sin(ry)
      }
      matrix.set(w*cos,0,d*sin,x, 0,h,0,y, -w*sin,0,d*cos,z, 0,0,0,1)
    }else{
      q.setFromEuler(rotation.set(rx,ry,rz,'YXZ'))
      matrix.compose(v.set(x,y,z),q,scale.set(w,h,d))
    }
    batch(key,geometry,matrix,color)
  }
  function fitWindow({x,y,z,a,s,c,w,h,color,stone},recessed){
    const {kind,glass,trim,sill,lights,rows,bars,depth,rise}=color
    if(color.record)color.record.recessed=recessed
    // The arch silhouette is independent of its tracery. Variants with a
    // common head reuse the same glass and wall geometry in each tile.
    const head=[kind,rise,color.width,color.height].join('/')
    const divisions='/'+lights+'/'+rows
    // Share a single cut list across surveyed sizes. Arched heads retain
    // their measured curves, and leaded panes have independent divisions.
    const measured=(kind==='sash'||kind==='casement'||kind==='fixed'||kind==='square')&&
      w>=.32&&h>=.36
    const style=measured?'measured/'+kind+'/'+lights+'/'+(kind==='square'?bars:rows)
      :head+divisions+'/'+bars+(color.pattern?'/'+JSON.stringify(color.pattern):'')
    // A flush lime architrave, a brick reveal and the split arris of a
    // stone wall leave different amounts of the lining visible. Inferred
    // seats for ordinary cut lights only. Bays share a continuous sill,
    // and an open workshop has its own joinery on the inside.
    const role=color.wall?.role
    const domestic=(role==='brick'||role==='rubble')&&recessed&&depth<0&&!color.blind&&sill!==false&&
      (kind==='casement'||kind==='sash')&&w>=.48&&h>=.64
    const rubble=domestic&&role==='rubble'
    const rebate=!domestic?0:kind==='sash'?.012:rubble?.046:.029
    const offset=recessed?-rebate:.14+Math.max(0,depth??0)
    // Fit common sheets to the rebates. The separately measured stiles
    // and rails keep their full sections and hide the pane boundaries.
    const timber=timberGlass(kind,measured?w:color.width,rows)
    // A stone arch already has an opaque spandrel and a full-depth
    // reveal. Let those mask a common rectangular sheet behind it.
    const flat=kind==='square'||recessed&&rise&&kind!=='fan'
    const pane=(flat?'square':timber??head)+divisions
    const gw=timber?w-.16:w,gh=timber?h-.144:h
    if(!color.blind){
      const sheet=flat?{kind:'square',lights,rows}:timber?{kind:timber,width:w,height:h,lights,rows}:color
      const index=used
      place('glass/'+pane,()=>windowShape(sheet,'glass'),x+s*offset,y,z+c*offset,gw,gh,.16,glass,a)
      if(color.chamber&&used>index){
        const page=pages[Math.floor(index/capacity)]
        const chambers=page.chambers??=new Map()
        chambers.set(index%capacity,color.chamber)
      }
    }
    // Timber glazing bars and stone tracery get different sections.
    // An explicit material, e.g. iron in a factory light, wins over both.
    const joiner=kind==='sash'||kind==='fan'||kind==='casement'||kind==='fixed'
    const frame=section(trim,joiner?'paint':'ashlar',measured)
    place('frame/'+style,()=>windowShape(measured?{kind,lights,rows,bars,measured:true}:color,'frame'),x+s*offset,y,z+c*offset,w,h,.16,frame,a)
    if(recessed&&(rise||kind==='segmental')){
      // The shoulders occupy only the head. Sharing the unit arc keeps
      // different heights and spring levels in a single masonry batch.
      const round=kind==='fan'||kind==='segmental'
      const shallow=round||rise*(color.height??2.9)<=Math.max(.74,color.width??lights*.79)*.71
      const key=shallow?(round?kind:'pointed'):head
      const arc=shallow&&rise?{kind,lights:1,rows:1,rise:.5,width:1,height:1}:color
      const span=shallow&&rise?2*rise*h:h
      place('spandrel/'+(rise?key:head),()=>windowShape(arc,'spandrel'),x,y+(h-span)/2,z,w,span,.16,color.wall??stone??sill,a)
    }
    // On a projecting bay a continuous mitred sill serves the whole row.
    if(sill!==false){
      // The tail beds under the frame. Size the exposed section by
      // construction, leaving the drip clear of any render coat.
      const narrow=kind==='casement'||kind==='fixed'
      const bed=!joiner?.074:rubble?.069:narrow?.045:.056
      const back=domestic?.157:.1385
      const nose=(!joiner?.063:rubble?.058:narrow?.036:.046)+(color.coat??0)
      const lip=(recessed?0:offset)+(nose-back)/2
      place('sill',sillShape,x+s*lip,y-h/2+.003-bed/2,z+c*lip,
        w+2*sillHorn(kind,w),bed,back+nose,section(sill,'ashlar'),a)
    }
  }
  function fixedDoor({x,y,z,w,h,color,a}){
    const {door,kind,paired}=color
    // Show the same clear path in the workshop as in the city.
    if(!paired&&color.walkThrough){
      const p=openLeaf(x,z,Math.sin(a),Math.cos(a),w,color.walkThrough==='right')
      x=p.x
      z=p.z
      a=Math.atan2(p.s,p.c)
    }
    const width=paired?w/2:w,c=Math.cos(a),s=Math.sin(a)
    for(let i=0;i<(paired?2:1);i++){
      const open=paired&&color.walkThrough==='both',leaf=width-.012
      // A pair pinned open against the two inner reveals. The right
      // leaf is drawn from its meeting stile back to its hinge.
      const u=-w/2+i*width+.006+(open&&i?leaf:0),v=open&&i?-leaf:0
      const hand=color.walkThrough==='right'?1:i
      place('leaf/'+kind+'/'+hand,()=>doorLeaf(kind,hand===1),
        x+c*u+s*v,y-h/2+.005,z-s*u+c*v,leaf,h-.009,1,door,a+(open?(i?-.5:.5)*Math.PI:0))
    }
  }
  const joinery=architecture?windowJoinery(solid,scene,fitWindow,fixedDoor):null
  function box(x,y,z,w,h,d,color,ry=0,rz=0,rx=0){
    // Explicitly cut windows already have a reveal. Custom glass can
    // opt into the same cut even when tinted outside the daylight palette.
    const paint=paintOptions(color)
    const stock=(paint?.memberBand?paint.finish:paint)?.stockShape
    if(stock)return place('stock/'+stock.name,()=>stockGeometry(stock),x,y,z,w,h,d,color,ry,rz,rx)
    if(paint?.memberBand)return solid(x,y,z,w,h,d,color,ry,rz,rx)
    if(paint?.window){
      const spec=color.window,a=ry+(spec.side<0?Math.PI:0)
      if(joinery)return joinery.window(x,y,z,w,h,spec,a)
      return fitWindow({x,y,z,w,h,color:spec,a,c:Math.cos(a),s:Math.sin(a)},spec.depth<0)
    }
    if(paint?.doorcase){
      const {doorcase,trim}=color
      return place('doorcase/'+doorcase,()=>doorcaseShape(doorcase),x,y,z,w,h,d,section(trim,'paint'),ry)
    }
    if(paint?.door){
      if(joinery)return joinery.door(x,y,z,w,h,d,color,ry)
      return fixedDoor({x,y,z,w,h,color,a:ry})
    }
    if(paint?.inset)return solid(x,y,z,w,h,d,color.inset,ry,rz,rx)
    const tint=paint?.glass??color
    if(joinery&&!rx&&!rz&&!paint?.gas&&!paint?.ornament){
      let glazed=paint?.role==='glass'||paint?.glass||paint?.display
      if(!glazed&&h>=.48&&Math.max(w,d)>=.29&&Math.min(w,d)<=maxGlazingDepth&&!paint?.role&&!paint?.fabric){
        const c=colour(color)
        glazed=c.r<.09&&c.g>=c.r&&c.b>1.09*c.r
      }
      if(joinery.collect(x,y,z,w,h,d,tint,ry,glazed))return
    }
    solid(x,y,z,w,h,d,tint,ry,rz,rx)
  }
  // Only terrain-following surfaces need intermediate vertices.
  function solid(x,y,z,w,h,d,color,ry,rz,rx){
    const nx=fixed?1:Math.max(1,Math.ceil(w/6)),nz=fixed?1:Math.max(1,Math.ceil(d/6))
    if(nx===1&&nz===1)place('box1,1',unitBox,x,y,z,w,h,d,color,ry,rz,rx)
    else place('box'+nx+','+nz,()=>new T.BoxGeometry(1,1,1,nx,1,nz),x,y,z,w,h,d,color,ry,rz,rx)
  }
  // Unit triangular prism. Ridge along X, springing from y=0.
  function gableGeometry(){
    const profile=new T.Shape()
    profile.moveTo(-.5,0)
    profile.lineTo(0,1)
    profile.lineTo(.5,0)
    profile.closePath()
    return new T.ExtrudeGeometry(profile,{depth:1,bevelEnabled:false}).translate(0,0,-.5).rotateY(Math.PI/2)
  }
  const free=clearance(blocks)
  // Match authored smoke outlets by lip position after detail sorting.
  // Keeping instance indices on the pot batch costs no additional draw.
  let flues
  function outlet(x,y,z){
    return flues.at(x,z)?.some(p=>Math.abs(p.x-x)+Math.abs(p.y-y)+Math.abs(p.z-z)<.01)
  }
  const pending=[]
  function footprintPolygon(points){
    recorder?.mark(points)
    footprints.push(points)
  }
  // Keep the hot row loop outside the yielding scheduler.
  function finishPlacements(mesh,rows,bands,instance){
    const {geometry,count}=mesh
    const levels=[],poses=rows.positions,colors=rows.colours
    const column=rows.stride/4
    if(!geometry.boundingSphere)geometry.computeBoundingSphere()
    const bounds=new T.Sphere(),unit=geometry.boundingSphere
    const centred=unit.center.lengthSq()===0,box=geometry.type==='BoxGeometry'
    const pots=flues&&geometry.type==='CylinderGeometry'
    let offset=0,low=Infinity,high=-Infinity
    for(let i=0;i<bands.length;i++){
      const band=bands[i]
      if(!band)continue
      for(const index of band){
        const page=pages[Math.floor(index/capacity)],start=(index%capacity)*stride
        if(page.chambers&&geometry.type==='WindowGlass'){
          const chamber=page.chambers.get(index%capacity)
          if(chamber)(mesh.chambers??=[])[offset]=chamber
        }
        if(import.meta.worldCompiler&&page.paintSlots){
          const paint=page.paintSlots.get(index%capacity)
          if(paint)(mesh.paintSlots??=new Map()).set(offset,paint)
        }
        if(import.meta.worldCompiler&&page.surfaceIds?.[index%capacity]){
          const ids=mesh.surfaceIds??=new Uint8Array(count)
          ids[offset]=page.surfaceIds[index%capacity]
        }
        // Read the twelve rounded components once. The bounds use
        // these exact axes, including the tilt of pitched masonry.
        const ax=page[start],ay=page[start+1],az=page[start+2]
        const bx=page[start+3],by=page[start+4],bz=page[start+5]
        const cx=page[start+6],cy=page[start+7],cz=page[start+8]
        const x=page[start+9],y=page[start+10],z=page[start+11]
        if(pots&&outlet(x,y+by/2,z))(mesh.userData.flues??=[]).push(offset)
        const a=offset*rows.stride,b=a+column,c=b+column,p=c+column
        poses[a]=ax;poses[a+1]=ay;poses[a+2]=az
        poses[b]=bx;poses[b+1]=by;poses[b+2]=bz
        poses[c]=cx;poses[c+1]=cy;poses[c+2]=cz
        poses[p]=x;poses[p+1]=y;poses[p+2]=z
        if(column===4)poses[p+3]=1
        for(let k=0;k<3;k++){
          const tint=page[start+12+k]
          colors[offset*3+k]=profile.compact?Math.round(255*T.MathUtils.clamp(tint,0,1)):tint
        }
        if(centred)instance.center.set(x,y,z)
        else{
          const {x:u,y:v,z:w}=unit.center
          instance.center.set(ax*u+bx*v+cx*w+x,ay*u+by*v+cy*w+y,az*u+bz*v+cz*w+z)
        }
        instance.radius=unit.radius*Math.sqrt(Math.max(ax*ax+ay*ay+az*az,
          bx*bx+by*by+bz*bz,cx*cx+cy*cy+cz*cz))
        const extent=box?(Math.abs(ay)+Math.abs(by)+Math.abs(cy))*.5:instance.radius
        low=Math.min(low,instance.center.y-extent)
        high=Math.max(high,instance.center.y+extent)
        const room=bounds.radius-instance.radius
        if(room<0||bounds.center.distanceToSquared(instance.center)>room*room)bounds.union(instance)
        offset++
      }
      levels.push({range:ranges[i],count:offset})
    }
    mesh.userData.levels=levels
    mesh.userData.vertical=[low,high]
    return bounds
  }
  const api={
    ...(recorder&&{surveyParent:scene,describe:item=>recorder.describe(scene,item)}),
    beforeBatch:draw=>pending.push(draw),
    box,blocks,footprints,
    flue(x,y,z){
      flues??=spatialIndex(2)
      flues.add({x,y,z},x-.01,z-.01,x+.01,z+.01)
    },
    profileMatrix:batch,
    boxMatrix:(transform,color)=>batch('box1,1',unitBox,transform,color),
    level:(a,b)=>level(buildings(),a,b),
    obstacle(x,z,w,d,yaw=0){
      blocks.push([x,z,w/2+.23,d/2+.23,Math.cos(yaw),Math.sin(yaw)])
    },
    gable(x,y,z,w,h,d,color,ry=0){
      place('gable',gableGeometry,x,y,z,w,h,d,color,ry)
    },
    footprintPolygon,
    footprint(x,z,w,d,a){
      const c=Math.cos(a),t=Math.sin(a)
      footprintPolygon([[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>
        [x+(c*u+t*v)/2,z+(c*v-t*u)/2]))
    },
    cyl(x,y,z,a,b,h,c,n=10,rz=0,rx=0,ry=0){
      const r=Math.max(a,b), k=a/r,l=b/r
      place('c'+k+','+l+','+n,()=>new T.CylinderGeometry(k,l,1,n),x,y,z,r,h,r,c,ry,rz,rx)
    },
    ball(x,y,z,w,h,d,c,a=0){
      if((c?.memberBand?c.finish:c)?.gas)return place('globe',globe,x,y,z,w,h,d,c,a)
      place('ball',unitBall,x,y,z,w,h,d,c,a)
    },
    beam(x,y,z,X,Y,Z,w,c){
      const dx=X-x,dy=Y-y,dz=Z-z
      box((x+X)/2,(y+Y)/2,(z+Z)/2,w,Math.hypot(dx,dy,dz),w,c,Math.atan2(dx,dz),0,Math.atan2(Math.hypot(dx,dz),dy))
    },
    sign(text,x,y,z,w,h,bg,fg,ry=0,style){
      const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}))
      m.userData.sign=true
      lettering(m,text,Math.min(signWidth,Math.ceil(64*w/h)),bg,fg,style)
      m.position.set(x,y,z);m.rotation.y=ry;api.add(m)
    },
    add(o){
      costs?.custom(o)
      // Rigid, untextured lamp globes share a draw within each room.
      if(fixed&&!o.isInstancedMesh&&o.geometry?.type==='SphereGeometry'&&o.material.isMeshBasicMaterial){
        const {radius,widthSegments,heightSegments}=o.geometry.parameters
        const key=[o.material.id,radius,widthSegments,heightSegments].join(',')
        if(!globes.has(key))globes.set(key,[])
        globes.get(key).push(o)
        return
      }
      if(fixed)o.traverse(m=>m.userData.level=true)
      scene.add(o)
    },
    block(x,z,w,d,trace=true){
      blocks.push([x,z,w/2+.23,d/2+.23])
      if(trace)footprintPolygon([x,z,w/2,d/2])
    },
    free,
    finish(){
      for(const _ of api.finishSteps(false)){}
    },
    *finishSteps(staged=true){
      let countDraws=0
      for(const draw of pending){
        draw()
        if(++countDraws%32===0)yield
      }
      pending.length=0
      if(joinery)yield* joinery.finish(staged)
      if(rigid)yield* rigid.finishSteps(staged)
      for(const lamps of globes.values()){
        const {geometry,material}=lamps[0]
        const mesh=new T.InstancedMesh(geometry,material,lamps.length)
        costs?.globes(mesh,lamps)
        lamps.forEach((lamp,i)=>{
          lamp.updateMatrix()
          mesh.setMatrixAt(i,lamp.matrix)
        })
        mesh.computeBoundingSphere()
        api.add(mesh)
      }
      globes.clear()
      const mat=new T.MeshLambertMaterial(),instance=new T.Sphere()
      const leaf=leafMaterial()
      const glassMaterial=new T.MeshLambertMaterial()
      glassMaterial.defines={PANE:1}
      const boxMaterial=new T.MeshLambertMaterial()
      boxMaterial.defines={BOX:1}
      const list=import.meta.worldCompiler&&architecture&&used?new PlacementList(used,profile.compact):null
      let processed=0
      for(const {geometry,fabric,source,shimmer,burner,fittings,bands,count,trace} of batches){
        const masonry=geometry.type==='BoxGeometry'||geometry.type==='Spandrel'
        const paint=fabric??(masonry?boxMaterial:geometry.type==='WindowGlass'?glassMaterial:
          geometry.type==='DoorLeaf'?leaf:mat)
        let rows,mesh
        if(list){
          mesh=list.append(geometry,paint,count)
          rows=mesh.rows
        }else{
          rows=placements(count,affine,profile.compact)
          mesh=new Instances(geometry,paint,0)
          mesh.count=count
          mesh.instanceMatrix=new T.InstancedBufferAttribute(rows.positions,rows.stride)
          mesh.instanceColor=new T.InstancedBufferAttribute(rows.colours,3,profile.compact)
          mesh.receiveShadow=mesh.castShadow=true
        }
        registerBatch(mesh,rows,geometry.type)
        if(fittings)mesh.userData.fittings=true
        if(source)mesh.userData.source=source
        if(shimmer)mesh.userData.shimmer=true
        if(burner!==undefined)mesh.userData.burner=burner
        const bounds=finishPlacements(mesh,rows,bands,instance)
        if(costs)costs.batch(mesh,trace.owners.flat(),trace.key,trace.cell)
        if(!fixed)bounds.radius+=16
        mesh.boundingSphere=bounds
        if(!list)api.add(mesh)
        processed+=count+64
        if(processed>=4096){processed=0;yield}
      }
      if(list)api.add(list)
      flues=null
      boxes.clear()
      stocks.clear()
      batches.length=pages.length=used=0
    }
  }
  return api
}

export function paving(s){
  ground(s)
}
