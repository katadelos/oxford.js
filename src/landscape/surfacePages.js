// Physical surfaces are the handoff to the native and WebAssembly mesh
// builders. A page owns either a sparse terrain refinement or connected
// cross-sections. The latter can fold over or run vertically under a lip.
import {world,grid} from '../survey/southRoads.js'
import {bankVertex,shoreAt,towDistance,perMetre} from '../water/bankSurface.js'
import {retained,retainedRows} from '../water/retainedBanks.js'
import {heightAt,carriagewayHeight,terrainRevision} from './terrain.js'
import {bankRows,reachesV2} from './v2/channel.js'

export const bankSide=24
const n=bankSide*perMetre,width=n+1,stride=n+3
function packet(kind,count,size,x,z){
  const recipe=new Uint8Array(24+size)
  new Uint32Array(recipe.buffer,0,2).set([kind,count])
  new Float64Array(recipe.buffer,8,2).set([x,z])
  return recipe
}
function bounds(x,y,z){
  // The largest pitched stone is 147 mm long. Allow for tilt, thickness
  // and the buried ring at the steepest admissible slope.
  return [x-.3,y-.5,z-.3,x+.3,y+.5,z+.3]
}
function extend(box,x,y,z){
  box[0]=Math.min(box[0],x-.3);box[1]=Math.min(box[1],y-.5);box[2]=Math.min(box[2],z-.3)
  box[3]=Math.max(box[3],x+.3);box[4]=Math.max(box[4],y+.5);box[5]=Math.max(box[5],z+.3)
}

// A break separates channels at a confluence, or the two sides of a
// retaining wall corner. Never interpolate a normal or a tread over it.
function sections(bands){
  const rows=[]
  let origin,box,bytes=0
  for(const [side,profile] of bands){
    for(let a=0;a<profile.length;){
      if(!profile[a]){a++;continue}
      let b=a+1
      while(profile[b])b++
      if(b-a>1){
        const ends=[0,...profile[a].breaks??[],profile[a].points.length]
        for(let k=1;k<ends.length;k++){
          if(rows.length){rows.push(null);bytes+=4}
          for(let j=a;j<b;j++){
            const row=profile[j]
            if(row.points.length!==ends.at(-1))throw Error('River section changed width without a break')
            const points=row.points.slice(ends[k-1],ends[k])
            rows.push({side,points,station:row.station,y:row.y})
            bytes+=12+points.length*24
          }
        }
      }
      a=b
    }
  }
  if(!rows.length)return
  origin=world(...rows[0].points[0])
  const [x,z]=origin,recipe=packet(2,rows.length,bytes,x,z)
  const f=new Float32Array(recipe.buffer),i=new Int32Array(recipe.buffer)
  let p=6
  for(const row of rows){
    if(!row){p++;continue}
    i[p++]=row.side*row.points.length
    f[p++]=row.y;f[p++]=row.station
    for(const [a,b,h,d,g,turf] of row.points){
      const [X,Z]=world(a,b)
      if(!box)box=bounds(X,h,Z)
      else extend(box,X,h,Z)
      f[p++]=X-x;f[p++]=Z-z;f[p++]=h;f[p++]=d;f[p++]=g;f[p++]=turf
    }
  }
  return {x,z,bounds:box,recipe}
}

// Each section can be requested independently, including before the
// first frame and in an offline survey with no active camera.
export function* sectionSites(){
  for(const reach of reachesV2)for(const segment of reach.segments){
    const {s,e,length}=segment
    const [x,z]=world((s.a+e.a)*.5,(s.b+e.b)*.5)
    yield {x,z,r:length*.5+Math.max(s.width,e.width)*.5+8,
      build:()=>sections([[-1,bankRows(segment,-1)],[1,bankRows(segment,1)]])}
  }
  for(const edge of retained){
    const rows=retainedRows(edge,heightAt,terrainRevision)
    for(let i=0;i<rows.length-1;i+=24){
      const mid=rows[Math.min(i+12,rows.length-1)]
      const [x,z]=world(mid.x,mid.z)
      yield {x,z,r:14+edge.span,graded:true,
        build:()=>sections([[edge.side,retainedRows(edge,heightAt,terrainRevision).slice(i,i+25)]])}
    }
  }
}

export function cuts(x,z){
  const out=[]
  for(let j=0;j<bankSide;j+=4)for(let i=0;i<bankSide;i+=4){
    const [a,b]=grid(x+i+2,z+j+2),near=shoreAt(a,b)
    if(near&&near.distance>=-4.5||towDistance(a,b)<5.53)out.push(i*perMetre,j*perMetre)
  }
  return out
}
const byte=x=>Math.round(255*Math.min(1,Math.max(0,x)))
function smooth(x){
  const t=Math.min(1,Math.max(0,x))
  return t*t*(3-2*t)
}

// An irregular confluence refines just its wet cells. Store the section
// samples once, in lattice order. The two face bits assign ownership
// independently at a crossing and at the edge of a towpath.
export function gridPage(x,z,cells){
  if(!cells.length)return
  const points=new Array(stride*stride),active=new Array(width*width)
  let count=0,box
  function sample(i,j){
    const key=(j+1)*stride+i+1
    return points[key]??={i,j,...bankVertex(x+i/perMetre,z+j/perMetre,heightAt,carriagewayHeight),flags:0}
  }
  function add(p,section){
    const k=p.i+p.j*width
    if(active[k])return
    p.bank??=section
    active[k]=p
    count++
  }
  for(let k=0;k<cells.length;k+=2){
    const u=cells[k],v=cells[k+1]
    for(let j=v;j<v+4*perMetre;j++)for(let i=u;i<u+4*perMetre;i++){
      const a=sample(i,j),b=sample(i+1,j),c=sample(i,j+1),d=sample(i+1,j+1)
      if(a.exposed||b.exposed||c.exposed){
        a.flags|=4
        const other=a.bank??c.bank??b.bank
        add(a,other);add(c,other);add(b,other)
      }
      if(b.exposed||c.exposed||d.exposed){
        a.flags|=8
        const other=b.bank??c.bank??d.bank
        add(a,other);add(b,other);add(c,other);add(d,other)
      }
    }
  }
  if(!count)return
  const recipe=packet(1,count,count*20,x,z)
  const f=new Float32Array(recipe.buffer),u=new Uint16Array(recipe.buffer)
  let offset=24
  for(let slot=0;slot<active.length;slot++){
    const p=active[slot]
    if(!p)continue
    const {i,j,h,bank,flags,exposed}=p
    const {water,gravel,tread,firm,turf:edge,root=0,apron=0,pitch=0}=bank
    const X=x+i/perMetre,Z=z+j/perMetre
    const dx=sample(i-1,j).h-sample(i+1,j).h,dz=sample(i,j-1).h-sample(i,j+1).h
    const run=2/perMetre*(1+1.6*root),inv=127/Math.hypot(dx,run,dz)
    const seam=.58*Math.sin(X*2.1+Z*.83)+.42*Math.cos(X*3.2-Z*4.1)
    const rise=h-water
    const turf=edge??(firm?0:smooth((rise+.085*seam-.17)/.24)*(1-gravel*.52))
    u[offset>>1]=slot
    recipe[offset+2]=flags|+exposed|(firm?2:0)
    recipe[offset+3]=byte(pitch)
    f[(offset+4)>>2]=h;f[(offset+8)>>2]=rise
    recipe[offset+12]=byte(gravel);recipe[offset+13]=byte(tread)
    recipe[offset+14]=byte(turf);recipe[offset+15]=byte(root);recipe[offset+16]=byte(apron)
    recipe[offset+17]=Math.round(dx*inv);recipe[offset+18]=Math.round(run*inv);recipe[offset+19]=Math.round(dz*inv)
    if(!box)box=bounds(X,h,Z)
    else extend(box,X,h,Z)
    offset+=20
  }
  return {x,z,bounds:box,recipe}
}

// Enumerate terrain pages touched by a water face, plus the dry shoulder
// and towpath. Run only in the native projection; web queries its window.
export async function* landscapePages(scene,material){
  const {surfaceEngine,loadLandscape}=await import('./surfaceEngine.js')
  const engine=surfaceEngine((await WebAssembly.instantiate(await loadLandscape())).exports)
  function* measured(page){
    if(page)yield {...page,...engine.measure(page.recipe)}
  }
  for(const p of sectionSites())yield* measured(p.build())
  const keys=new Set()
  for(const mesh of scene.children){
    if(mesh.material!==material||mesh.geometry.attributes.color)continue
    const {position:p}=mesh.geometry.attributes,ids=mesh.geometry.index.array
    for(let j=0;j<ids.length;j+=3){
      const a=ids[j],b=ids[j+1],c=ids[j+2]
      const left=Math.floor((Math.min(p.getX(a),p.getX(b),p.getX(c))-12)/bankSide)
      const east=Math.floor((Math.max(p.getX(a),p.getX(b),p.getX(c))+12)/bankSide)
      const top=Math.floor((Math.min(p.getZ(a),p.getZ(b),p.getZ(c))-12)/bankSide)
      const south=Math.floor((Math.max(p.getZ(a),p.getZ(b),p.getZ(c))+12)/bankSide)
      for(let j=top;j<=south;j++)for(let i=left;i<=east;i++)keys.add(i+65536*j)
    }
  }
  for(const key of keys){
    const j=Math.round(key/65536),x=(key-65536*j)*bankSide,z=j*bankSide
    yield* measured(gridPage(x,z,cuts(x,z)))
  }
}
