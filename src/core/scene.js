import {placements,registerBatch} from '../world/placements.js'
import {recorder,costs} from './inspection.js'
import {doorcaseShape} from '../architecture/doorcase.js'
import {doorLeaf} from '../architecture/doorLeaf.js'
import {leafMaterial} from '../activity/doors.js'
import {fabric as wallFabric} from '../architecture/materials.js'
import {windowJoinery} from './reveals.js'
import {maxGlazingDepth} from './facade.js'
import {timberGlass,sillShape,windowShape} from './windowShapes.js'
import {lazyTexture} from './lazyTextures.js'
import {clearance} from '../world/obstacles.js'
import {spatialIndex} from './spatial.js'
import {mobile} from './device.js'
import {level,detailRanges as ranges} from './placement.js'
import {ground} from '../landscape/terrain.js'
import * as T from 'three'
// Store large forms first. Each distance band draws a shorter prefix of the
// same GPU buffers, leaving nearby masonry, fittings and shop stock intact.
// Keep explicit finishes across batches that share the same Lambert shader.
// These IDs live only until the compiler packs the per-instance finish.
const surfaceIds={paint:1,wood:2,iron:3,slate:4,brass:5,lead:6,tile:7}
const shapes=new Map(),palette=new Map()
// Visibility streams and illuminated windows wrap a shared shape. Only
// the instance attribute belongs to the wrapper, not the vertex buffers.
export function disposeInstanceShape(shape){
  shape.setIndex(null)
  for(const name in shape.attributes)if(name!=='fixture')shape.deleteAttribute(name)
  shape.dispose()
}
function colour(tint){
  let c=palette.get(tint)
  if(!c){
    c=new T.Color(tint)
    if(typeof tint!=='object')palette.set(tint,c)
  }
  return c
}
export function unitBox(){
  // Positive faces first. The street shader can select the visible
  // member of each opposing pair without submitting the other three.
  const shape=new T.BoxGeometry(),index=shape.index.array
  const faces=[0,2,4,1,3,5]
  shape.setIndex(faces.flatMap(i=>Array.from(index.subarray(i*6,i*6+6))))
  return shape
}
const unitBall=()=>new T.SphereGeometry(1,9,6)

// Upload lettering as pixels. Importing a canvas during a draw forces
// WebKit to finish pending GPU work for each new sign.
const signWidth=1024
let letterBrush
export const lettering=lazyTexture('sign',mesh=>{
  const map=mesh.material.map=new T.DataTexture()
  map.image=null
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=map.flipY=true
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  mesh.onBeforeRender=paintSign
})

function paintSign(){
  const {map}=this.material
  if(map.image)return
  const [,text,width,bg,fg,style]=this.userData.lazyTexture
  // Reuse one drawing surface. Each readback owns its pixels, so a sign
  // can be uploaded, discarded and restored independently of the next.
  if(!letterBrush){
    const canvas=document.createElement('canvas')
    canvas.width=signWidth;canvas.height=64
    letterBrush=canvas.getContext('2d',{willReadFrequently:true})
  }
  const g=letterBrush
  g.save()
  g.clearRect(0,0,width,64)
  g.fillStyle=bg;g.fillRect(0,0,width,64)
  if(style)shopLettering(g,text,width,fg,style)
  else{
    g.fillStyle=g.strokeStyle=fg;g.strokeRect(4,4,width-8,56)
    g.textAlign='center'
    const lines=String(text).split('\n'),step=56/lines.length
    g.font='bold '+40/lines.length+'px Georgia, serif'
    lines.forEach((line,i)=>g.fillText(line,width/2,4+(i+.75)*step,width-20))
  }
  g.restore()
  const {data}=g.getImageData(0,0,width,64)
  map.image={width,height:64,data:new Uint8Array(data.buffer)}
  map.needsUpdate=true
}

// Local faces stand in for signwriters' alphabets. The lettering and
// house numbers share the same small texture as the shaded fascia.
const alphabets={
  roman:'bold 44px "Times New Roman", serif',
  egyptian:'bold 41px Rockwell, "American Typewriter", Georgia, serif',
  grotesque:'bold 42px "Arial Narrow", "Helvetica Neue", sans-serif',
  italic:'italic bold 43px "Baskerville", Georgia, serif',
  block:'900 44px "Arial Black", "Helvetica Neue", sans-serif'
}

function shopLettering(g,text,width,fg,{style,font,number}){
  const gilded=style==='oak'||style==='iron'
  const coat=g.createLinearGradient(0,0,0,64)
  coat.addColorStop(0,'#0006')
  coat.addColorStop(.24,'#fff1')
  coat.addColorStop(.8,'#0000')
  coat.addColorStop(1,'#0005')
  g.fillStyle=coat
  g.fillRect(0,0,width,64)
  const leaf=g.createLinearGradient(0,12,0,52)
  leaf.addColorStop(0,gilded?'#fff0aa':'#fff1ce')
  leaf.addColorStop(.46,gilded?'#f4d797':'#f4e4bf')
  leaf.addColorStop(.55,gilded?'#bc8847':'#e3cea8')
  leaf.addColorStop(1,gilded?'#e9c481':fg)
  g.textAlign='center'
  g.font=alphabets[font]
  const flank=number?Math.min(width*.19,145):0
  const span=width-2*flank,room=span-g.measureText(text).width
  const ends=!number&&room>90
  g.letterSpacing=Math.min(font==='italic'?3:8,Math.max(0,(room-68)/text.length))+'px'
  function paint(label,x,w){
    g.fillStyle='#140e0b'
    g.fillText(label,x+2,50,w)
    g.fillStyle=g.strokeStyle=leaf
    if(font==='egyptian'||font==='block'){
      g.lineWidth=font==='egyptian'?1.2:1.8
      g.strokeText(label,x,47,w)
    }
    g.fillText(label,x,47,w)
  }
  paint(text,width/2,span-(ends?68:20))
  if(number){
    g.letterSpacing='1px'
    for(const x of [flank/2,width-flank/2])paint(number,x,flank*.74)
  }
  g.lineWidth=1
  if(gilded)g.strokeRect(4.5,3.5,width-9,57)
  if(ends)for(const x of [19,width-19]){
    g.beginPath()
    g.moveTo(x,22);g.lineTo(x+6,32);g.lineTo(x,42);g.lineTo(x-6,32)
    g.closePath();g.fill()
  }
}

// Roof ends and subdivided terrain strips are sparse and persist to the
// horizon. Share a draw across several streets, keeping dense window and
// shop fittings in small, independently culled batches.
function batchSize(key,band,rigid){
  if(key==='ball')return mobile?64:18
  if(key==='box1,1'){
    // Large rigid boxes survive to the horizon. Give the dense permanent
    // shell its own street-sized cells without splitting sparse fabrics.
    if(ranges[band]>800)return mobile&&rigid?80:178
    return mobile?40:64
  }
  if(key.startsWith('frame/'))return 40
  if(key==='gable')return 256
  return key.startsWith('box')?320:mobile?80:144
}
function detail(m){
  const x=m[0]**2+m[1]**2+m[2]**2,y=m[4]**2+m[5]**2+m[6]**2,z=m[8]**2+m[9]**2+m[10]**2
  // Area of the largest face. A long thin rail should outlast a button.
  const a=Math.max(x*y,x*z,y*z)
  // Split distant shells by projected face area. Preserve tall spires
  // and narrow towers even when a whole street is barely a pixel high.
  if(a>=16){
    if(!mobile||a>=1024||Math.max(x,y,z)>=24**2)return 0
    return a>=256?1:a>=64?2:3
  }
  return a>=1?4:a>=.0625?5:a>=.004?6:a>=.00025?7:a>=.000016?8:9
}
// Static workshop transforms have a constant last row. Three divides
// itemSize across the four matrix locations, so each column uploads xyz.
// Restore the row for bounds, lighting and flight collision queries.
export class AffineInstances extends T.InstancedMesh{
  constructor(geometry,material,count){
    super(geometry,material,0)
    this.count=count
    this.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(12*count),12)
  }
  getMatrixAt(index,matrix){
    const source=this.instanceMatrix.array,m=matrix.elements
    for(let i=index*12,j=0;j<16;i+=3,j+=4){
      m[j]=source[i];m[j+1]=source[i+1];m[j+2]=source[i+2]
      m[j+3]=j===12?1:0
    }
  }
}

export function workshop(scene,fixed=false,{compact=mobile,architecture=!fixed,blocks=[],footprints=[]}={}){
  // The hosted city can page the shortest bands separately. Keep the
  // original fittings in the compiler even with compact affine storage.
  const trim=compact&&!(import.meta.worldCompiler&&architecture)
  const Instances=mobile&&compact?AffineInstances:T.InstancedMesh
  let rigid
  function buildings(){
    if(!rigid){
      rigid=workshop(scene,true,{compact,architecture,blocks,footprints})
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
    const minimum=color?.memberBand
    if(minimum)color=color.finish
    const m=transform.elements,x=m[12],z=m[14]
    recorder?.check(key,m,x,z)
    const source=color?.gas?'gas':color?.display?'display':color?.pendant?'pendant':''
    // Even the farthest lit pane must survive a view along the 62 m hall.
    const normal=source==='pendant'||key.startsWith('frame/')||key.startsWith('doorcase/')?6:
      key.startsWith('spandrel/')||key.startsWith('leaf/')?5:detail(m)
    const bandIndex=minimum?Math.min(normal,minimum):normal
    // Omit small ornaments, keeping the aircraft and lights intact.
    if(trim&&ranges[bandIndex]<=90&&!source&&!color?.ornament)return
    const role=color?.role
    const fabric=role&&role!=='slate'&&role!=='lead'&&role!=='tile'&&(key.startsWith('box')||key.startsWith('spandrel/')||key==='gable')
      ?wallFabric(role,!key.startsWith('box')):color?.fabric
    const shimmer=color?.shimmer,burner=color?.burner
    const fine=import.meta.worldCompiler&&mobile&&architecture&&ranges[bandIndex]<=90&&!source&&!shimmer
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
    const tint=fabric||role?color.tint:source?color[source]:color?.ornament??color
    const c=colour(tint)
    const slot=used%capacity
    if(slot===0)pages.push(new Float32Array(capacity*stride))
    const page=pages[pages.length-1],start=slot*stride
    for(let i=0,j=start;i<16;i+=4,j+=3){
      page[j]=m[i];page[j+1]=m[i+1];page[j+2]=m[i+2]
    }
    page[start+12]=c.r;page[start+13]=c.g;page[start+14]=c.b
    if(import.meta.worldCompiler&&role&&surfaceIds[role]&&key.startsWith('box')){
      const ids=page.surfaceIds??=new Uint8Array(capacity)
      ids[slot]=surfaceIds[role]
    }
    const band=group.bands[bandIndex]??=[]
    if(costs)(group.trace.owners[bandIndex]??=[]).push(costs.active)
    band.push(used++)
    group.count++
  }
  function place(key,geometry,x,y,z,w,h,d,color,ry=0,rz=0,rx=0){
    // Reject fine fittings by their unrotated dimensions before doing
    // any trigonometry. Retain lights and borderline sizes for detail().
    if(trim&&!color?.memberBand&&!color?.gas&&!color?.display&&!color?.pendant&&!color?.ornament&&
      Math.max(Math.abs(w*h),Math.abs(w*d),Math.abs(h*d))<.06324)return
    if(!rx&&!rz){
      const c=Math.cos(ry),s=Math.sin(ry)
      matrix.set(w*c,0,d*s,x, 0,h,0,y, -w*s,0,d*c,z, 0,0,0,1)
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
    // Only stand proud where no masonry leaf could take a cut, e.g. a
    // thin bay return. Keep all parts in the same plane in that case.
    const offset=recessed?0:.14+Math.max(0,depth??0)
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
      place('glass/'+pane,()=>windowShape(sheet,'glass'),x+s*offset,y,z+c*offset,gw,gh,.16,glass,a)
    }
    place('frame/'+style,()=>windowShape(measured?{kind,lights,rows,bars,measured:true}:color,'frame'),x+s*offset,y,z+c*offset,w,h,.16,trim,a)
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
      const lip=recessed?-.034:offset-.07
      place('sill',sillShape,x+s*lip,y-h/2-.033,z+c*lip,w+.147,.074,.209,sill,a)
    }
  }
  function fixedDoor({x,y,z,w,h,color,a}){
    const {door,kind,paired}=color
    const width=paired?w/2:w,c=Math.cos(a),s=Math.sin(a)
    for(let i=0;i<(paired?2:1);i++){
      const u=-w/2+i*width+.006
      const hand=color.walkThrough==='right'?1:i
      place('leaf/'+kind+'/'+hand,()=>doorLeaf(kind,hand===1),
        x+c*u,y-h/2+.005,z-s*u,width-.012,h-.009,1,door,a)
    }
  }
  const joinery=architecture?windowJoinery(solid,scene,fitWindow,fixedDoor):null
  function box(x,y,z,w,h,d,color,ry=0,rz=0,rx=0){
    // Explicitly cut windows already have a reveal. Custom glass can
    // opt into the same cut even when tinted outside the daylight palette.
    if(color?.memberBand)return solid(x,y,z,w,h,d,color,ry,rz,rx)
    if(color?.window){
      const spec=color.window,a=ry+(spec.side<0?Math.PI:0)
      if(joinery)return joinery.window(x,y,z,w,h,spec,a)
      return fitWindow({x,y,z,w,h,color:spec,a,c:Math.cos(a),s:Math.sin(a)},spec.depth<0)
    }
    if(color?.doorcase){
      const {doorcase,trim}=color
      return place('doorcase/'+doorcase,()=>doorcaseShape(doorcase),x,y,z,w,h,d,trim,ry)
    }
    if(color?.door){
      if(joinery)return joinery.door(x,y,z,w,h,d,color,ry)
      return fixedDoor({x,y,z,w,h,color,a:ry})
    }
    if(color?.inset)return solid(x,y,z,w,h,d,color.inset,ry,rz,rx)
    const tint=color?.glass??color
    if(joinery&&!rx&&!rz&&!color?.gas&&!color?.ornament){
      let glazed=color?.role==='glass'||color?.glass||color?.display
      if(!glazed&&h>=.48&&Math.max(w,d)>=.29&&Math.min(w,d)<=maxGlazingDepth&&!color?.role&&!color?.fabric){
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
  const api={
    ...(recorder&&{surveyParent:scene,describe:item=>recorder.describe(scene,item)}),
    beforeBatch:draw=>pending.push(draw),
    box,blocks,footprints,
    flue(x,y,z){
      flues??=spatialIndex(2)
      flues.add({x,y,z},x-.01,z-.01,x+.01,z+.01)
    },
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
    ball:(x,y,z,w,h,d,c,a=0)=>place('ball',unitBall,x,y,z,w,h,d,c,a),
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
      for(const _ of api.finishSteps()){}
    },
    *finishSteps(){
      let countDraws=0
      for(const draw of pending){
        draw()
        if(++countDraws%32===0)yield
      }
      pending.length=0
      if(joinery)yield* joinery.finish()
      if(rigid)yield* rigid.finishSteps()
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
      const frameMaterial=new T.MeshLambertMaterial()
      frameMaterial.defines={JOINERY:1}
      const glassMaterial=new T.MeshLambertMaterial()
      glassMaterial.defines={PANE:1}
      const boxMaterial=new T.MeshLambertMaterial()
      boxMaterial.defines={BOX:1}
      let processed=0
      for(const {geometry,fabric,source,shimmer,burner,fittings,bands,count,trace} of batches){
        const masonry=geometry.type==='BoxGeometry'||geometry.type==='Spandrel'
        const paint=fabric??(masonry?boxMaterial:geometry.type==='WindowGlass'?glassMaterial:
          geometry.type==='DoorLeaf'?leaf:geometry.attributes.sectionOffset?frameMaterial:mat)
        const rows=placements(count,mobile&&compact,mobile)
        const mesh=new Instances(geometry,paint,0)
        mesh.count=count
        mesh.instanceMatrix=new T.InstancedBufferAttribute(rows.positions,rows.stride)
        mesh.instanceColor=new T.InstancedBufferAttribute(rows.colours,3,mobile)
        registerBatch(mesh,rows,geometry.type)
        if(fittings)mesh.userData.fittings=true
        if(source)mesh.userData.source=source
        if(shimmer)mesh.userData.shimmer=true
        if(burner!==undefined)mesh.userData.burner=burner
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
            if(import.meta.worldCompiler&&page.surfaceIds?.[index%capacity]){
              const ids=mesh.surfaceIds??=new Uint8Array(count)
              ids[offset]=page.surfaceIds[index%capacity]
            }
            if(pots&&outlet(page[start+9],page[start+10]+page[start+4]/2,page[start+11]))
              (mesh.userData.flues??=[]).push(offset)
            if(column===4)poses[offset*16+15]=1
            for(let k=offset*4*column,j=start;j<start+12;k+=column,j+=3){
              poses[k]=page[j];poses[k+1]=page[j+1];poses[k+2]=page[j+2]
            }
            for(let k=0;k<3;k++){
              const c=page[start+12+k]
              colors[offset*3+k]=mobile?Math.round(255*T.MathUtils.clamp(c,0,1)):c
            }
            // Most small fittings are already enclosed by the larger forms.
            // Centred shapes need only the translation and longest
            // basis vector. Read both directly from the packed columns.
            if(centred){
              instance.center.fromArray(page,start+9)
              let longest=0
              for(let j=start;j<start+9;j+=3)
                longest=Math.max(longest,page[j]**2+page[j+1]**2+page[j+2]**2)
              instance.radius=unit.radius*Math.sqrt(longest)
            }else{
              mesh.getMatrixAt(offset,matrix)
              instance.copy(unit).applyMatrix4(matrix)
            }
            const extent=box
              ?(Math.abs(page[start+1])+Math.abs(page[start+4])+Math.abs(page[start+7]))*.5
              :instance.radius
            low=Math.min(low,instance.center.y-extent)
            high=Math.max(high,instance.center.y+extent)
            const room=bounds.radius-instance.radius
            if(room<0||bounds.center.distanceToSquared(instance.center)>room*room)bounds.union(instance)
            offset++
          }
          levels.push({range:ranges[i],count:offset})
        }
        if(costs)costs.batch(mesh,trace.owners.flat(),trace.key,trace.cell)
        mesh.userData.levels=levels
        mesh.userData.vertical=[low,high]
        if(!fixed)bounds.radius+=16
        mesh.boundingSphere=bounds
        mesh.receiveShadow=mesh.castShadow=true;api.add(mesh)
        processed+=count+64
        if(processed>=4096){processed=0;yield}
      }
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
