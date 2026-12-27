import {indexedSurface} from '../../core/indexedSurface.js'
import * as T from 'three'
import {random} from './wood.js'

// Survey x runs from -5.4 to +5.4 m. The caller fits the section to the
// grade. All levels use the same bearing, full width and opening planes.
const end=5.4,span=2*end,sides=[-1,1]

// Keep the arrises sharp. Share corners across the diagonal of a face,
// not across the change of normal at a bed, cheek or coping.
function section(){
  const positions=[],colours=[],indices=[],colour=new T.Color()
  function vertex(p,tint,light){
    const index=positions.length/3
    colour.setHex(tint).multiplyScalar(light)
    positions.push(...p)
    colours.push(colour.r,colour.g,colour.b)
    return index
  }
  function face(tint,points,light=1){
    const first=positions.length/3
    for(const p of points)vertex(p,tint,light)
    for(let i=2;i<points.length;i++)indices.push(first,first+i-1,first+i)
  }
  function finish(){
    const shape=new T.BufferGeometry()
    shape.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    shape.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    shape.setIndex(indices)
    indexedSurface(shape)
    return shape
  }
  return {face,finish,vertex,indices}
}

// Fulbrook, Pytts Farm (POX0118238, 1906). Rough upright copes stand
// well clear of the bed on both sides of the double gate. Compare the
// low continuous coping by the school (POX0164834, 15 May 1906).
// Burford OS 25-inch, 149–152 above the quarry, gives the lines only.
// Batter, bond, bed heights and choice of mortar are interpretations.
const ledge=[0xb6a88d,0xa29983,0xc2b69e,0xb9a98a,0xaba694,0xc2b090]
function wall(face,variant,detail,yard){
  const near=detail==='near',far=detail==='horizon'
  const bed=yard?.913:.828,foot=yard?.443:.485,neck=yard?.422:.318
  const drip=yard?.5:.378,lip=yard?.952:.947
  const shadow=yard?0x9a907e:0x665b49
  const stone=yard?0xb6a68a:0xaf9f83
  const width=y=>foot-(foot-neck)*Math.max(0,y)/bed
  // A single battered heart under both leaves. In the middle distance
  // keep the little dark ledge under the projecting copes and the roof
  // of the wall, including the two slopes visible in a high view.
  const inset=near?.026:0,stop=near?end-.014:end
  const body=(x,side)=>[[x,-.18,(foot-inset)*side],[x,bed,(neck-inset)*side]]
  for(const side of sides){
    const l=body(-stop,side),r=body(stop,side)
    face(near?shadow:stone,[l[0],r[0],r[1],l[1]])
  }
  for(const s of sides){
    const a=body(s*stop,-1),b=body(s*stop,1)
    face(near?shadow:stone,[a[0],a[1],b[1],b[0]])
  }
  if(!near){
    const stations=far?[0,0]:[0,.73,-.7,.3,.99,-.63,0]
    let previous
    for(let i=0;i<stations.length;i++){
      const x=span*i/(stations.length-1)-end,rise=stations[i]*(yard?.008:.035)
      const cut=[[x,bed,-drip],[x,(far?1:lip)+rise,.018-drip]]
      if(!far)cut.push([x,1+rise,0])
      cut.push([x,(far?1:lip)+rise,drip-.018],[x,bed,drip])
      if(previous)for(let j=1;j<cut.length;j++){
        face(0xbeaf92,[previous[j-1],cut[j-1],cut[j],previous[j]])
      }
      if(i===0||i===stations.length-1)face(0xb5a68a,cut)
      previous=cut
    }
    for(const s of sides)face(shadow,[[-end,bed,s*neck],[-end,bed,s*drip],[end,bed,s*drip],[end,bed,s*neck]])
    return
  }

  const rand=random(yard?7917:5329)
  // Each bed wanders as one. Set longer bond stones through the lower
  // courses and interlock the two cheeks at an opening, alternating a
  // header and a stretcher. Keep the stop flush with the post.
  const beds=yard?[-.18,.057,.183,.297,.404,.511,.63,.718,.823,bed]
    :[-.18,.066,.216,.351,.477,.577,.677,.751,bed]
  function level(x,j){
    if(j===0||j===beds.length-1)return beds[j]
    const swell=Math.sin((x+end)*Math.PI/span)
    return beds[j]+swell*(yard?.004:.02)*(Math.sin(2*x+j)+Math.sin(x*2.83))
  }
  for(let j=1;j<beds.length;j++){
    const high=beds[j],header=j%2
    const pitch=yard?.382:.49-.021*j
    const joint=yard?.005:.0055
    const left=-end+(variant&1?(header?.29:.57):0)
    const right=end-(variant&2?(header?.57:.29):0)
    for(const k of sides){
      let x=left,lean=0
      while(x<right){
        const u=x+pitch*(.57+.9*rand())
        const r=right-u<.17?right:u
        const tilt=r===right?0:(rand()-.5)*(yard?.029:.104)
        const z=(yard?.008:.022)*(rand()-.5)
        const point=(s,i,dx,dy)=>{
          const batter=yard?z:z+.018*(rand()-.5)
          return [s+dx,level(s,i)+dy,k*Math.min(.5,width(beds[i])+batter)]
        }
        const a=point(x,j-1,joint,joint),b=point(r,j-1,-joint,joint)
        const c=point(r,j,tilt-joint,-joint),d=point(x,j,lean+joint,-joint)
        const rock=ledge[Math.floor(rand()*ledge.length)]
        const light=(yard?.91:.835)+.135*high+.12*rand()
        if(!yard&&r-x>.31&&j>1&&j<6&&rand()<.23){
          // A thin pinning between the long ledges takes up the slope
          // in the next bed. Its exposed edge narrows under the stone.
          const p=a.map((u,i)=>u+.56*(d[i]-u)),q=b.map((u,i)=>u+.79*(c[i]-u))
          face(rock,[a,b,q,p],light)
          p[1]+=.011
          q[1]+=.008
          face(ledge[j],[p,q,c,d],light*.86)
        }else if(!yard&&r-x>.34&&rand()<.33){
          // A broken upper corner exposes the recess behind this face.
          const p=[c[0]-.049,c[1],c[2]],q=[c[0],c[1]-.027,c[2]]
          face(rock,[a,b,q,p,d],light)
          face(rock,[q,[c[0],c[1],c[2]-.021*k],p],light*.85)
        }else face(rock,[a,b,c,d],light)
        x=r
        lean=tilt
      }
    }
    for(const s of sides){
      const x=s*end,u=s<0?left:right
      const rock=ledge[(j*2+1)%ledge.length]
      const proud=x===u?0:.014
      const p=(s,i,k,dy)=>[s,level(s,i)+dy,k*(width(beds[i])+proud)]
      if(x!==u)for(const k of sides)face(rock,[
        p(x,j-1,k,joint),p(u+s*joint,j-1,k,joint),p(u+s*joint,j,k,-joint),p(x,j,k,-joint)
      ])
      face(rock,[p(x,j-1,-1,joint),p(x,j-1,1,joint),p(x,j,1,-joint),p(x,j,-1,-joint)])
    }
  }
  // The copes straddle both leaves. Their rake is common to the two
  // sides of a joint. Lay flat weathered slabs over the yard instead.
  const count=yard?19:54,seat=bed-.013
  face(shadow,[[-end,seat,-drip],[end,seat,-drip],[end,seat,drip],[-end,seat,drip]])
  let x=-end,lean=0
  for(let i=1;i<=count;i++){
    const cheek=(i===1&&(variant&1))||(i===count&&(variant&2))
    const u=i===count?end:-end+span*i/count+(rand()-.5)*(yard?.16:.109)
    const tilt=i===count?0:yard?.009*(rand()-.5):.038*Math.sin(i*.41)+.058*(rand()-.5)
    const top=1+(rand()-.47)*(yard?.012:.132)+(cheek?.018:0)
    const eave=top-(1-lip),z=drip-(yard?.012:.05)*rand()
    const rock=ledge[Math.floor(rand()*ledge.length)]
    const ridge=yard?0:(rand()-.5)*.41
    const wedge=yard?0:(.5-rand())*.069
    const cut=(x,t)=>{
      const rake=yard?0:(rand()-.5)*.045
      return [[x,seat,-drip],[x+t,eave+wedge+rake,-z],[x+t,top+rake,ridge],
        [x+t,eave-wedge+rake,z],[x,seat,drip]]
    }
    const a=cut(x,lean),b=cut(u,tilt)
    for(let k=1;k<a.length;k++)face(rock,[a[k-1],b[k-1],b[k],a[k]])
    face(rock,a,.81)
    face(rock,b,.81)
    x=u
    lean=tilt
  }
}

function fence(face,detail){
  const far=detail==='horizon',near=detail==='near'
  // Half a post at each splice. Rails lie on the stock side, fitting
  // against the unsawn face. Their tops stay visible from the hill.
  for(let i=0;i<=4;i++){
    const x=-end+i*span/4,a=Math.max(-end,x-.061),b=Math.min(end,x+.061)
    const h=i%2?.978:1
    const side=z=>[[a,-.18,z],[b,-.18,z],[b,h-z*.041,z],[a,h-z*.041,z]]
    if(far){
      face(0x73614c,side(0))
      if(i===0||i===4)face(0x73614c,[[x,0,-.35],[x,0,.35],[x,h,.35],[x,h,-.35]])
    }else{
      const l=side(-.34),r=side(.23)
      face(0x786650,l)
      face(0x81705a,r)
      face(0xb19877,[l[2],l[3],r[3],r[2]])
      for(const j of [0,1])face(0x776049,[l[j],r[j],r[3-j],l[3-j]])
    }
  }
  // One split rail between successive posts, with the butt joint on
  // timber. Merge the four lengths when the seam becomes too small.
  const pieces=near?4:1
  for(const y of [.396,.811])for(let i=0;i<pieces;i++){
    const rail=x=>[[x,y-.036,.22],[x,y-.036,.49],[x,y+.036,.49],[x,y+.036,.22]]
    const a=rail(span*i/pieces-end+(i?.006:0)),b=rail(span*(i+1)/pieces-end-(i===pieces-1?0:.006))
    for(const k of far?[1,2]:[0,1,2,3]){
      const j=(k+1)%4
      face(k===2?0x9f8968:0x8c7759,[a[k],b[k],b[j],a[j]],i%2?.905:1)
    }
    if(!far){
      face(0xa39170,a)
      face(0xa39170,b)
    }
  }
}

function earth({face,vertex,indices},detail,ditch,ends){
  // Leave the wet slot on the terrain between the spoil lips. A bank
  // beneath a quickset has a shaded centre and a longer rough shoulder.
  const near=detail==='near',far=detail==='horizon'
  const n=near?15:far?1:4
  const profiles=ditch?sides.map(k=>[
    [k*.082,-.4,0x625735],[k*.153,.53,0x655633],[k*.216,1,0x798248],
    [k*.325,.81,0x82894b],[k*.5,-1.15,0x707838]
  ]):[[
    [-.5,-.67,0x81894b],[-.33,.51,0x717c3d],[-.2,.76,0x61582f],
    [0,.8,0x675933],[.16,.88,0x747942],[.32,.61,0x818948],[.5,-.67,0x7b8043]
  ]]
  for(const profile of profiles){
    if(far&&ditch)profile.splice(1,1)
    const rand=random(profile[0][0]<0?8327:156)
    // At a gate the bank wears back into the cartway. Leave the feet
    // of the spoil in place and lower the crest into the verge.
    const stations=Array.from({length:n+1},(_,i)=>span*i/n-end)
    if(!far&&ends&1)stations.splice(1,0,.36-end)
    if(!far&&ends&2)stations.splice(-1,0,end-.36)
    for(const [i,x] of stations.entries()){
      const inside=i>0&&i<stations.length-1
      const rise=inside?.88+.18*rand():1
      const taper=far?1:Math.min(1,ends&1?(x+end)/.81:1,ends&2?(end-x)/.81:1)
      const row=profile.map(([z,y])=>[x,y>0?taper*rise*y-(1-taper)*.46:y,
        z+(inside&&y>0?.042*(rand()-.5):0)])
      if(!i&&taper)face(0x818948,row)
      // Shared sections keep the cut banks rounded and carry the wet
      // stain continuously up from the slot to the drier grass.
      for(let j=0;j<row.length;j++){
        const q=vertex(row[j],profile[j][2],near?.935+.12*rand():1),p=q-row.length
        if(i&&j)indices.push(p-1,q-1,q,p-1,q,p)
      }
      if(i===stations.length-1&&taper)face(0x818948,row)
    }
  }
}

export function fieldWall(kind,variant,detail){
  const shape=section(),{face,finish}=shape
  if(kind==='wall'||kind==='mortared')wall(face,variant,detail,kind==='mortared')
  else if(kind==='fence')fence(face,detail)
  else if(kind==='ditch'||kind==='bank')earth(shape,detail,kind==='ditch',variant)
  else throw Error('Unknown field boundary '+kind)
  return finish()
}
