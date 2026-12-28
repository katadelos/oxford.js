import * as T from 'three'
import {garden,gardenBearing} from '../../survey/botanicSurvey.js'
import {habitat} from './habitat.js'
import {grid,world,angle} from '../../survey/southRoads.js'

// Oxford University, Botanic Garden Conservation Plan p.16. Balfour's
// 1884–88 beds followed Bentham and Hooker. The family locations, kinds,
// colours and flowering windows below are choices, not an accession list.
// Family, habit, height, foliage tones, blooms, peak day, half season.
const orders=[
  ['Ranunculaceae','spire',1.18,[0x557237,0x648135],[0x66539c,0x736bbb,0xebdff0],177,42],
  ['Papaveraceae','cup',.61,[0x78916c,0x668358],[0xca4634,0xd88b3d,0xf4ddbc],169,48],
  ['Geraniaceae','crane',.43,[0x598044,0x6a8939],[0x9964ac,0xd574a4,0xa897da],169,55],
  ['Rosaceae','foam',.77,[0x47682f,0x719342],[0xffefd2,0xf0bcbd],187,34],
  ['Umbelliferae','umbel',.91,[0x658134,0x779655],[0xf2ecce,0xe3dc9f],179,40],
  ['Compositae','ray',.78,[0x526c3b,0x86915b],[0xe7b639,0xf4eddc,0xb881ad],212,66],
  ['Campanulaceae','bell',.63,[0x4f7635,0x748b38],[0x7964b0,0x7776bf,0xdfdbef],184,49],
  ['Scrophulariaceae','foxglove',1.12,[0x5f783f,0x607544],[0xbd6e9a,0xe1b1c3,0xeee0be],171,35],
  ['Labiatae','whorl',.55,[0x74884f,0x768d70],[0x675293,0x8365b0,0xc782ab],199,62],
  ['Iridaceae','sword',.81,[0x657c51,0x4f7055],[0x9288bd,0xe5cb55,0x795280],146,39],
  ['Gramineae','panicle',.78,[0x94a151,0x77894d],[0xc3aa71,0xd7c48a],217,73]
]

// Installed once with each district. Both detail levels carry the same
// accession sequence and draw on the same annual phase, including on a
// prebuilt visit. Scale the whole shoot about the root, never its flowers alone.
const dressed=new WeakSet()
export function dressCollection(mesh,current){
  if(dressed.has(mesh))return
  dressed.add(mesh)
  const {order,flower,kitchen}=mesh.userData.collection
  const peak=kitchen?204:orders[order][5]
  const m=mesh.instanceMatrix,c=mesh.instanceColor
  const ramp=T.MathUtils.smoothstep
  const growth=kitchen?.42+.58*current.growth:
    ramp(current.day,peak-108,peak-18)*(1-ramp(current.day,peak+54,peak+115))
  const russet=kitchen?0:ramp(current.day,peak+41,peak+94)
  const width=.5+.5*growth,height=.12+.88*growth
  let kept=0
  for(let i=0;i<mesh.count;i++){
    const start=i*m.itemSize,stride=m.itemSize/4
    const offset=start+3*stride
    const shift=13*Math.sin(m.array[offset]*17+m.array[offset+2]*31)
    if(flower&&Math.abs(current.day-peak+shift)>orders[order][6])continue
    const k=kept*m.itemSize
    if(k!==start)m.array.copyWithin(k,start,start+m.itemSize)
    for(let j=0;j<3;j++)for(let r=0;r<3;r++)m.array[k+j*stride+r]*=j===1?height:width
    c.setXYZ(kept,Math.min(1,c.getX(i)*(1+.62*russet)),c.getY(i)*(1-.35*russet),c.getZ(i)*(1-.53*russet))
    kept++
  }
  mesh.count=kept
  m.needsUpdate=c.needsUpdate=true
}

function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
const tau=2*Math.PI
const at=([x,y,z],a,r,h)=>[x+Math.cos(a)*r,y+h,z+Math.sin(a)*r]

// Vertices are relative to the plant's heel. Instance tint carries the
// variation between accessions, vertex tint the light inside each clump.
function batch(){
  const p=[],c=[],indices=[]
  function point(x,light){
    p.push(...x)
    c.push(light*.97,light,light*(.86+.13*light))
    return p.length/3-1
  }
  function strip(a,b,c,d){indices.push(a,b,c,c,b,d)}
  function finish(){
    const shape=new T.BufferGeometry()
    shape.setAttribute('position',new T.Float32BufferAttribute(p,3))
    shape.setAttribute('color',new T.Float32BufferAttribute(c,3))
    shape.setIndex(indices)
    shape.computeVertexNormals()
    return shape
  }
  return {point,strip,indices,finish}
}

function plantShape(kind,near){
  const green=batch(),colour=batch()
  const grass=kind==='panicle',sword=kind==='sword'||grass
  const broom=kind==='umbel'||kind==='foam'
  const palmate=kind==='crane'||kind==='spire'
  const lobed=broom||palmate||kind==='cup'
  const spike=kind==='spire'||kind==='whorl'||kind==='bell'||kind==='foxglove'
  const rand=random(505+kind.charCodeAt(0)*13+kind.length)
  function stem(a,b,r){
    // A triangular section through the pedicel, even on the nearly
    // horizontal hooks supporting the bells. The ridges carry the light.
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
    const span=Math.hypot(x,z),len=Math.hypot(span,y),turn=Math.atan2(z,x)
    const ring=(p,w,q)=>at(at(p,turn,w*Math.cos(q)*y/len,-w*Math.cos(q)*span/len),
      turn+Math.PI/2,w*Math.sin(q),0)
    const root=[],tip=[]
    for(let j=0;j<3;j++){
      const q=j*tau/3
      root.push(green.point(ring(a,r,q),.57+.12*j))
      if(near)tip.push(green.point(ring(b,r*.76,q),1.1+.1*j))
    }
    if(near)for(let j=0;j<3;j++)green.strip(root[j],root[(j+1)%3],tip[j],tip[(j+1)%3])
    else{
      const end=green.point(b,1.18)
      green.indices.push(root[0],root[1],end,root[1],root[2],end,root[2],root[0],end)
    }
  }
  // Width ordinates from sheath to tip. The poppy's incisions are
  // transverse, while a foxglove has one continuous scalloped blade.
  const profiles={
    cup:[.08,.38,.16,.73,.25,.89,.32,.82,.49,.68,0],
    sword:[.92,1,.93,.79,.54,.28,0],
    panicle:[.66,.92,.8,.64,.41,0],
    foxglove:[.12,.24,.53,.77,.9,1,.94,.75,.47,0],
    bell:[.11,.62,1,.91,.56,0],
    ray:[.17,.48,.57,.93,1,.79,0],
    whorl:[.15,.77,1,.84,.54,0],
    // Older rosette leaves have a broad heel. The more deeply
    // divided umbel leaflets narrow again behind the terminal lobe.
    foam:[.08,.81,.99,.79,.82,.47,0],
    umbel:[.06,.78,.36,.92,.41,.63,0],
    crane:[.09,.54,.94,.73,1,0],
    spire:[.08,.36,.81,.57,.76,0]
  }
  function blade(base,a,length,h,width,arching,profile,tone=1){
    const n=profile.length-1
    let last
    for(let j=0;j<=n;j++){
      const t=j/n,q=a+.12*Math.sin(4*a)*t
      const axis=at(base,q,length*t,h*t+arching*t*(1-t)*4)
      const side=q+1.57+t*.29
      const light=(.51+.64*t)*tone,span=profile[j]*width
      if(j===n){
        const v=green.point(axis,1.12*tone)
        for(let k=1;k<last.length;k++)green.indices.push(last[k-1],last[k],v)
        break
      }
      const twist=t*Math.sin(7*t+a)*.36
      const row=[green.point(at(axis,side,-span,span*(.25-twist)),light*.88)]
      if(near)row.push(green.point(axis,1.29*light))
      row.push(green.point(at(axis,side,span,span*(.26+twist)),light))
      if(j)for(let k=1;k<row.length;k++)green.strip(last[k-1],last[k],row[k-1],row[k])
      last=row
    }
  }
  // The three or five parts of a compound leaf need their own outline
  // but can share the same thin, slightly cupped section at the vein.
  function leaflet(root,a,length,h,width,light){
    blade(root,a,length,h,width,.014+.005*Math.sin(3*a),profiles[kind],light)
  }
  function leaf(base,a,length,h,width,arching){
    if(!near)return blade(base,a,length,h,width,arching,[sword?.86:.09,1,0])
    if(palmate){
      const knuckle=at(base,a,length*.56,h*.83)
      stem(base,knuckle,.0022)
      for(let j=-2;j<=2;j++){
        const b=a+.57*j,reach=length*(.48-.04*Math.abs(j))
        leaflet(knuckle,b,reach,h*(.21-.16*Math.abs(j)),.33*width,1-.08*Math.abs(j))
      }
    }else if(broom){
      const rachis=at(base,a,length*.69,h*.94)
      stem(base,rachis,.0021)
      for(const side of [-1,1]){
        const root=at(base,a,length*.42,h*.57)
        const b=a+side*1.16
        leaflet(root,b,width*.97,-.012,width*.37,.87)
      }
      leaflet(rachis,a,length*.4,h*.14,width*.44,1.06)
    }else blade(base,a,length,h,width,arching,profiles[kind])
  }
  function bud(p,r,turn){
    const top=green.point(at(p,turn,r*.49,r*1.96),1.44)
    const root=green.point(p,.63)
    const ring=[0,1,2].map(j=>green.point(at(p,turn+j*tau/3,r,r*.92),1.27))
    for(let j=0;j<3;j++){
      const l=ring[j],r=ring[(j+1)%3]
      green.indices.push(root,l,r,r,l,top)
    }
  }
  function floret(base,r,reach,rise,turn,count,tube=false){
    // The small raceme flowers lean away from their axis. Carry the
    // actual attachment through the throat before opening the petals.
    const rim=at(base,turn,reach,rise)
    const origin=colour.point(base,.53)
    const n=near?count:4
    const a=Math.hypot(reach,rise)||1
    const ring=(q,w,angle)=>{
      const offset=Math.cos(angle)*w
      return at(at(q,turn+Math.PI/2,Math.sin(angle)*w,reach/a*offset),turn,-rise/a*offset,0)
    }
    for(let i=0;i<n;i++){
      const t=i*tau/n
      const left=colour.point(ring(rim,r*.92,t-tau*.49/n),1.14)
      const right=colour.point(ring(rim,r,t+tau*.49/n),1.2)
      if(near&&tube){
        const throat=at(base,turn,reach*.37,rise*.37)
        const l=colour.point(ring(throat,r*.7,t-tau*.49/n),.83)
        const h=colour.point(ring(throat,r*.73,t+tau*.49/n),.92)
        colour.indices.push(origin,l,h)
        colour.strip(l,h,left,right)
      }else colour.indices.push(origin,left,right)
      if(near&&!broom){
        const lip=colour.point(ring(at(rim,turn,reach*.15,rise*.12),r*1.19,t),1.36)
        colour.indices.push(left,lip,right)
      }
    }
  }
  function corolla(p,a,r){
    const poppy=kind==='cup',iris=kind==='sword'
    const petals=poppy?4:iris?3:kind==='ray'?13:5
    // The broad paired petals of the poppy close around the capsule.
    // Iris standards rise between three long, outward-curving falls.
    const hub=colour.point(p,.68)
    const layers=iris?2:1
    for(let k=0;k<layers;k++)for(let j=0;j<petals;j++){
      const b=a+tau*(j+.5*k)/petals
      const rise=poppy?(.81+.17*(j%2)):iris?(k?1.21:-.58):.29
      const spread=poppy?.75:iris?.43:kind==='ray'?.103:.49
      const offset=iris&&k?.43:1
      const mid=at(p,b,r*.59*offset,r*(.27+rise*.29))
      const tip=at(p,b,r*offset,r*rise)
      const left=colour.point(at(mid,b+1.57,-r*spread,.09*r),.91)
      const right=colour.point(at(mid,b+1.57,r*spread,.16*r),1.14)
      const lip=colour.point(tip,1.21)
      colour.indices.push(hub,left,right,left,lip,right)
      if(near&&kind!=='ray'){
        const l=colour.point(at(tip,b+1.57,-r*spread*.64,.07*r),1.16)
        const h=colour.point(at(tip,b+1.57,r*spread*.64,.11*r),1.04)
        colour.indices.push(left,l,lip,lip,h,right)
      }
    }
    if(poppy)bud(p,.012,a)
    else if(!iris)floret(p,.013,.002,.013,a,7)
  }
  // The mature basal rosette and the seed-bearing stems share the same
  // rootstock. A different leaf habit changes the whole silhouette.
  const basal=grass?17:sword?11:kind==='crane'?13:9
  for(let i=0;i<basal;i++){
    const a=i*2.4+.26*rand(),t=i/basal
    const base=at([0,-.025,0],a,.047*rand(),0)
    const spread=.1+.19*rand()
    if(!near&&i%2)continue
    const w=grass?.008:sword?.019:lobed?.083:.05
    const length=sword?spread*(1.47-t):spread
    const height=sword?.11+.76*t:.12+.3*t
    leaf(base,a,length,height,w*(near?1:lobed?.98:1.69),sword?.31*(1-t):.13-.08*t)
  }
  const shoots=kind==='crane'||grass?5:spike?2:3
  for(let i=0;i<shoots;i++){
    const a=i*2.4+.17
    const offset=i/shoots
    const base=at([0,.001,0],a,.045,.0)
    if(!near&&i>1)continue
    // A slight elbow below the head. Petioles take their origins from
    // the same two bends, and the flower remains at its distant station.
    const end=broom?.83:1,heel=at(base,a,0,-.03)
    const bow=.023*Math.cos(a*3.6+kind.length)
    const axis=s=>at(base,a,(.023+.17*offset)*s,.01+(.98-.34*offset)*s)
    const joints=near?[heel,at(axis(end/3),a+1.57,bow,0),
      at(axis(2*end/3),a+1.57,.68*bow,0),axis(end)]:[heel,axis(end)]
    const t=s=>{
      if(!near||s>=end)return axis(s)
      const u=3*s/end,k=Math.min(2,Math.floor(u))
      return joints[k].map((v,j)=>v+(joints[k+1][j]-v)*(u-k))
    }
    for(let j=1;j<joints.length;j++)stem(joints[j-1],joints[j],near?.00635-.00055*j:.009)
    if(near&&spike)bud(t(1),.009,a)
    if(!sword)for(let j=0;j<(near?6:2);j++){
      const u=.18+j*(near?.092:.27)
      const width=(lobed?.062:.037)*(1-.5*u)
      leaf(t(u),a+j*(kind==='whorl'?Math.PI:2.4),.19-.09*u,.082,width*(near?1:lobed?1.11:1.72),.036)
    }
    if(spike){
      const count=near?(kind==='whorl'?20:11):5
      for(let j=0;j<count;j++){
        const orientation=kind==='foxglove'?a+.87*Math.sin(j*2.4):a+j*2.4,stage=j/count
        const u=kind==='whorl'?Math.floor(j/(near?4:1))*.2:stage
        const h=.62+.38*u
        const size=(kind==='whorl'?.017:.026)*(1-.38*stage)*(near?1:1.59)
        const base=t(h)
        if(kind==='foxglove'){
          const hook=at(base,orientation,.029,.008)
          stem(base,hook,.003)
          floret(hook,size*.89,.034,-.058+.058*stage,orientation,5,true)
          if(near)bud(hook,.008,orientation)
        }else if(kind==='bell'){
          const arm=at(base,orientation,.066,.036)
          stem(base,arm,.003)
          floret(arm,size,.009,-.058,orientation,5,true)
        }else floret(base,size,.052-.02*stage,.036*stage,orientation,5)
      }
    }else if(grass){
      for(let j=0;j<(near?8:4);j++){
        const p=t(.7+.036*j),b=a+j*2.4
        const side=colour.point(at(p,b,.063,.098),.87)
        const end=colour.point(at(p,b,.09,.17),1.22)
        colour.indices.push(colour.point(p,.54),side,end)
      }
    }else if(broom){
      const n=near?10:4
      for(let j=0;j<n;j++){
        const b=a+j*2.4
        const lift=kind==='umbel'?.16-.015*j/n:.19-.084*j/n
        const arm=at(t(.83),b,.097*Math.sqrt(j/n),lift)
        stem(t(.83),arm,.0026)
        if(near){
          for(let k=0;k<3;k++){
            const turn=b+k*tau/3
            floret(arm,.011,.016,k===0?.015:.012,turn,5)
          }
        }else floret(arm,.031,.005,.019,b,6)
      }
    }else{
      const r=kind==='cup'?.052:kind==='crane'?.026:.042
      corolla(t(1),a,near?r:r*1.13)
    }
  }
  return {foliage:green.finish(),flower:colour.finish()}
}

// Rows of little pale tablets on both long edges are conspicuous in Minn
// POX0103510 and Taunt POX0093892. Neither plate resolves the inscriptions.
// A label belongs to a division, including one between plantings. A few
// earth gaps and the short front rank let the observer read the next row.
function divisions(s,bed,point,bearing,order){
  const {x,z,w,d,i}=bed
  const [,kind,height,greens,colours]=orders[order]
  const rand=random(1901+i*149)
  const pick=a=>a[Math.floor(rand()*a.length)]
  const samples=[]
  const n=Math.max(1,Math.round(w/1.43)),pitch=w/n
  const spread=kind==='panicle'?1.03:kind==='crane'?1.25:1.11
  const reach=kind==='panicle'||kind==='sword'?.48:.39
  for(let j=0;j<n;j++)for(const side of [-1,1]){
    const mid=x-w/2+(j+.5)*pitch
    const [mx,mz]=point(mid-side*pitch*.31,z+side*(d/2-.105))
    const yaw=-bearing+(side<0?Math.PI:0)
    s.box(mx,.128,mz,.032,.302,.022,{ornament:0x76664f},yaw)
    const [tx,tz]=point(mid-side*pitch*.31,z+side*(d/2-.083))
    s.box(tx,.202,tz,.116,.171,.015,{ornament:pick([0xdedac4,0xccc8ab,0xe2dfd1])},yaw,0,-.097)
    if(rand()<.035)continue
    const leaf=pick(greens),flower=pick(colours),size=.73+.37*rand()
    // Each division shares its exposure, but retains a distinct habit.
    const site=habitat(...grid(mx,mz))
    const vigour=site?.use==='bed'?.84+.16*site.fertility-.14*site.shade:1
    const bloom=(.19+.62*rand())*vigour
    const count=3+Math.floor(rand()*3)
    for(let k=0;k<count;k++){
      const outer=k%2
      const u=mid+((k%3-1)*.28+(rand()-.5)*.13)*pitch
      const v=z+side*d*((outer?.29:.095)+.083*(rand()-.5))
      const [px,pz]=point(u,v)
      const h=height*size*vigour*(.87+.3*rand())*(outer?.78:1)
      const margin=Math.min(w/2-Math.abs(u-x),d/2-Math.abs(v-z))
      const width=Math.min(spread*(.89+.23*rand()),margin/reach)
      const turn=tau*rand()
      const frame=new T.Matrix4().makeRotationFromEuler(new T.Euler(.073*Math.sin(7*turn),turn,.086*Math.cos(3*turn),'YXZ'))
      frame.scale(new T.Vector3(width,h,width))
      frame.setPosition(px,.011,pz)
      samples.push({frame,foliage:new T.Color(leaf).multiplyScalar(.81+rand()*.35),
        flower:rand()<bloom?new T.Color(flower).multiplyScalar(.81+rand()*.26):null})
    }
  }
  return samples
}

// The bed, not an individual shoot, owns the transition. All the beds
// with the same habit can still be batched by visiblePlants.
export function collections(s,beds,{point=(x,z)=>world(...garden(x,z)),bearing=gardenBearing+angle}={}){
  const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  material.defines={GROWTH:1,DECIDUOUS:1}
  const forms=new Map()
  for(const bed of beds){
    const order=bed.order??bed.i%orders.length
    const [family,kind]=orders[order]
    const samples=divisions(s,bed,point,bearing,order)
    if(!samples.length)continue
    const flowers=samples.filter(p=>p.flower)
    if(!forms.has(kind))forms.set(kind,[plantShape(kind,true),plantShape(kind,false)])
    const [cx,cz]=point(bed.x,bed.z),lod=new T.LOD()
    lod.position.set(cx,0,cz)
    for(const [level,shape] of forms.get(kind).entries()){
      const group=new T.Group()
      group.position.copy(lod.position).negate()
      lod.addLevel(group,level?21:0,.1)
      for(const part of ['foliage','flower']){
        const flower=part==='flower',plants=flower?flowers:samples
        if(!plants.length)continue
        const mesh=new T.InstancedMesh(shape[part],material,plants.length)
        mesh.name=family+' '+part
        mesh.userData={plant:true,maxRange:210,collection:{order,flower}}
        mesh.castShadow=mesh.receiveShadow=true
        plants.forEach((p,j)=>{
          mesh.setMatrixAt(j,p.frame)
          mesh.setColorAt(j,p[part])
        })
        mesh.computeBoundingSphere()
        mesh.boundingSphere.radius+=.18
        group.add(mesh)
      }
    }
    lod.addLevel(new T.Group(),210)
    s.add(lod)
  }
}
