// Resolve the street plan in survey space, before either renderer sees it.
// A face has one course direction and one finish. Adjacent faces can share
// an edge, including at a tile boundary, but never an area of carriageway.
import {ShapeUtils,Vector2} from 'three'
import {roads,roadSurfaces,streets} from '../survey/plan.js'
import {breweryCourts} from '../survey/breweryCourts.js'
import {world} from '../survey/southRoads.js'
import {mitres} from '../survey/streetProfile.js'
import {gilesGreen,johnsCourt,squareApron,squareRim} from '../survey/gilesSurvey.js'
import {beaumontTrack,plainTrack} from '../survey/tramCurves.js'
import {broadMouth} from '../survey/castleSurvey.js'
import {plainApron,churchyard} from '../survey/plainSurvey.js'
import {paths as walks} from '../survey/botanicLandscape.js'

// Taunt POX0104924, 1908. The two arms of Magdalen Street meet the
// open metalling at the head of St Giles on either side of the island.
const gilesMouth=[[222,-37],[249,-42],[257,-18],[252,-16.1],[240,-13.2],[235,-1],
  [229,-2],[226.8,-19]]
// Oxford History, High 127–129, cobbled Wheatsheaf Yard. Keep the
// original walking line through the arch. The sett bed opens out at
// its rear and reaches the workshop flags and the splayed garden wall.
const sheafYard=[[424.47,326.93],[431.26,326.26],[436.39,350.87],[440.68,373.7],
  [443.06,373.25],[444.73,382.25],[442.18,386.83],[435.5,387.3],
  [433.25,375.86],[430.48,353.53],[428.67,346.8]]
export const junctions=[
  [sheafYard,'cobbles'],...Object.values(breweryCourts).map(plan=>[plan,'cobbles']),
  [squareApron,'macadam'],[squareRim,null],
  [gilesMouth,'macadam'],[johnsCourt,null],[gilesGreen,null],
  [broadMouth,'macadam'],[plainApron,'macadam'],[churchyard,null]
]

export const roadSide=128
// Centre a whole region on Oxford, with room for the largest lane window.
export function roadRegion(x){return Math.floor(x/(20*roadSide)+.5)}
const cross=([x,z],[a,b],[u,v])=>(a-x)*(v-z)-(b-z)*(u-x)
const epsilon=1e-8

// Cut a convex face by a directed line. Both halves retain the very
// same intersection, even when the next operation is a second cut.
function split(poly,a,b){
  const inside=[],outside=[]
  let p=poly.at(-1),d=cross(a,b,p)
  for(const q of poly){
    const e=cross(a,b,q)
    if(d>epsilon&&e< -epsilon||d< -epsilon&&e>epsilon){
      const f=d/(d-e),cut=[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]
      inside.push(cut)
      outside.push(cut)
    }
    if(e>=-epsilon)inside.push(q)
    if(e<=epsilon)outside.push(q)
    p=q;d=e
  }
  return [inside,outside]
}

function separate(poly,other,tolerance=0){
  let a=poly.at(-1)
  for(const b of poly){
    const length=Math.hypot(b[0]-a[0],b[1]-a[1])
    if(length&&other.every(p=>cross(a,b,p)<=epsilon+tolerance*length))return true
    a=b
  }
  return false
}

// The portion outside any one edge cannot enter the mask again.
// Reject disjoint polygons first to avoid extending a kerb cut through
// an unrelated street. All input rings have positive signed area.
function subtract(poly,mask,out){
  if(separate(poly,mask)||separate(mask,poly)){
    out.push(poly)
    return
  }
  let a=mask.at(-1)
  for(const b of mask){
    if(a[0]===b[0]&&a[1]===b[1])continue
    const [inside,outside]=split(poly,a,b)
    if(outside.length>=3)out.push(outside)
    if(inside.length<3)break
    poly=inside
    a=b
  }
}

function bounds(poly){
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity
  for(const [x,z] of poly){
    l=Math.min(l,x);t=Math.min(t,z)
    r=Math.max(r,x);b=Math.max(b,z)
  }
  return {l,t,r,b}
}

function streetJoints(line){
  const joints=mitres(line)
  if(line.length>2&&Math.hypot(line[0][0]-line.at(-1)[0],line[0][1]-line.at(-1)[1])<.001)
    joints[0]=joints[line.length-1]=mitres([line.at(-2),line[0],line[1]])[1]
  return joints
}

function* surveyOwners(){
  for(const [points,stone] of junctions)
    yield {stone,priority:stone===null?6:5,patch:points.map(p=>world(...p))}
  const traced=new Set(streets.map(([line])=>line)),garden=new Set(walks.map(p=>p.points))
  const extra=walks.filter(p=>!traced.has(p.points)).map(p=>[p.points.map(q=>world(...q)),p.width])
  for(const [index,[line,width,stone,sections]] of [...roads,...extra].entries()){
    if(!width||line.length<2)continue
    const path=index>=roads.length||garden.has(streets[index][0])
    // Through rail beds, then wider streets. A round end only fills
    // space left over by the through runs. Break ties in survey order.
    const priority=index>=roadSurfaces.length||path?1:stone==='tram-setts'?4:stone==='centre-setts'?3:2
    yield {line,width,stone:path?'gravel':stone,sections,priority,index}
  }
  // A setted strip through macadam. At the Walton bend the rails
  // take a much wider turn than the street centrelines. Use their
  // actual stations for both edges and transverse joints, including
  // the crossing of the open apron by the Martyrs’ Memorial.
  for(const path of [beaumontTrack(),plainTrack]){
    const line=path.map(p=>world(...p))
    yield {line,width:3.62,stone:'tram-setts',joints:mitres(line),priority:5.5}
  }
}

function compile(){
  const tiles=new Map()
  function add(poly,owner){
    const {l,t,r,b}=bounds(poly)
    if(!Number.isFinite(l+t+r+b))throw Error('Invalid road near '+owner.line?.[0])
    for(let j=Math.floor(t/roadSide);j<Math.ceil(b/roadSide);j++){
      for(let i=Math.floor(l/roadSide);i<Math.ceil(r/roadSide);i++){
        const x=i*roadSide,z=j*roadSide,X=x+roadSide,Z=z+roadSide
        let ring=poly
        if(l<x)ring=split(ring,[x,Z],[x,z])[0]
        if(ring.length<3)continue
        if(r>X)ring=split(ring,[X,z],[X,Z])[0]
        if(ring.length<3)continue
        if(t<z)ring=split(ring,[x,z],[X,z])[0]
        if(ring.length<3)continue
        if(b>Z)ring=split(ring,[X,Z],[x,Z])[0]
        if(ring.length<3)continue
        const key=i+65536*j
        if(!tiles.has(key))tiles.set(key,{x,z,parts:[]})
        tiles.get(key).parts.push({owner,poly:ring,...bounds(ring)})
      }
    }
  }
  function parcel(poly,owner){
    // Keep straight ribbons whole. Only traced returns, inside bends
    // and irregular aprons need triangulation before clipping.
    const turns=poly.map((p,i)=>cross(poly[(i+poly.length-1)%poly.length],p,poly[(i+1)%poly.length]))
    if(turns.every(v=>v>epsilon))return add(poly,owner)
    if(turns.every(v=>v< -epsilon))return add(poly.reverse(),owner)
    const triangles=ShapeUtils.triangulateShape(poly.map(([x,z])=>new Vector2(x,z)),[])
    for(const tri of triangles)add(tri.map(i=>poly[i]),owner)
  }
  for(const [id,owner] of Array.from(surveyOwners()).entries()){
    owner.id=id
    if(owner.patch){
      parcel(owner.patch,owner)
      continue
    }
    const {line,width,sections,priority,index}=owner
    const joints=owner.joints??streetJoints(line)
    const closed=joints[0]===joints.at(-1)
    for(const sign of [-1,1]){
      const side=sign<0?'left':'right'
      const edge=i=>{
        const [x,z]=line[i],[dx,dz]=joints[i]
        const r=sign*(sections?.[i].width??width)*.5
        return [x+dx*r,z+dz*r]
      }
      for(let i=0;i<line.length-1;){
        const run=sections?.[i].pavements?.[side]
        if(run){
          const kerb=run.points.map(([,p])=>world(...p))
          parcel([...line.slice(i,run.last+1),...kerb.reverse()],owner)
          i=run.last
        }else{
          parcel([line[i],line[i+1],edge(i+1),edge(i)],owner)
          i++
        }
      }
    }
    if(!closed&&!sections&&(index<roadSurfaces.length||owner.stone==='gravel')){
      for(const i of [0,line.length-1]){
        const [x,z]=line[i],[u,v]=line[i?i-1:1]
        const bearing=Math.atan2(z-v,x-u),cap=[]
        for(let j=0;j<=12;j++){
          const a=bearing+Math.PI*(.5-j/12)
          cap.push([x+Math.cos(a)*width*.5,z+Math.sin(a)*width*.5])
        }
        parcel(cap,{...owner,priority:priority===1?0:1.5})
      }
    }
  }
  return tiles
}

function resolveRoads(tile){
  const masks=[],faces=[]
  tile.parts.forEach((part,i)=>part.slot=i)
  tile.parts.sort((a,b)=>b.owner.priority-a.owner.priority||b.owner.width-a.owner.width)
  for(const part of tile.parts){
    const {owner,l,t,r,b}=part
    let rest=[part.poly]
    for(const prior of masks){
      if(prior.r<=l||prior.b<=t||prior.l>=r||prior.t>=b)continue
      const next=[]
      for(const poly of rest)subtract(poly,prior.poly,next)
      rest=next
      if(!rest.length)break
    }
    if(!rest.length)continue
    masks.push(part)
    // Verify the actual packed rings. A near-tangent cut can collapse
    // during rounding. Two micrometres allow both sides to round.
    for(const ring of rest){
      const poly=ring.map(([x,z])=>[Math.round((x-tile.x)*1e6),Math.round((z-tile.z)*1e6)])
      let area=0
      for(let i=2;i<poly.length;i++)area+=cross(poly[0],poly[i-1],poly[i])
      if(area<=0)continue
      const box=bounds(poly)
      for(const p of faces){
        if(p.r<=box.l||p.b<=box.t||p.l>=box.r||p.t>=box.b)continue
        if(!separate(poly,p.poly,2)&&!separate(p.poly,poly,2))
          throw Error(`Overlapping road faces ${owner.id} and ${p.owner.id} in tile ${tile.x},${tile.z}`)
      }
      faces.push({poly,owner,slot:part.slot,...box})
    }
  }
  return faces
}

// The same local chart places the granite joints on a close web view
// and on the Apple vertices. Across a mitre the two stations coincide.
export function roadRuns(line,width,sections,joints=mitres(line)){
  const runs=[]
  let station=0
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],u=line[i][0]-a,v=line[i][1]-b,length=Math.hypot(u,v)
    if(!length)continue
    const c=u/length,t=v/length
    const bevel=j=>Math.max(-.65,Math.min(.65,joints[j][0]*c+joints[j][1]*t))||0
    const r=(sections?.[i-1].width??width)/2,s=(sections?.[i].width??width)/2
    const course=Math.round(Math.atan2(u,v)*128/Math.PI)&255
    runs.push({a,b,u,v,r,s,c,t,length,station,start:bevel(i-1),end:bevel(i),course,i,line})
    station+=length
  }
  return runs
}

export function courseAt(owner,x,z){
  if(!owner.line)return {cross:x,along:z,course:0,skew:0,width:0}
  const runs=owner.runs??=roadRuns(owner.line,owner.width,owner.sections,owner.joints??streetJoints(owner.line))
  let nearest=Infinity,run,cross,d
  for(const p of runs){
    const u=x-p.a,v=z-p.b,along=u*p.c+v*p.t,side=u*p.t-v*p.c
    const beyond=Math.max(0,-along,along-p.length),rr=side*side+beyond*beyond
    if(rr>=nearest)continue
    nearest=rr;run=p;cross=side;d=along
  }
  const {start,end,station,length,r,s,course}=run
  const f=(d+cross*start)/Math.max(.55*length,length+(start-end)*cross)
  const q=Math.max(0,Math.min(1,f))
  return {cross,along:station+f*length,course,skew:start+(end-start)*q,width:2*(r+q*(s-r))}
}

// Store each tile once, independent of display resolution. Coordinates
// are local to the tile so kerbs remain precise out in the Windrush.
export function compileRoadPlan(cached){
  if(plan)return plan
  const words=[]
  for(const [key,tile] of compile()){
    function draw(){
      const faces=resolveRoads(tile),out=[faces.length]
      for(const {slot,poly} of faces){
        out.push(slot,poly.length)
        for(const [x,z] of poly)out.push(x,z)
      }
      return new Int32Array(out)
    }
    const {result,owners}=cached?cached(tile,draw):{owners:tile.parts.map(p=>p.owner.id),result:draw()}
    words.push(key,result[0])
    for(let p=1;p<result.length;){
      const owner=owners[result[p++]],n=result[p++]
      words.push(owner,n)
      for(let i=0;i<n*2;i++)words.push(result[p++])
    }
  }
  installRoadPlan(new Int32Array(words))
  return plan
}

let tiles,owners,plan
export let roadPlanRevision=0
export function installRoadPlan(words){
  plan=words
  recent.clear()
  owners=Array.from(surveyOwners())
  tiles=new Map()
  if(words)installRoadRegion(words)
}
export function installRoadRegion(words){
  const keys=[]
  let repaint=false
  for(let p=0;p<words.length;){
    const key=words[p++],j=Math.round(key/65536),i=key-65536*j
    const offset=p
    const count=words[p++]
    for(let n=0;n<count;n++)p+=2+2*words[p+1]
    tiles.set(key,{x:i*roadSide,z:j*roadSide,words,offset,end:p})
    keys.push(key)
    if(recent.delete(key))repaint=true
  }
  // In normal travel these tiles arrive before the camera samples them.
  // A rapid flight can overtake the transfer and cache a blank lane.
  if(repaint)roadPlanRevision++
  return ()=>{
    for(const key of keys){
      tiles.delete(key)
      recent.delete(key)
    }
  }
}
export async function loadRoadPlan(capacity){
  const bytes=await document.getElementById('terrain').payload(capacity+'/road-plan.bin')
  installRoadPlan(new Int32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4))
}
export function roadTiles(){
  if(!import.meta.prebuilt&&!tiles)compileRoadPlan()
  return tiles
}

// Decode only the window in view. The Apple exporter walks the same
// directory in full, releasing each tile after writing its triangles.
export function roadFaces(tile){
  const faces=[]
  if(!tile)return faces
  const plan=tile.words
  let p=tile.offset
  const count=plan[p++]
  for(let n=0;n<count;n++){
    const owner=owners[plan[p++]],length=plan[p++],poly=[]
    for(let j=0;j<length;j++)poly.push([tile.x+plan[p++]/1e6,tile.z+plan[p++]/1e6])
    faces.push({poly,owner})
  }
  return faces
}
const recent=new Map()
export function localRoads(i,j){
  const k=i+65536*j
  let faces=recent.get(k)
  if(!faces){
    faces=roadFaces(roadTiles().get(k))
    if(recent.size===128)recent.delete(recent.keys().next().value)
    recent.set(k,faces)
  }
  return faces
}

export function roadOwner(x,z,faces=localRoads(Math.floor(x/roadSide),Math.floor(z/roadSide))){
  const point=[x,z]
  for(const {poly,owner} of faces){
    let a=poly.at(-1),inside=true
    for(const b of poly){
      if(cross(a,b,point)< -epsilon){inside=false;break}
      a=b
    }
    if(inside)return owner
  }
}
