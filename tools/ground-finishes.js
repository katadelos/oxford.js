// The resolved survey owns the finish at overlaps. Keep the comparison
// independent of the shader's rasteriser and any list of named sites.
import {grid,world} from '../src/survey/southRoads.js'
import {contains,line} from '../src/architecture/geometry/sketch.js'
import {spatialIndex} from '../src/core/spatial.js'
import {roads,eachOutline} from '../src/survey/plan.js'
import {roadSide,roadTiles,roadFaces,roadOwner,courseAt,junctions} from '../src/landscape/roadPlan.js'
import {paintLanes} from '../src/landscape/v2/lanes.js'

export const materials={0:'macadam',24:'packed soil',128:'cobbles',192:'tram-setts',255:'setts'}
export function channelAt(owner,x,z){
  if(!owner||owner.stone===null||owner.priority<=1||owner.stone==='gravel')return null
  switch(owner.stone){
    case 'macadam':return 0
    case 'cobbles':return 128
    case 'tram-setts':return 192
    case 'centre-setts':{
      const {cross,width}=courseAt(owner,x,z)
      return Math.abs(cross)>Math.min(1.78,.175*width)?128:255
    }
    case true:case 'passage':case 'coach-setts':return 255
    case false:case undefined:return owner.width<=3.5?24:0
    default:throw Error('Unknown road finish '+owner.stone)
  }
}

function box(points){
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity
  for(const [x,z] of points){
    l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z)
  }
  return {l,t,r,b}
}
const overlaps=(a,b)=>a.l<=b.r&&a.r>=b.l&&a.t<=b.b&&a.b>=b.t
function windowFor(bounds){
  if(!bounds)return {l:-Infinity,t:-Infinity,r:Infinity,b:Infinity,inside:()=>true}
  const [w,n,e,s]=bounds
  return {...box([world(w,n),world(w,s),world(e,n),world(e,s)]),inside(x,z){
    const [a,b]=grid(x,z)
    return a>=w&&a<=e&&b>=n&&b<=s
  }}
}

// The two texture grids have fixed world origins. Visit a disjoint
// 384 x 384 interior of each occupied page, leaving the painter's
// recentering margin and header alone. Long roads can span many pages.
function textures(faces,step,window,result){
  const pages=new Map(),span=384*step
  for(const face of faces){
    const {l,t,r,b}=face
    for(let j=Math.floor(t/span);j*span<b;j++)for(let i=Math.floor(l/span);i*span<r;i++){
      const key=i+65536*j
      let page=pages.get(key)
      if(!page)pages.set(key,page={x:i*span,z:j*span,parts:[]})
      page.parts.push(face)
    }
  }
  const data=new Uint8Array(512*512*8)
  for(const {x,z,parts} of pages.values()){
    paintLanes(data,x+span/2,z+span/2,step)
    for(const {poly,owner,t,b} of parts){
      const first=Math.max(0,Math.ceil((t-z)/step-.5)),end=Math.min(384,Math.ceil((b-z)/step-.5))
      // Packed faces are convex. Intersect the sample row with each
      // directed half-plane, excluding shared edges within rounding.
      scan:for(let j=first;j<end;j++){
        const v=z+(j+.5)*step
        let left=x,right=x+span,p=poly.at(-1)
        for(const q of poly){
          const dy=q[1]-p[1]
          if(dy){
            const cut=p[0]+(q[0]-p[0])*(v-p[1])/dy
            if(dy>0)right=Math.min(right,cut)
            else left=Math.max(left,cut)
          }
          p=q
        }
        const stop=(right-x-1e-7)/step-.5
        for(let i=Math.ceil((left-x+1e-7)/step-.5);i<stop;i++){
          const u=x+(i+.5)*step
          if(!window.inside(u,v))continue
          const k=4*((j+64)*512+i+64)
          const channel=data[k]>(step===2?110:20)?data[k+1]:null
          const expected=channelAt(owner,u,v)
          result.samples++
          if(expected===channel)continue
          result.issues.push({layer:'texture',at:grid(u,v),step,street:owner.index,
            finish:materials[expected]??null,found:materials[channel]??null,profile:data[k],channel})
          break scan
        }
      }
    }
  }
}

// A missing face has no pixels of its own to test. Follow the source
// centre lines as well, including paths narrower than a distant texel.
// A junction, tram bed or explicit cutout can take precedence here.
function checkLines(window,result){
  for(const [street,[line,width]] of roads.entries()){
    if(!width||!overlaps(window,box(line)))continue
    let included=false
    run:for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],u=line[i][0]-x,v=line[i][1]-z
      if(!overlaps(window,box([line[i-1],line[i]])))continue
      const length=Math.hypot(u,v),count=Math.ceil(length/2)
      const dx=2e-6*v/length,dz=-2e-6*u/length
      for(let j=0;j<count;j++){
        const a=x+u*(j+.5)/count,b=z+v*(j+.5)/count
        if(!window.inside(a,b))continue
        included=true
        result.planSamples++
        // Both halves of the road round to micrometres. Match the
        // two-micrometre allowance used to pack their shared edge.
        if(!roadOwner(a,b)&&!roadOwner(a+dx,b+dz)&&!roadOwner(a-dx,b-dz)){
          result.issues.push({layer:'plan',street,at:grid(a,b),reason:'Missing surface on surveyed line'})
          break run
        }
      }
    }
    if(included)result.lines++
  }
}

// An open court need not have a centre line. Check its source polygon
// independently of triangulation, clipping and the texture painter.
function checkPatches(window,result){
  for(const [points,stone] of junctions){
    const ring=points.map(p=>world(...p)),bounds=box(ring)
    if(!overlaps(window,bounds))continue
    const loop=[ring.map((p,i)=>line(ring.at(i-1),p))]
    patch:for(let z=Math.floor(bounds.t*2)/2+.25;z<bounds.b;z+=.5){
      for(let x=Math.floor(bounds.l*2)/2+.25;x<bounds.r;x+=.5){
        if(!window.inside(x,z)||!contains(loop,[x,z]))continue
        result.patchSamples++
        const owner=roadOwner(x,z)
        // A deliberate hole or intervening tram bed can cut the apron.
        if(owner?.priority>5&&stone!==null||owner?.patch&&owner.stone===stone)continue
        result.issues.push({layer:'apron',at:grid(x,z),finish:stone,found:owner?.stone??null})
        break patch
      }
    }
  }
}

export function groundFinishes(bounds,visit=eachOutline){
  const window=windowFor(bounds)
  const result={lines:0,faces:0,planSamples:0,patchSamples:0,samples:0,issues:[],gaps:[]}
  const faces=[]
  for(const tile of roadTiles().values()){
    const {x,z}=tile
    if(x>window.r||z>window.b||x+roadSide<window.l||z+roadSide<window.t)continue
    for(const face of roadFaces(tile)){
      if(face.owner.priority<=1||face.owner.stone==='gravel')continue
      const limits=box(face.poly)
      if(overlaps(window,limits))faces.push({...face,...limits})
    }
  }
  result.faces=faces.length
  checkLines(window,result)
  checkPatches(window,result)
  if(visit)checkAprons(window,result,visit)
  for(const step of [.5,2])textures(faces,step,window,result)
  return result
}

// A footprint is independent evidence for the edge of a hard yard. Look
// outwards from the wall: the open strip must be continuous, and the
// same apron must meet it for at least 2 m. A setback could be deliberate,
// so report the inference separately from a proven packing mismatch.
function checkAprons(window,result,visit){
  const plots=[],walls=spatialIndex(8),radius=2.25
  const sites=[]
  for(const [points,stone] of junctions){
    if(!stone)continue
    const {l,t,r,b}=box(points.map(p=>world(...p)))
    const site={l:l-radius,t:t-radius,r:r+radius,b:b+radius}
    if(overlaps(window,site))sites.push(site)
  }
  if(!sites.length)return
  function occupy(polygon,building){
    const bounds=box(polygon)
    if(!sites.some(site=>overlaps(site,bounds)))return
    // Compiled outlines lend the same corner array to the next callback.
    const points=polygon.filter(([x,z],i)=>Math.hypot(x-polygon.at(i-1)[0],z-polygon.at(i-1)[1])>1e-8)
      .map(([x,z])=>[x,z])
    if(points.length<3)return
    if(building)plots.push(points)
    walls.add([points.map((p,i)=>line(points.at(i-1),p))],bounds.l,bounds.t,bounds.r,bounds.b)
  }
  visit(polygon=>occupy(polygon,true))
  if(!plots.length)return
  // A kerb and a shop wall often enclose a separate strip of flags.
  // Follow every traced joint so that setbacks survive at fan corners.
  for(const [,,,sections] of roads)sections?.forEach(({pavements},i)=>{
    if(!pavements)return
    for(const {points,first} of Object.values(pavements)){
      if(first!==i)continue
      for(let j=1;j<points.length;j++){
        const [a,b]=points[j-1],[u,v]=points[j]
        occupy([a,b,v,u].map(p=>world(...p)),false)
      }
    }
  })
  const occupied=p=>walls.at(...p)?.some(loop=>contains(loop,p))
  const surfaces=spatialIndex(8)
  for(const tile of roadTiles().values()){
    const {x:l,z:t}=tile
    if(!sites.some(site=>overlaps(site,{l,t,r:l+roadSide,b:t+roadSide})))continue
    for(const face of roadFaces(tile)){
      const {l,t,r,b}=box(face.poly)
      surfaces.add(face,l,t,r,b)
    }
  }
  const hit=([x,z])=>roadOwner(x,z,surfaces.at(x,z)??[])
  for(const points of plots){
    let area=0,a=points.at(-1)
    for(const p of points){area+=a[0]*p[1]-p[0]*a[1];a=p}
    const side=Math.sign(area)
    if(!side)continue
    for(const [i,[x,z]] of points.entries()){
      const [u,v]=points[(i+1)%points.length],length=Math.hypot(u-x,v-z)
      if(length<2)continue
      const c=(u-x)/length,t=(v-z)/length
      const at=(d,h)=>[x+d*c+side*h*t,z+d*t-side*h*c]
      let start,previous,prior
      for(let d=.125;d<length;d+=.25){
        const lip=at(d,.04)
        if(!window.inside(...lip)||hit(lip)||occupied(lip)){
          start=undefined
          continue
        }
        let owner,depth
        for(depth=.25;depth<=radius;depth+=.25){
          const p=at(d,depth)
          if(occupied(p))break
          owner=hit(p)
          if(owner)break
        }
        if(!owner?.patch||!owner.stone){
          start=undefined
          continue
        }
        if(start===undefined||previous!==owner||Math.abs(depth-prior)>.25)start=d
        previous=owner
        prior=depth
        if(d-start>=1.75){
          result.gaps.push({at:grid(...at((start+d)/2,.04)),nearby:owner.stone,
            distance:depth,reason:'Uncovered strip between a building and a paved apron'})
          break
        }
      }
    }
  }
}
