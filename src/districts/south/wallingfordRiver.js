import {riverGardens} from './wallingfordPlanting.js'
import * as T from 'three'
import {placed} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {ironwork} from '../../architecture/railings.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {clock} from '../../architecture/clock.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {gableFace,crossGable} from '../../architecture/gable.js'
import {hip,hippedRange} from '../../architecture/hipped.js'
import {brickHead,run,face,stack,sides,gradedSill,pitch,wall} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {building} from '../../architecture/building.js'
import {landing,landingLevel,bridgeStair,stair,stairLevel} from './wallingfordLanding.js'
import {lamp} from '../central/pavement.js'
import {material,fabric} from '../../architecture/materials.js'
import {willow,broadleaf} from '../../landscape/trees.js'

const stone='#b7a78b',dress='#dacbad',flint='#766f64'
const width=8.2
// OS SU6089/6189, BM 160.0 and 155.9, assumed ~0.9 m above road. HE 1368917 and Taunt POX0119821
// (1890) for the five balustraded river openings. Flood arches as in
// POX0009749, spacing estimated from cutwaters and the toll house.
const stations=[[9956,17014,null],[9984,17024,-16.75],[10040,17043.8,-16.13],
  [10173,17090,-17.38],[10195,17099,null]]
const sections=stations.slice(1).map(([A,B,Y],i)=>{
  const [a,b,y]=stations[i],length=Math.hypot(A-a,B-b)
  return {a,b,c:(A-a)/length,s:(B-b)/length,length,
    level(x){
      const l=y??heightAt(...world(a,b))+.06,r=Y??heightAt(...world(A,B))+.06
      return l+(r-l)*x/length
    }}
})
// OS SU6089SE footbridge at the mouth of Lower Wharf. Span and
// direction from the banks, timber framing and rail sections inferred.
const foot=[9891.48,17545.6,9889.36,17557.2]
const span=Math.hypot(foot[2]-foot[0],foot[3]-foot[1])
const dx=(foot[2]-foot[0])/span,dz=(foot[3]-foot[1])/span
function wharfLevel(t){
  const north=heightAt(...world(foot[0],foot[1]))
  const south=heightAt(...world(foot[2],foot[3]))
  return north+(south-north)*t/span+.045+.67*Math.sin(Math.PI*t/span)
}
function quayBridge(){
  const f=site(0,0,foot[0],foot[1],Math.atan2(dz,dx)),timber='#695341'
  const level=t=>wharfLevel(t)-f.height
  for(let i=0;i<8;i++){
    const x=span*i/8,X=span*(i+1)/8,y=level(x),Y=level(X)
    const angle=Math.atan2(Y-y,X-x)
    f.box((x+X)/2,(y+Y)/2-.076,0,Math.hypot(X-x,Y-y)+.012,.152,1.98,'#917658',0,angle)
    for(const k of sides){
      const z=k*.92
      f.beam(x,y-.22,z,X,Y-.22,z,.21,timber)
      for(const h of [.52,1.03])f.beam(x,y+h,z,X,Y+h,z,.095,timber)
      f.obstacle((x+X)/2,z,X-x,.15)
    }
  }
  for(let i=0;i<=8;i++)for(const k of sides){
    const x=span*i/8
    f.box(x,level(x)+.39,k*.92,.125,1.54,.125,timber)
    if(i===2||i===6)f.box(x,level(x)-1.08,k*.92,.23,1.85,.23,'#463e35')
  }
  path([[9890.5,17509],[9891.72,17524],[9891.48,17545.6]],1.63)
  path([[9889.36,17557.2],[9887,17569],[9884,17591]],1.5)
}
export function wallingfordDeck(a,b){
  if(a>9887&&a<9893&&b>17544&&b<17559){
    const u=a-foot[0],v=b-foot[1],t=u*dx+v*dz
    if(t>=0&&t<=span&&Math.abs(v*dx-u*dz)<.92)return wharfLevel(t)
  }
  if(a>=9970&&a<=10017&&b>=16977&&b<=17020){
    const p=sections[0],u=a-p.a,v=b-p.b
    const deck=stairLevel(u*p.c+v*p.s,v*p.c-u*p.s,p.level)??landingLevel(a,b)
    if(deck!==null)return deck
  }
  if(a<9954||a>10197||b<17009||b>17104)return null
  for(const p of sections){
    const u=a-p.a,v=b-p.b,x=u*p.c+v*p.s
    if(x>=-.22&&x<=p.length+.22&&Math.abs(v*p.c-u*p.s)<=width/2)
      return p.level(x)+(Math.abs(v*p.c-u*p.s)>2.51?.078:0)
  }
  return null
}
// POX0119827 (1888), POX0119829 (1890) and POX0202284 (1911).
// Low cutwaters with stepped bands, a continuous string below the
// parapet and blocks of turned balusters separated by solid dies.
// Widths inferred between OS cutwater marks. The smaller arches
// on the town side have appreciably lower crowns.
function arcade(f,y,length,river){
  const w=width/2,base=y(length)-7
  const piers=river?[0,8.3,18.1,30.8,44.6,length]:
    [0,9.4,18.7,28.9,39.5,51.3,63.9,75,85.8,95.2,104.4,113.6,122.7,131.1,length]
  const mass=new T.Shape()
  mass.moveTo(0,base)
  const draw=mouldings(f),joint=new T.Color('#928672')
  const stones=['#c5b69c','#b9a98e','#ccbc9e'].map(t=>new T.Color(t))
  for(let i=1;i<piers.length;i++){
    const l=piers[i-1],r=piers[i],x=(l+r)/2
    const radius=(r-l)/2-(river?1.15:1.56)
    const rise=Math.min(river?3.64:2.79,radius*.84)
    const spring=y(x)-(river?4.98:4.57)
    const head=archPath(x,spring,radius,rise,false,river?16:10)
    mass.lineTo(x-radius,base)
    for(const p of head)mass.lineTo(...p)
    mass.lineTo(x+radius,base)
    for(const k of sides){
      const z=k*w,d=river?.54:.36
      let j=0
      section(head,[[0,z-k*.16],[0,z+k*.057],[d,z+k*.057],[d,z-k*.03]],(...p)=>{
        const n=Math.floor(j++/3)
        draw(stones[n%3],...p)
        if(j%3===2){
          const [a,b,,u]=p
          draw(joint,a,[a[0]+(b[0]-a[0])*.049,a[1]+(b[1]-a[1])*.049,a[2]+k*.005],
            [u[0]+(b[0]-a[0])*.049,u[1]+(b[1]-a[1])*.049,u[2]+k*.005],u)
        }
      })
      if(river)f.box(x,spring+rise+.32,z,.43,.64,.24,dress)
      if(!river&&i<=3)for(const off of [1.41,3.15])
        section(head,[[-.01,k*off-.18],[-.16,k*off-.18],[-.16,k*off+.18],[-.01,k*off+.18]],
          (...p)=>draw(stones[1],...p))
    }
  }
  mass.lineTo(length,base)
  mass.lineTo(length,y(length)-.35)
  mass.lineTo(0,y(0)-.35)
  mass.closePath()
  const vault=new T.InstancedMesh(new T.ExtrudeGeometry(mass,{depth:width,bevelEnabled:false})
    .translate(0,0,-w),fabric('ashlar',true),1)
  vault.setColorAt(0,new T.Color(stone))
  vault.computeBoundingSphere()
  vault.receiveShadow=vault.castShadow=true
  f.add(vault)
  // The southern face has patches of flint and stone chequerwork
  // along the flood arches (NHLE 1368917). Extent inferred.
  if(!river)for(const x of piers.slice(4,-1)){
    for(let j=0;j<4;j++)for(let i=-2;i<=2;i++)if((i+j)%2===0)
      f.box(x+i*.45,y(x)-.67-.43*j,w,.448,.427,.089,material('flint',flint))
  }
  for(const x of piers.slice(0,-1)){
    const top=y(x)-(river?3.05:2.26)
    for(const k of sides){
      const z=k*(w-.1),body=material(river?'ashlar':'flint',river?'#998c76':flint)
      f.box(x,(top+base)/2,z,1.76,top-base,1.76,body,Math.PI/4)
      for(const [dy,size] of [[-1.21,1.87],[-.55,1.92],[0,1.96],[.16,1.65],[.32,1.31],[.48,.89]])
        f.box(x,top+dy,z,size,.165,size,dy<0?stone:dress,Math.PI/4)
    }
  }
}
function crossing({a,b,c,s,length,level},index){
  const f=site(0,0,a,b,Math.atan2(s,c)),w=width/2
  const y=x=>level(x)-f.height,mid=y(length/2),angle=Math.atan2(y(length)-y(0),length)
  const l=length/Math.cos(angle),river=index===1
  f.box(length/2,mid-.22,0,l+.09,.44,width,'#aa9679',0,angle)
  if(index===0||index===3)f.box(length/2,mid-3,0,l+.06,5.54,width-.12,material('ashlar',stone),0,angle)
  else arcade(f,y,length,river)
  for(const side of sides){
    const z=(w-.23)*side
    const edge=(left,right)=>{
      const center=(left+right)/2,len=(right-left)/Math.cos(angle)
      f.obstacle(center,z,right-left,.46)
      f.box(center,y(center)+1.1,z,len+.045,.17,.56,dress,0,angle)
      f.box(center,y(center)+(river?-.05:.32),z,len+.04,river?.7:1.43,.46,material('ashlar',stone),0,angle)
      f.box(center,y(center)-.32,z,len+.04,.147,.71,dress,0,angle)
    }
    if(index===0&&side<0){
      edge(0,stair[0])
      edge(stair[1],length)
    }else if(index===2&&side<0){
      edge(0,30)
      edge(40,length)
    }else edge(0,length)
    f.box(length/2,mid+.035,z-side*.79,l+.06,.086,1.13,'#c4b69e',0,angle)
    if(!river)continue
    const bay=length/14
    for(let i=0;i<=14;i++){
      const x=bay*i
      f.box(x,y(x)+.67,z,.69,.81,.5,stone)
      f.box(x,y(x)+.98,z,.78,.11,.54,dress)
      if(i===14)break
      for(let j=0;j<10;j++){
        const u=x+.34+(j+.5)*(bay-.68)/10
        f.cyl(u,y(u)+.48,z,.129,.073,.37,dress,6)
        f.cyl(u,y(u)+.82,z,.061,.129,.32,dress,6)
        f.box(u,y(u)+.97,z,.193,.09,.194,dress)
      }
    }
    for(const x of [bay*3,bay*11]){
      const point=f.survey(x,z)
      lamp(point,level(x)+1.17-heightAt(...world(...point)))
    }
  }
  if(index===0)bridgeStair(f,level)
  if(index===2){
    // North-side toll house (removed c.1930). Carry the sill beyond
    // the parapet so the projecting toll window leaves the footway clear.
    const lodge=placed(f,35,-4.47,0,y(35))
    f.box(35,y(35)-.18,-4.27,10.1,.53,.82,stone,0,angle)
    lodge.w=10
    lodge.box(0,-2.72,-2.65,10,5.38,5.3,material('ashlar',stone))
    const {front,rear,left,right}=hippedRange({id:'wallingford/toll-house',period,source,
      inferred:'Roof, openings and toll window',depth:5.3,eaves:3.41,wall:plaster,roof:{rise:1.84,cover:slate}},lodge)
    front.door({id:'entry',x:1.15,width:1.1,height:2.25,paint:'#344034'})
    front.obstacle(-2,.31,2.86,.65)
    front.bay({id:'toll-window',x:-2,width:2.86,frontWidth:1.66,projection:.65,y:1.73,height:1.42,lights:2,columns:2,rows:3})
    for(const e of [left,right,rear])for(const x of e===rear?[-3,0,3]:[0])
      e.opening({id:'sash-'+x,x,y:1.74,width:1.23,height:1.52,kind:'sash',lights:3})
    stack(lodge,2,5.14,-2.65,2,brick)
  }
}

const period='1905',source='OS SU6089/6189 25-inch, Wallingford Bridge'
const ashlar=material('ashlar','#d2c2a3'),slate='#575c62',tile='#8d513c'
// HE 1182891 and CCT St Peter’s church plan (2023). OS shows the
// earlier square east end. Use Stephenson’s 1904 addition as in the
// undated tinted bridge postcard POX0626049. Roofs estimated against
// EA DSM, upper spire from the bridge photographs, not the raster tip.
function peterArch(f,path,z=0){
  const quad=mouldings(f),colour=new T.Color(dress)
  section(path,[[0,z],[0,z+.1],[.048,z+.15],[.17,z+.15],[.21,z+.1],[.21,z-.02]],
    (...p)=>quad(colour,...p))
}

function stPeter(){
  const nave=run(9918.3,17046.7,9933.7,17048.1)
  const spec={period,source:source+'; HE 1182891; CCT St Peter’s plan 2023; POX0119829, POX0064365, POX0626049',
    inferred:'Heights, tracery, rib profile and chancel projection'}
  const {front,rear}=streetRange({...spec,id:'wallingford/st-peter',depth:9.8,
    eaves:9.7,wall:ashlar,roof:{rise:1.65,cover:slate}},nave)
  for(const f of [front,rear]){
    for(const [y,h,d,m] of [[-.13,2.53,.27,flint],[1.21,.2,.39,ashlar],[1.36,.11,.45,dress],
      [9.16,.21,.44,ashlar],[9.34,.16,.55,dress],[9.78,.73,.36,ashlar],[10.2,.15,.48,dress]])
      f.course({y,height:h,depth:d,material:m})
    for(let i=0;i<4;i++){
      const x=(i-1.5)*3.76
      f.opening({id:'light-'+i,x,y:5.3,width:2.12,height:5.75,kind:'fan',rows:8,lights:4})
      peterArch(f,archPath(x,7.115,1.11,1.11,false,9))
      for(const k of sides)f.box(x+k*1.215,4.73,.055,.21,4.78,.18,ashlar)
      f.box(x,2.34,.084,2.76,.17,.36,dress)
      f.box(x,8.26,.135,.33,.42,.23,dress)
    }
  }
  const chancel=face(nave,nave.w/2+2.15,-1.4)
  chancel.w=4.3
  const choir=streetRange({...spec,id:'wallingford/st-peter-chancel',depth:7,eaves:7.6,
    wall:ashlar,roof:{rise:3,cover:tile}},chancel)
  for(const f of [choir.front,choir.rear]){
    f.course({y:.65,height:1.5,depth:.27,material:flint})
    f.course({y:1.47,height:.17,depth:.38,material:dress})
  }
  for(const k of sides)choir.front.opening({id:'lancet-'+k,x:k*.91,y:4.35,width:1.07,height:3.82,kind:'pointed',lights:2})
  // CCT records a north rose. The foil count and lead pattern are inferred.
  const rose=choir.rear
  rose.opening({id:'rose',kind:'tracery',width:2.46,height:2.46,x:0,y:4.76},()=>{
    rose.box(0,4.76,-.09,2.46,2.46,.12,ashlar)
    rose.cyl(0,4.76,.02,1.23,1.23,.13,dress,32,0,Math.PI/2)
    rose.cyl(0,4.76,.09,1.05,1.05,.05,'#334049',32,0,Math.PI/2)
    const quad=mouldings(rose),colour=new T.Color(dress)
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      const circle=Array.from({length:13},(_,j)=>[.72*Math.sin(a)+.26*Math.sin(j*Math.PI/6),
        4.76+.72*Math.cos(a)+.26*Math.cos(j*Math.PI/6)])
      section(circle,[[-.04,.1],[-.04,.18],[.04,.18],[.04,.1]],(...p)=>quad(colour,...p))
    }
    rose.cyl(0,4.76,.14,.44,.44,.09,dress,16,0,Math.PI/2)
    rose.cyl(0,4.76,.19,.34,.34,.03,'#394955',16,0,Math.PI/2)
  })
  const apse=face(chancel,2.15,-3.5)
  const corners=Array.from({length:6},(_,i)=>[Math.sin(i*Math.PI/5),Math.cos(i*Math.PI/5)])
  const outline=corners.map(([x,z])=>[3.5*x,3.5*z])
  const apseWall=building(apse,{...spec,id:'wallingford/st-peter-apse',width:7,depth:3.5,
    wall:ashlar,eaves:7.6,outline:outline.map(p=>apse.survey(...p)),roof:{kind:'hip',rise:3,cover:tile}})
  apse.footprintPolygon(outline)
  const cap=corners.map(([x,z])=>[3.65*x,7.56,3.65*z]),peak=[0,10.65,0],slopes=[]
  for(const [i,[x,z]] of corners.entries()){
    const buttress=face(apse,x*3.5,z*3.5,i*Math.PI/5)
    for(const [base,top,d] of [[-1.37,1.39,.57],[1.39,4.13,.39],[4.13,6.61,.22]]){
      buttress.box(0,(base+top)/2,d/2-.12,.44,top-base,d+.24,ashlar)
      buttress.box(0,top,d/2,.5,.16,d+.14,dress,0,0,.36)
    }
    buttress.obstacle(0,.16,.44,.81)
    apse.beam(...peak,...cap[i],.125,tile)
    if(i===5)break
    slopes.push(cap[i],cap[i+1],peak)
    const a=(i+.5)*Math.PI/5
    const e=apseWall.elevation('facet-'+i,face(apse,3.33*Math.sin(a),3.33*Math.cos(a),a),
      {width:2.18,skin:true,base:-1.37})
    e.obstacle(0,-.74,2.18,1.52)
    e.box(0,7.51,.03,2.29,.25,.39,ashlar)
    e.course({y:.65,height:1.5,depth:.27,material:flint})
    e.course({y:1.47,height:.17,depth:.38,material:dress})
    e.opening({id:'light',kind:'tracery',pattern:'y',width:1.33,height:4.33,x:0,y:4.12,lights:2,rows:6})
    peterArch(e,archPath(0,5.54,.7,.81,true,6))
  }
  const roof=new T.BufferGeometry()
  roof.setAttribute('position',new T.Float32BufferAttribute(slopes.flat(),3))
  roof.computeVertexNormals()
  const mesh=new T.Mesh(roof,new T.MeshLambertMaterial({color:tile,side:T.DoubleSide}))
  mesh.castShadow=mesh.receiveShadow=true
  apse.add(mesh)
  for(const k of sides)nave.beam(nave.w/2,11.45,-4.9,nave.w/2,9.71,-4.9+k*5.11,.24,dress)
  const t=face(nave,-nave.w/2-3,-4.9)
  const wall=material('rubble',flint)
  const tower=building(face(t,0,3),{...spec,id:'wallingford/st-peter-tower',width:6,depth:6,eaves:15,wall,roof:{kind:'spire',rise:25,cover:ashlar}})
  t.block(0,0,6,6)
  t.box(0,6.8,0,5.68,16,5.68,wall)
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2
    const f=tower.elevation('face-'+i,face(t,3*Math.sin(a),3*Math.cos(a),a),{skin:true,base:-1.4})
    for(const k of sides)for(let j=0;j<32;j++){
      const w=j%2?.61:.36
      f.box(k*(3-w/2),j*.47+.19,.046,w,.448,.31,ashlar)
    }
    for(const y of [1,9.87,14.67])f.course({y,height:.35,depth:.56,material:ashlar})
    if(i===3){
      const sill=gradedSill(f,0,2.28)
      f.door({id:'west',sill,width:2.28,height:3.24,paired:true,paint:'#45382c',fanlight:'round',fanHeight:1.14})
      peterArch(f,archPath(0,sill+3.24,1.23,1.23,false),.09)
      for(const k of sides){
        f.box(1.335*k,sill+1.62,.085,.21,3.24,.31,ashlar)
        f.box(1.335*k,sill+3.21,.13,.39,.17,.44,dress)
        f.box(1.335*k,sill+.27,.12,.38,.54,.38,ashlar)
      }
      f.opening({id:'west-light',x:0,y:7.17,width:2.23,height:3.81,kind:'tracery',pattern:'y',lights:2,rows:6})
      peterArch(f,archPath(0,7.83,1.16,1.29,true))
      f.box(0,5.16,.07,2.83,.21,.35,dress)
    }
    if(i!==2)clock(f,12.19,.12,1.31,{rim:stone,face:'#e6d8ba',marks:'#362e29'})
  }
  // Taunt POX0119829 (1890) from the bridge and POX0064365 (1903)
  // from across the river. Daylight through the bell stage and through
  // three narrowing tiers of paired ribs separated by ring mouldings.
  t.box(0,14.93,0,6.52,.29,6.52,ashlar)
  t.box(0,15.18,0,6.76,.24,6.76,dress)
  const eighth=Math.PI/4,cut=eighth/2
  const rings=[[15.4,3.36],[15.63,3.21],[20.47,3.18],[20.73,3.42],[20.98,3.11],
    [25.49,1.28],[25.79,1.23],[29.58,.99],[29.86,.95],[33.56,.71],[33.84,.69],[37.31,.46]]
  for(const [y,r] of rings)t.cyl(0,y,0,r,r+.03,.21,ashlar,8,0,0,cut)
  for(let i=0;i<8;i++){
    const a=i*eighth,rib=face(t,0,0,a+cut)
    const span=tower.elevation('lantern-'+i,face(t,2.76*Math.sin(a),2.76*Math.cos(a),a),
      {width:2.29,base:15.6,top:20.46,wall:ashlar})
    span.part('sound-opening',{kind:'arch',x:0,y:17.79,width:1.58,height:4.38,spring:18.58,rise:1.4})
    rib.cyl(0,17.96,2.96,.36,.42,4.87,ashlar,8)
    for(const y of [15.79,18.58])rib.cyl(0,y,2.96,.49,.49,.17,dress,8)
    const path=archPath(0,18.58,.79,1.4,true,6)
    const quad=mouldings(span,800),colour=new T.Color('#cfbfa2')
    for(const k of sides)span.box(k*.966,19.52,0,.352,1.89,.36,ashlar)
    for(let j=1;j<path.length;j++){
      const p=path[j-1],q=path[j]
      for(const z of [-.18,.18])quad(colour,[...p,z],[...q,z],[q[0],20.45,z],[p[0],20.45,z])
      quad(colour,[...p,-.18],[...q,-.18],[...q,.18],[...p,.18])
    }
    peterArch(span,path,.17)
    // The lower haunch sweeps in rapidly before the long straight taper.
    const stonework=mouldings(rib,800)
    let prev
    for(const [y,r,w] of [[20.97,2.86,.56],[21.34,2.35,.5],[21.87,1.91,.45],
      [22.46,1.58,.41],[23.31,1.3,.38],[24.34,1.13,.34],[25.67,1.05,.31],
      [29.75,.79,.26],[33.7,.55,.2],[37.38,.33,.15]]){
      const row=[[-.5,-.48],[-.5,.31],[0,.65],[.5,.31],[.5,-.48]].map(([x,d])=>[x*w,y,r+d*w])
      if(prev)for(let j=0;j<5;j++){
        const n=(j+1)%5
        stonework(colour,prev[j],prev[n],row[n],row[j])
      }
      prev=row
    }
  }
  t.cyl(0,38.52,0,.05,.37,2.42,ashlar,8)
  t.cyl(0,40,0,.04,.052,1.54,'#514631',6)
  t.ball(0,39.67,0,.22,.22,.22,'#b89246')
}

const timber=material('wood','#73573e')
const brick=material('brick','#a16049'),plaster=material('render','#e0d2b7')
// OS outlines of the P.H., the range backing on the graveyard and the
// detached wharf buildings. Taunt POX0119821 shows the light gables,
// dark timber and landing. Internal divisions and fenestration inferred.
function house(id,from,to,depth,eaves,rise,wall,bays,levels,door,cover=tile,s=run(...from,...to),gableEnds=sides){
  const {front,rear,ends}=streetRange({id:'wallingford/'+id,period,source,
    inferred:'Bay spacing, storeys, use and finish',depth,eaves,wall,roof:{rise,cover},gableEnds},s)
  const returns=gableEnds.map(k=>[ends[k],Math.max(1,Math.floor(depth/3))])
  for(const [f,n] of [[front,bays],[rear,bays],...returns]){
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      for(let j=0;j<levels;j++){
        if(f===front&&i===door&&!j)f.door({id:'entry',x,width:1.12,height:2.34,paint:'#394b44'})
        else f.opening({id:i+'-'+j,x,y:(j+.53)*eaves/levels,width:1.14,height:1.62,kind:'sash',lights:3})
      }
    }
  }
  if(levels>1)stack(front,s.w/2-1.02,eaves+rise,-depth/2,3,brick)
  return {front,ends}
}
// SODC Appraisal, Appendix A pp.22–23. OS SU6089SE and the EA DSM
// distinguish two houses at the turn into the coal yard. Attribution
// of the rendered gabled house to Munts Mill and the hipped house to
// Thames Cottage is provisional. Omit later sheds and yard infill.
function castleLane(){
  const source='OS SU6089SE, EA DSM, Wallingford Conservation Area Appraisal Appendix A pp.22–23'
  const common={period,source,inferred:'Identification of plots, returns, rear lights, paint and roof pitch'}
  const lime=material('render','#efe6d1'),green='#364638'
  const window=(e,x,y,w=1.35,n=2)=>{
    e.opening({id:x+'-'+y,x,y,width:w,height:1.43,lights:n,rows:3,kind:'casement'})
  }
  const a=hippedRange({...common,id:'wallingford/wharf-store',from:[9969.85,16979.16],to:[9980,16980.02],
    depth:9.5,eaves:5.65,wall:lime,roof:{rise:2.31,cover:tile}})
  for(const x of [-3.49,0,3.49]){
    if(x)window(a.front,x,1.56,1.62,3)
    window(a.front,x,4.27)
    window(a.rear,x,4.2)
  }
  a.front.door({id:'entry',width:1.05,height:2.13,paint:'#723935',fanlight:'square',fanHeight:.27})
  a.front.box(0,2.66,.17,1.64,.14,.48,stone)
  for(const e of [a.left,a.right]){
    for(const x of [-2,2])window(e,x,4.17)
    window(e,2,1.5)
    e.door({id:'yard',x:-1.83,width:1.05,height:2.14,paint:green})
  }
  for(let i=-22;i<=22;i++)a.front.box(.22*i,5.42,.069,.117,.15,.15,'#ddd2bd')
  for(const k of sides)stack(a.front,k*3.71,6.92,-4.67,2,brick)
  const store=streetRange({...common,id:'wallingford/wharf-office',from:[9960.22,16968.94],to:[9965.16,16970.11],
    depth:4.48,eaves:3.38,wall:brick,roof:{rise:2.04,cover:tile},gableEnds:sides})
  store.front.door({id:'cart',kind:'boarded',paired:true,width:3.18,height:2.77,paint:green})
  store.ends[1].door({id:'loft',kind:'boarded',width:1.22,height:1.27,sill:3.53,paint:'#6b5545'})

  const m=streetRange({...common,id:'wallingford/munts-mill',from:[9989.5,16977.15],to:[9994.23,16965.42],
    depth:7.38,eaves:5.49,wall:plaster,roof:{rise:3,cover:tile},gableEnds:sides})
  const g=crossGable(m.front,'river-gable',{x:-1.52,width:3.61,eaves:5.48,rise:1.96,
    depth:3.96,wall:plaster,cover:tile,z:1.01})
  m.front.obstacle(-1.52,.48,3.35,.96)
  m.front.bay({id:'river-bay',x:-1.52,width:3.35,projection:.96,joinery:'square',lights:3,
    tiers:[{y:1.72,height:1.92},{y:4.31,height:1.83}],base:-1,top:5.46,courses:[2.99]})
  g.box(0,7.56,.048,.105,.71,.137,dress)
  g.box(0,5.65,.07,.14,.53,.14,dress)
  for(const x of [-4.81,4.25])for(const y of [1.64,4.19])window(m.front,x,y)
  for(const x of [-4,0,4]){
    window(m.rear,x,4.19)
    if(x)window(m.rear,x,1.57)
  }
  m.rear.door({id:'lane',width:1.16,height:2.37,paint:green})
  for(const k of sides){
    const e=m.ends[k]
    window(e,1.84,4.19)
    window(e,-1.79,1.68)
    e.box(0,2.91,.32,1.01,8.59,.73,plaster)
    e.box(0,7.85,.32,.84,2.21,.66,brick)
    for(const y of [8.63,8.98])e.box(0,y,.32,1.08,.16,.81,brick)
    for(const j of sides)e.cyl(j*.21,9.34,.32,.133,.154,.66,tile,8)
  }
  wall(9991.9,16963.75,9998.6,16947.6,1.62,brick)
  wall(9991.22,16980,10004.3,16979.2,1.17,brick)
  path([[9950,16883],[9954,16902],[9971,16911.4],[9976.3,16916],[9975,16931],[9979,16944]],3.9)
  path([[9965.44,16976],[9966,16982.2],[9974.3,16982.41],[9986.32,16980.86]],3.53)
  parcel([[9979,16945],[9999,16912],[10048,16942],[10004,16979],[9995,16979],[9998,16967],[9986,16961]],gravel)
}

// Separate entrances and stacks along the churchyard cottages. Heights,
// handedness and rear openings are inferred from the OS divisions.
function bridgeCottages(){
  const row=run(9955.2,17022.9,9920.8,17018.2)
  const shared={period,source,inferred:'Party lines, door positions, roof breaks and joinery'}
  for(const [id,l,r,d,h,cover,finish,n] of [
    ['east',0,21.38,5,6.34,slate,brick,3],['west',21.38,row.w,6.4,5.83,tile,plaster,2]]){
    const s=face(row,(l+r-row.w)/2,0)
    s.w=r-l
    const k=l?1:-1
    const {front,rear,ends}=streetRange({...shared,id:'wallingford/church-row-'+id,depth:d,eaves:h,
      roof:{rise:l?2.42:2.23,cover},wall:finish,gableEnds:[k]},s)
    const plot=s.w/n
    for(let i=0;i<n;i++){
      const x=plot*(i+.5-n/2),j=i%2?1:-1
      const window=(f,u,y,w)=>{
        f.opening({id:u+'-'+y,kind:'sash',x:u,y,width:w,height:1.57,lights:3,rows:4})
        if(!l)brickHead(f,u,y+.786,w)
      }
      const door=x+j*1.77
      front.door({id:'entry-'+i,x:door,width:1.04,height:2.11,fanlight:'square',fanHeight:.29,
        paint:['#36453d','#683e36','#3c464f'][i],sill:gradedSill(front,door,1.04)})
      front.box(door,2.71,.15,1.53,.124,.45,dress)
      window(front,x-j*1.17,1.57,1.55)
      for(const u of [x-1.66,x+1.66])window(front,u,h-1.51,1.19)
      window(rear,-x,h-1.55,1.18)
      window(rear,-x+j*1.15,1.64,1.18)
      rear.door({id:'yard-'+i,x:-x-j*1.54,width:.98,height:2.08,paint:'#554438'})
      stack(front,x-plot/2+.86,h+2.19,-d/2,3,brick)
    }
    for(const y of [1.54,4.35])ends[k].opening({id:'end-'+y,x:0,y,width:1.12,height:1.48,kind:'sash',lights:3})
  }
}
function wharf(){
  castleLane()
  bridgeCottages()
  parcel([[9922,17001],[9944,17003],[9954,16985],[9963,16988],[9964,17013],[9944,17006.2],[9922,17004.55]],gravel)
  parcel([[9959,16986],[9975,16984],[9991,16987],[9980,17013],[9955,17011]],gravel)
  parcel([[9920,17013.3],[9956,17018],[9956,17023.1],[9920,17018.5]],gravel)
  townArms()
  house('inn-wing',[9927.8,16993.4],[9932.2,16993.97],11.7,5.7,1.8,plaster,2,2,0)
  house('inn-stable',[9941.7,16988.6],[9950.2,16991.1],6.43,4.15,2.41,brick,4,1,1)
  bridgeHouse()
  house('bridge-house-wing',[9936.5,17062.86],[9932.7,17062.56],6.5,5.2,1.8,plaster,1,2,0)
  house('bridge-house-stable',[9946.5,17070.6],[9955.2,17071.1],5.04,3.47,2.04,brick,3,1,0)
  house('bridge-garden',[9937,17114.6],[9917.1,17112.7],5.54,3.37,2.15,brick,6,1,2)
  house('priory-orchard',[9917.4,17148.8],[9929.2,17151.1],4.86,3.41,1.93,brick,4,1,1)
  house('johns-boat-house',[9958.3,17142.1],[9974.3,17145],3.43,3.02,1.28,timber,4,1,3,slate)
  // OS coal yard and riverside stores above the wharf. Keep the
  // widening between the works and landing open for the carts.
  house('inn-court',[9934.1,16989.1],[9939.29,16989.8],4.34,3.58,1.94,brick,2,1,0)
  house('inn-mews',[9943.5,16980.88],[9956.3,16984.7],4.48,3.56,1.64,brick,4,1,0)
  house('inn-barn',[9952.46,16994.24],[9956.47,16985.9],2.58,2.95,1.33,brick,3,1,1)
  wall(9947.41,16992.84,9952.46,16994.24,1.9,brick)
  house('coal-wharf',[10005.7,16979.4],[10025.2,16961.8],5.06,3.49,2.02,timber,6,1,3,slate)
  house('coal-yard',[9999.8,16947.4],[10002.7,16943.1],2.5,2.76,1.1,timber,2,1,0,slate)
  house('wharf-row',[9982.44,16925.9],[9987.7,16910.6],4.55,4.52,1.95,brick,5,1,3)
  house('wharf-row-end',[9988.91,16904.2],[9991.5,16897.3],4.8,4.11,1.8,brick,3,1,1)
  house('wharf-north',[9967.7,16886.9],[9989.6,16895.9],5.5,5.45,2.22,brick,7,2,2)
  house('wharf-west',[9959.97,16902.2],[9975,16909.7],4.98,5.69,2.13,brick,5,2,3)
  walcroft()
  landing()
}
export function wallingfordRiver(g){
  sections.forEach(crossing)
  quayBridge()
  stPeter()
  wharf()
  churchLodge()
  gateCottages()
  churchyard()
  riverGardens(g)
  for(const [a,b,h] of [[9974,17050,13],[9976,17095,11],[9957,17177,14],
    [9999,16982,11],[10049,17012,10],[10036,17083,11],[10030,17123,9],[10102,16951,13]])willow(g,a,b,h)
  for(const [a,b,h] of [[9947,17038,13],[9966,17051,16],[9959,17066,12],[9960,17092,15],
    [9961,16962,12],[9984,16943,10],[10033,16944,9],[9995,16937,8],[10065,17071,16],[10104,17085,18],[10141,17068,13],[10162,17099,19]])broadleaf(g,a,b,h)
}

// 103 High Street, Walcroft's boat houses. The conservation appraisal,
// Appendix A p.22, dates the half-timbered triple range to c.1890.
// POX0119817: three separate peaks, recessed casements and the common
// verandah. POX0064365, posted 8 May 1903: arcaded left end, pale rails,
// dark valance, paired boat doors and the ramp down to the water.
// The heights and depth of the sheds behind the balcony are inferred.
function walcroft(){
  const f=run(9977.26,17005.7,9983.03,16986.41)
  const w=f.w/3,d=13.3,paint='#ebddbf',oak='#46342c'
  const frame=material('wood',oak),infill=material('render','#d5c39e')
  for(let i=-1;i<=1;i++){
    const s=face(f,i*w+w/2,-d/2,Math.PI/2)
    s.w=d
    const spec={id:'wallingford/landing-'+(i+1),period,depth:w,eaves:6.22,wall:infill,
      source:'OS SU6089; POX0119817; POX0064365 (1903); Conservation Area Appraisal Appendix A p.22',
      inferred:'Shed depth, shutter leaves, colour, roof pitch and rear accommodation',
      roof:{rise:3.11,cover:'#704339'},gableEnds:sides}
    const {ends,front,rear}=streetRange(spec,s)
    const e=ends[-1],back=ends[1]
    for(const k of sides){
      e.box(k*(w/2-.13),3.23,.09,.22,6.6,.26,frame)
      e.beam(k*(w/2+.19),6.13,.31,0,9.52,.31,.26,oak)
      e.beam(k*(w/2+.18),6.17,.46,0,9.56,.46,.083,paint)
      e.beam(k*2.95,6.34,.14,k*1.4,7.75,.14,.15,oak)
      e.box(k*1.42,7,.12,.13,1.75,.21,frame)
      e.box(k*1.99,5.02,.09,.17,2.36,.2,frame)
      e.box(k*1.99,5.85,.74,.15,.15,1.59,frame)
      e.beam(k*1.99,5.28,.2,k*1.99,5.81,1.19,.12,oak)
      back.opening({id:'rear-'+k,x:k*1.52,y:4.71,width:1.23,height:1.45,kind:'casement',lights:2})
    }
    for(const y of [3.44,6.22])e.box(0,y,.14,w,.24,.28,frame)
    e.box(0,8.58,.19,.17,1.75,.29,frame)
    e.box(0,9.47,.31,.14,.92,.15,frame)
    e.opening({id:'loft',kind:'casement',x:0,y:7.02,width:2.48,height:1.3,lights:3,rows:2,trim:paint})
    e.door({id:'balcony',kind:'glazed',x:0,sill:3.68,width:1.43,height:2.28,paired:true,paint:oak})
    for(const k of sides)e.opening({id:'upper-'+k,x:k*1.28,y:5.01,width:.9,height:1.66,kind:'casement',lights:2})
    if(!i){
      for(const k of sides)e.opening({id:'office-'+k,x:k*1.66,y:1.83,width:1.48,height:1.82,kind:'sash',lights:2})
      e.door({id:'office',width:1.14,height:2.45,sill:gradedSill(e,0,1.14),paint:oak})
    }else{
      e.door({id:'boat-doors',width:4.62,height:2.94,paired:true,sill:gradedSill(e,0,4.62),
        kind:'boarded',paint:'#43342b',trim:oak})
      for(const k of sides)e.beam(k*.14,.21,.23,k*2.21,2.92,.23,.122,'#655140')
    }
    back.opening({id:'gable',kind:'casement',x:0,y:7.12,width:1.74,height:1.15,lights:3})
    for(const k of sides){
      back.beam(0,9.37,.15,k*w/2,6.22,.15,.21,oak)
      back.beam(k*1.52,6.22,.11,k*2.62,7,.11,.16,oak)
      back.box(k*1.51,5.94,.096,.16,1.19,.19,frame)
    }
    back.box(0,6.21,.1,w,.19,.23,frame)
    back.box(0,3.46,.1,w,.22,.23,frame)
    back.door({id:'yard',height:2.56,width:1.84,paired:true,paint:oak})
    if(i){
      const side=i===1?front:rear
      side.course({y:3.43,height:.29,depth:.25,material:frame})
      for(const x of [-5,-2.53,0,2.53,5]){
        for(const y of [1.79,4.88])side.opening({id:x+'-'+y,x,y,width:1.54,height:1.73,kind:'casement',lights:3})
        side.box(x+1.19,4.91,.09,.18,2.59,.22,frame)
      }
      stack(side,4.75,9.16,-w/2,2,brick)
    }
  }
  // The exposed rail is continuous across the sheds, with a return at
  // either end. Alternate braces below the cantilever retain clear doors.
  f.box(0,3.52,1.04,f.w+.25,.23,2.15,oak)
  for(const y of [3.39,3.68,4.54])f.box(0,y,2.12,f.w+.29,.136,.17,paint)
  for(let i=0;i<=90;i++){
    const x=f.w*(i/90-.5)
    f.box(x,4.07,2.12,i%15?.068:.15,.96,.11,paint)
    if(i<90)f.box(x,3.26,2.12,.151,.22,.095,paint,0,Math.PI/4)
  }
  for(const k of sides){
    for(const y of [3.39,3.68,4.54])f.box(k*f.w/2,y,1.06,.14,.136,2.12,paint)
    for(let i=0;i<9;i++)f.box(k*f.w/2,4.07,.23*i,.11,.91,.07,paint)
    for(const x of [w/2,1.5*w]){
      f.box(k*x,1.58,1.91,.21,3.73,.21,paint)
      f.obstacle(k*x,1.91,.21,.21)
      f.beam(k*x,2.25,.11,k*x,3.39,1.95,.19,oak)
    }
  }
}

// No.102, Town Arms. NHLE 1182113 and Taunt POX0119829 (1890), west
// along the bridge. Two white gables rising behind the parapet end,
// one attic sash then two. The deck hides the bottom of the corner.
// Keep the angled public door below the oversailing first floor.
function townArms(){
  const block=run(9922,17001.3,9946.1,17004.2),w=12.52,d=5.76,h=6.12
  const wall=material('render','#eadfc6'),green='#35483b',depth=d*2
  const s=face(block,(block.w-w)/2,0)
  s.w=w
  const spec={period,wall,depth,eaves:h,width:w,id:'wallingford/bridge-inn',
    source:'OS SU6089 P.H.; NHLE 1182113; Taunt POX0119829, 1890',
    inferred:'Tile colour before reroofing, western party line, paint and lettering',
    roof:{rise:2.9,cover:tile}}
  const m=building(s,spec)
  const half=w/2,cut=1.26
  s.block(0,-depth/2,w,depth)
  const ground=m.elevation('tap-room',face(s,-cut/2,0),{width:w-cut,base:-1.33,top:3.1,skin:true})
  const upper=m.elevation('front',s,{base:3.1,skin:true})
  const rear=m.elevation('rear',face(s,0,-depth,Math.PI),{skin:true,base:-1.33})
  const corner=m.elevation('corner',face(s,half-cut/2,-cut/2,Math.PI/4),{width:cut*Math.SQRT2,skin:true,base:-1.33,top:3.1})
  const left=m.elevation('wharf',face(s,half,-(d+cut)/2,Math.PI/2),{width:d-cut,skin:true,base:-1.33,top:3.1})
  const back=face(s,half,-d*1.5,Math.PI/2)
  // Leave the front corner clear behind the chamfer. Close the west
  // party end and the exposed return independently at each ridge.
  s.box(-cut/2,.88,-depth/2,w-cut,4.42,depth-.32,wall)
  s.box(half-cut/2-.08,.88,-(depth+cut)/2,cut-.16,4.42,depth-cut-.32,wall)
  s.box(-.08,4.61,-depth/2,w-.16,3.02,depth-.32,wall)
  const light=(f,id,x,y,width,height)=>{
    const small=id.startsWith('bar-')||id==='attic-0'
    f.opening({id,kind:'sash',x,y,width,height,lights:small?2:3,rows:small?2:4})
    if(y<6){
      const draw=mouldings(f),colour=new T.Color('#e6d9bc')
      section(archPath(x,y+height/2,width/2+.08,.107,false,7),[[0,.021],[0,.091],[.094,.091],[.094,.01]],
        (...p)=>draw(colour,...p))
    }
  }
  for(const x of [-4.44,-.45,3.56]){
    light(upper,'room-'+x,x,4.59,1.32,1.93)
    light(rear,'yard-'+x,-x,4.63,1.18,1.75)
  }
  upper.box(0,3.16,.05,w+.1,.19,.26,green)
  for(const y of [.35,.74,1.13,1.52,1.91,2.3,2.69])ground.course({y,height:.019,depth:.055,material:'#b5a68c'})
  ground.door({id:'saloon',kind:'glazed',x:-4.74,width:1.12,height:2.41,paint:green,sill:gradedSill(ground,-4.74,1.12)})
  corner.door({id:'bar',kind:'glazed',width:1.19,height:2.4,paint:green,sill:gradedSill(corner,0,1.19),fanlight:'square',fanHeight:.38})
  ground.opening({id:'centre',kind:'square',x:.31,y:1.61,width:3.31,height:1.82,lights:3,rows:4,bars:1,trim:green})
  for(const x of [-2.81,3.94])light(ground,'bar-'+x,x,1.63,1.35,1.79)
  // NHLE 1182113 and Geograph 6460691, 3773471 and 3250146.
  // Keep the twin gables and broad bar windows. Sign paint inferred.
  left.opening({id:'south',x:.17,y:1.68,width:3.11,height:1.4,kind:'fixed',lights:5,rows:3,trim:green})
  for(const e of [left,corner,ground]){
    e.course({y:.22,height:.45,depth:.12,material:green})
    e.box(0,2.98,.045,e.w+.11,.18,.31,green)
  }
  s.box(4.99,5.67,.91,.061,.083,1.97,'#302d28')
  s.beam(4.99,5.15,.01,4.99,5.67,.81,.056,'#302d28')
  s.box(4.99,4.62,1.18,.096,1.43,1.32,material('paint',green))
  for(const k of sides){
    s.box(4.99,5.52,1.18+.43*k,.041,.39,.041,'#302d28')
    s.sign('TOWN ARMS',4.99+.062*k,4.73,1.18,1.23,.87,green,'#f1d493',k*Math.PI/2)
    s.box(4.99,4.16+k*.06,1.18,.117,.036,1.1,'#c8a955')
  }
  ground.sign('TOWN  ARMS',.31,2.83,.216,4.91,.47,green,'#efda99')
  rear.door({id:'service',width:1.15,height:2.23,paint:green})
  for(const i of [0,1]){
    const rise=i?2.71:3.12
    pitch(s,0,h,-d*(i+.5),w,d,rise,tile,wall,[-1])
    const g=i?back:face(s,half,-d/2,Math.PI/2),base=i?-1.33:3.1
    gableFace(g,{width:d,base,eaves:h,rise,wall})
    const e=m.elevation('east-'+i,g,{width:d,top:h+rise,base})
    const windows=i?[-.84,.84]:[0]
    for(const x of windows){
      light(e,'attic-'+x,x,6.87,1,1.12)
      light(e,'chamber-'+x,x,4.55,1.29,1.76)
      if(i&&x<0)e.door({id:'side',kind:'glazed',x:-1.73,width:1.04,height:2.23,paint:green,sill:gradedSill(e,-1.73,1.04)})
      if(i&&x>0)e.opening({id:'bar',x:.89,y:1.66,width:3.18,height:1.46,kind:'fixed',lights:5,rows:3,trim:green})
    }
    if(i){
      e.course({y:.22,height:.45,depth:.12,material:green})
      e.box(0,2.98,.045,d,.18,.31,green)
    }
    for(const k of sides)e.beam(0,h+rise,.12,k*(d/2+.12),h,.12,.14,'#574336')
    stack(s,i?-4.61:1.85,h+rise-.24,-d*(i+.5),i?2:4,brick)
  }
  const neighbour=face(block,-w/2,0)
  neighbour.w=block.w-w
  const {front,rear:yard}=streetRange({id:'wallingford/bridge-inn-west',period,source,depth:7,
    wall:brick,eaves:7.69,roof:{rise:2.56,cover:slate},inferred:'Bay spacing, height and door positions'},neighbour)
  for(const x of [-3.97,-1.13,1.44,4.06]){
    light(front,'room-'+x,x,5.48,1.24,1.88)
    light(yard,'yard-'+x,-x,5.42,1.14,1.72)
    if(x===-1.13)front.door({id:'entrance',x,width:1.45,height:2.6,paint:green})
    else light(front,'lower-'+x,x,1.91,1.54,2.14)
  }
  stack(front,-4.1,10,-3.5,4,brick)
}

// Bridge House (NHLE 1048481). The entrance and water fronts have
// different materials, orders and bay counts. The low double roof
// disappears behind a common parapet; dormers are not evidenced.
function bridgeHouse(){
  const f=run(9929.1,17069.1,9927.69,17085.51),w=f.w,d=10.44,h=10.32
  const yellow=material('brick','#c4a375'),portland=material('ashlar','#d9cdb4')
  const m=building(f,{id:'wallingford/bridge-house',period,width:w,depth:d,eaves:h,wall:yellow,
    roof:{rise:.73,cover:slate},source:'OS SU6089, NHLE 1048481; Wallingford Conservation Area Appraisal p.61',
    inferred:'Depth of porch, concealed roof pitch, stair curvature and end walls'})
  f.block(0,-d/2,w,d)
  f.box(0,h/2-.68,-d/2,w-.32,h+1.36,d-.32,yellow)
  for(const k of sides){
    hip(face(f,0,-d/2+k*d/4),w-.69,d/2-.39,h-.06,.73,slate)
    stack(f,k*(w/2-.75),h+1.31,-d*.49,4,yellow)
  }
  const front=m.elevation('front',f,{base:-1.36,skin:true})
  const river=m.elevation('rear',face(f,0,-d,Math.PI),{base:-1.36,skin:true,wall:portland})
  const ends=sides.map(k=>m.elevation('end-'+k,face(f,k*w/2,-d/2,k*Math.PI/2),{base:-1.36,skin:true,width:d}))
  for(const e of [front,river,...ends]){
    e.box(0,4.23,.07,e.w+.13,.26,.26,dress)
    e.box(0,10.13,.08,e.w+.41,.31,.52,portland)
    e.box(0,10.67,-.04,e.w,.83,.38,e===river?portland:yellow)
    e.box(0,11.12,-.03,e.w+.13,.12,.48,dress)
    if(e===river)for(const k of sides)for(let i=0;i<20;i++){
      const width=i%2?.54:.82
      e.box(k*(w-width)/2,.25+i*.495,.08,width,.468,.17,portland)
    }
  }
  function sash(e,x,y,width,height=2.07,lights=3,rows=4){
    e.opening({id:x+'-'+y,x,y,width,height,lights,rows,kind:'sash'})
  }
  for(const i of [-2,-1,0,1,2]){
    const x=3.12*i
    if(i)sash(front,x,2.37,1.41)
    sash(front,x,6.19,1.43)
    sash(front,x,8.91,1.35,1.27,3,2)
  }
  front.door({id:'porch',sill:.27,width:1.44,height:2.61,paint:'#374536',fanlight:'square',fanHeight:.61})
  for(const k of sides){
    for(const z of [.29,1.98]){
      front.box(k*1.36,1.85,z,.36,3.42,.36,portland)
      for(const y of [.34,3.49])front.box(k*1.36,y,z,.58,.19,.58,portland)
    }
    front.obstacle(k*1.36,1.98,.46,.46)
  }
  front.box(0,.07,1.13,3.44,.32,2.52,portland)
  front.box(0,3.77,1.17,3.61,.44,2.68,portland)
  front.box(0,4.04,1.17,3.89,.15,2.94,dress)
  river.door({id:'garden',sill:1.06,width:1.94,height:2.59,paint:'#ebe2ce',paired:true})
  river.box(0,3.88,.49,3.05,.25,1.21,dress)
  sash(river,0,6.16,1.47)
  river.opening({id:'attic',x:0,y:8.88,width:1.37,height:1.28,kind:'casement',lights:3,rows:2})
  for(const k of sides){
    const x=4.97*k
    river.beam(k*1.15,3.12,.12,k*1.15,3.77,.9,.23,dress)
    for(const y of [2.43,6.16]){
      sash(river,x,y,1.54)
      for(const j of sides)sash(river,x+j*1.28,y,.69,2.07,1)
    }
    river.opening({id:'thermal-'+k,x,y:8.8,width:3.16,height:1.61,
      kind:'segmental',rise:1.41,lights:3,rows:3,bars:0})
  }
  river.cyl(0,-.85,.19,3.17,3.17,1.77,portland,24)
  river.obstacle(0,1.33,4.85,2.63)
  for(let i=0;i<7;i++){
    const y=1.02-.143*i
    river.cyl(0,y-.07,.19,1.63+.27*i,1.63+.27*i,.15,dress,24)
  }

}

// No.1 Thames Street. NHLE 1368506 records the formal side facing
// Bridge House. Keep the five upper sashes and the hipped roof, omit
// the C20 addition. The modern fanlight is not evidence for its joinery.
function churchLodge(){
  const f=run(9903.85,17060.3,9908.35,17050.53)
  const {front,rear,left,right}=hippedRange({id:'wallingford/thames-1',period,depth:5.1,
    eaves:5.84,wall:brick,roof:{rise:1.54,cover:slate},source:'OS SU6089; NHLE 1368506',
    inferred:'Original entrance, right ground lights, rear and end openings'},f)
  for(const side of [front,rear,left,right]){
    side.box(0,3.31,.045,side.w+.13,.21,.19,brick)
    side.box(0,5.95,-.06,side.w,.43,.36,brick)
    side.box(0,6.18,-.06,side.w+.13,.12,.43,dress)
  }
  function light(e,x,y,upper){
    const height=upper?1.08:1.84
    e.opening({id:x+'-'+y,x,y,width:1.11,height,kind:'sash',lights:3,rows:upper?2:4})
    brickHead(e,x,y+height/2,1.11,'#8c4433')
  }
  for(let i=-2;i<=2;i++){
    light(front,i*2.06,4.63,true)
    if(i)light(front,i*2.06,1.88,false)
  }
  front.door({id:'lodge-door',width:1.08,height:2.24,paint:'#37473f',fanlight:'square',fanHeight:.43,
    sill:gradedSill(front,0,1.08)})
  for(const k of sides)front.box(k*.68,1.47,.11,.135,2.84,.21,dress)
  front.box(0,2.94,.23,1.86,.16,.57,dress)
  for(const x of [-3.65,-1.44,2.91]){
    light(rear,x,1.88,false)
    light(rear,x,4.68,true)
  }
  rear.box(.86,2.93,.39,1.14,7.43,.81,brick)
  rear.box(.86,6.54,.33,.92,2.09,.7,brick)
  for(const y of [5.52,7.28,7.54])rear.box(.86,y,.33,1.17,.16,.86,brick)
  for(const k of sides)rear.cyl(.86+k*.21,7.89,.33,.133,.16,.59,tile,8)
  light(left,0,4.64,true)
}

// South Oxfordshire District Council, Wallingford Conservation Area
// Appraisal (2018), Appendix A p.22. Two unequal gables look into the
// forecourt. White pendants, a roofed canted bay and a lower entrance
// range distinguish the red cottage from its rendered neighbour.
function gateCottages(){
  const f=run(9903.54,17081.8,9888.1,17080.02)
  const painted='#f0e6d0',dark='#42352d',red=material('brick','#9b4d38')
  const spec={period,source:'OS SU6089; Wallingford Conservation Area Appraisal Appendix A p.22 (2018)',
    inferred:'Returns, rear lights, colour of paint and original door leaves'}
  const tawny=material('render','#e2d1ab')
  for(const [id,x,w,d,h,r,finish] of [[2,-4.49,6.46,9.62,5.42,3.11,tawny],[3,1.42,5.36,9.71,6.53,2.41,red]]){
    const s=face(f,x+w/2,-d/2,Math.PI/2)
    s.w=d
    const {ends,front,rear}=streetRange({...spec,id:'wallingford/thames-'+id,depth:w,eaves:h,
      roof:{rise:r,cover:id===2?slate:tile},wall:finish,gableEnds:sides},s)
    const e=ends[-1],yard=ends[1]
    for(const k of sides){
      e.beam(0,h+r+.08,.19,k*(w/2+.17),h-.14,.19,.22,id===2?dark:painted)
      yard.opening({id:'up-'+k,x:k*1.16,y:4.23,width:1.06,height:1.43,kind:'sash',lights:2})
      const outward=id===2?rear:front
      if(id===2||k===1)outward.opening({id:'room-'+k,x:k*2.89,y:4.21,width:1.09,height:1.48,kind:'sash',lights:2})
    }
    yard.door({id:'service',width:1.1,height:2.13,paint:dark,kind:'boarded'})
    if(id===2){
      for(const k of sides)e.opening({id:'upper-'+k,x:k*1.71,y:4.19,width:1.17,height:1.66,kind:'sash',lights:2,rows:2})
      e.opening({id:'attic',x:0,y:6.51,width:1.05,height:.97,kind:'casement',lights:2,rows:2})
      e.opening({id:'lower',x:1.68,y:1.54,width:1.48,height:1.81,kind:'sash',lights:2,rows:2})
      e.door({id:'entry',x:-2.16,width:1.03,height:2.26,paint:'#354137',sill:gradedSill(e,-2.16,1.03)})
      e.box(-2.16,2.63,.41,1.78,.18,.97,slate,0,0,.19)
      continue
    }
    e.opening({id:'cross-window',x:0,y:4.88,width:1.68,height:2.04,kind:'square',lights:2,bars:1,rows:4})
    for(let i=0;i<5;i++)for(const k of sides)e.box(.93*k,4.03+i*.41,.05,i%2?.17:.33,.24,.21,dress)
    e.box(0,6.04,.09,2.12,.24,.31,dress)
    e.bay({id:'bay',x:0,width:3.71,frontWidth:2.67,projection:.79,
      lights:3,columns:2,rows:3,bars:1,base:-.21,top:2.73,y:1.58,height:1.89,surround:dress})
    e.obstacle(0,.34,3.46,.72)
    hip(face(e,0,.44),3.97,.93,2.76,.51,tile)
    e.cyl(0,h+r-.27,.23,.096,.13,1.17,painted,8)
    e.ball(0,h+r-.88,.23,.14,.21,.14,painted)
    // A tall banded stack sits at the junction of the two gables.
    e.box(-w/2,7.09,-2.27,1.03,5.42,1.19,red)
    for(const y of [6.33,7.72,9.31,9.71])e.box(-w/2,y,-2.27,1.26,.19,1.41,red)
    for(const k of sides)e.cyl(-w/2+k*.26,10.19,-2.27,.13,.18,.84,tile,8)
  }
  const wing=face(f,5.91,-.48)
  wing.w=3.62
  const {front}=streetRange({...spec,id:'wallingford/thames-3-porch',depth:6.34,eaves:3.77,
    roof:{rise:2.54,cover:tile},wall:red},wing)
  front.door({id:'door',x:-.79,width:1.09,height:2.3,paint:'#672c2a',sill:gradedSill(front,-.79,1.09)})
  pitch(face(front,-.79,.44,Math.PI/2),0,2.57,0,1.05,1.96,.71,tile,painted,sides)
  const dormer=face(front,.25,.12)
  dormer.box(0,4.26,-.77,1.25,1.59,1.58,red)
  const e=face(dormer,0,-.69,Math.PI/2)
  pitch(e,0,5.02,0,1.86,1.41,.74,tile,painted)
  dormer.box(0,4.39,.063,.95,1.08,.134,'#334449')
  for(const k of [-1,0,1]){
    dormer.box(k*.47,4.39,.16,.07,1.15,.12,painted)
    dormer.box(0,4.39+k*.53,.16,1,.08,.12,painted)
  }
  for(const [x,w] of [[-2.18,7.37],[6.93,1.48]]){
    f.box(x,.06,2.29,w,.99,.33,brick)
    f.box(x,.85,2.29,w,.8,.63,'#495235')
    f.obstacle(x,2.29,w,.51)
  }
}

// OS SU6089, NHLE 1368506. Red brick outer faces and flint patches on
// the church side. The gate stands opposite the tower door. The wall
// from No.1 High Street to the bridge is lower than the churchyard wall.
function churchyard(){
  const red=material('brick','#9e5039'),reused=material('rubble','#8e8572')
  const enclosure=[
    [9903.72,17048.41,9900.2,17047.76],
    [9900.2,17047.76,9902.79,17042.99],
    [9905.03,17038.81,9913.89,17029.98],
    [9913.89,17029.98,9919.82,17024.21],
    [9919.82,17024.21,9933.27,17027.28],
    [9933.27,17027.28,9951.21,17029.34],
    [9951.21,17029.34,9944.12,17054.28],
    [9944.12,17054.28,9908.35,17050.53]]
  for(const [a,b,A,B] of enclosure){
    const f=wall(a,b,A,B,2.93,red)
    f.box(0,2.74,0,f.w,.16,.49,red)
    if(f.w>6)f.box(0,.49,.226,f.w-.63,2.46,.082,reused)
  }
  const gate=run(9905.03,17038.81,9902.79,17042.99)
  const iron='#303a34',half=gate.w/2-.38
  for(const k of sides){
    const x=k*(half+.34)
    gate.box(x,1.19,0,.73,4.24,.75,red)
    gate.box(x,3.24,0,.91,.17,.92,dress)
    gate.box(x,3.43,0,.77,.19,.78,dress)
    gate.ball(x,3.77,0,.27,.31,.27,stone)
    gate.obstacle(x,0,.74,.78)
    ironwork(gate,{x:k*half,width:half,height:2.05,rails:[.21,1.12,1.96],fold:1,lattice:true})
    for(let i=0;i<9;i++){
      const a=i*Math.PI/18,b=a+Math.PI/18
      gate.beam(half*k*Math.cos(a),2.49+1.34*Math.sin(a),0,
        half*k*Math.cos(b),2.49+1.34*Math.sin(b),0,.074,iron)
    }
    gate.beam(k*half,3.09,0,0,3.61,0,.058,iron)
  }
  gate.cyl(0,3.68,0,.22,.13,.45,'#e5d5b1',4)
  gate.cyl(0,4,0,.04,.3,.22,iron,4)
  gate.ball(0,4.17,0,.07,.11,.07,iron)
  path([[9896.8,17040],[9903.91,17040.9],[9907,17040.98],[9912.72,17041.29]],1.63)
  path([[9901,17065.7],[9919,17068],[9924.3,17074.61],[9926.21,17078.08]],2.62)
  wall(9954.96,17023.49,9973.84,17030.28,2.46,red)
  wall(9973.84,17030.28,9977.4,17049.4,2.46,red)
  // Church Heritage Record 18935, listed chest tombs: Burges south of
  // the tower, Morell north of the church, two others near the east end.
  // Plinth sizes and courses inferred. No conjectural inscriptions.
  for(const [a,b] of [[9914.8,17045.74],[9923.8,17034.98],[9937,17035.8],[9936.9,17049.45]]){
    const grave=site(0,0,a,b,.092)
    grave.box(0,.48,0,1.92,.88,.91,stone)
    for(const y of [.09,.91,1.04])grave.box(0,y,0,2.15,.135,1.13,dress)
    for(const k of sides)grave.box(0,.54,k*.459,1.4,.52,.05,'#958b78')
    grave.obstacle(0,0,2.1,1.11)
  }
}
