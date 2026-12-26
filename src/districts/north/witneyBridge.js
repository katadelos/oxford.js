import * as T from 'three'
import {setts} from '../../landscape/sett.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {jointedPassage} from '../../architecture/masonry/jointedPassage.js'
import {wallInfill,gableFace} from '../../architecture/gable.js'
import {hoodMould} from '../../architecture/hood.js'
import {carving} from '../../architecture/ornament/relief.js'
import {steamWorks,smithyIsland,gasWorks} from './witneyBridgeWorks.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {recordFlag} from '../../survey/streetProfile.js'
import {site} from '../../core/site.js'
import {gradeTerrain,heightAt} from '../../landscape/terrain.js'
import {angle,grid,world} from '../../survey/southRoads.js'
import {run,face,gradedSill,pitch,pi,trim,slate,brick,iron} from '../../architecture/range.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {windrush} from '../../survey/windrush.js'
import {bridgeMasonry} from './witneyBridgeMasonry.js'
import {bridgeParapets} from './witneyBridgeParapets.js'
import {bridgeHouse} from './witneyBridgeHouse.js'

const stone='#bcaa8b',ash='#d1bb99',oak='#4d3a2d',sides=[-1,1]
const a=-15236.6,b=-3689.8,t=-.956,c=Math.cos(t),s=Math.sin(t)
const ends=sides.map(k=>heightAt(...world(a+15*k*c,b+15*k*s)))
export {ends as witneyEnds}

// The 4 m terrain grid interpolates the banks through the road ends.
// Carry the surveyed street levels from beyond the cut to each abutment.
export function gradeBridge(){
  for(const k of sides)ends[Number(k>0)]=heightAt(...world(a+19*k*c,b+19*k*s))
  gradeTerrain(a-23,b-25,a+23,b+25,(u,v,h)=>{
    const [A,B]=grid(u,v)
    const x=(A-a)*c+(B-b)*s,z=(B-b)*c-(A-a)*s,r=Math.abs(x)
    const weight=Math.max(0,Math.min(1,(r-10)*2,(21-r)/3,(12-Math.abs(z))/3))
    return h+weight*(ends[Number(x>0)]-h)
  })
}
// OS SP3510SE, BM 273.7 ft on the parapet. EA SP3510 DSM reads
// about 82 m OD on the crown. Rise and profile estimated for c.1905.
function level(x){
  return 18.10+(ends[Number(x>0)]-18.10)*Math.pow(Math.abs(x)/15,1.6)
}
const kerb=3.92,edge=5.655
// Continue the flagged apron along the same frontage past the mill join.
const frontage=x=>6.77054+(x-5.1478)*.52132/7.98233
export function witneyDeck(A,B){
  const x=(A-a)*c+(B-b)*s,z=(B-b)*c-(A-a)*s
  if(Math.abs(x)>15||z< -edge||z>(x>=5.15?frontage(x):edge))return null
  return level(x)+(Math.abs(z)>kerb?.085:0)
}

// POX0170214 looking north and POX0442762 in reverse. Broad flags
// and a narrow kerb. Infer the surface from the two adjoining streets.
function bridge(){
  const f=site(0,0,a,b,t)
  bridgeMasonry(f,level)
  const positions=[],uv=[],indices=[],tints=[]
  const flags=['#bcb19e','#b5aa98','#c3b7a4','#b7ae9e','#b9af9d']
  const strips=[-kerb,-3.52,3.52,kerb]
  for(let i=-15;i<=15;i++){
    const h=level(i)-f.height
    for(const z of strips){
      const n=positions.length/3
      positions.push(i,h,z)
      uv.push(z/4,i/4)
      const light=Math.abs(z)===kerb?.65:1
      tints.push(light,light*.95,light*.89)
      if(i<15&&z<kerb)indices.push(n,n+1,n+4,n+4,n+1,n+5)
    }
    if(i===15)break
    const x=i+.5,slope=Math.atan(level(i+1)-level(i)),length=1/Math.cos(slope)
    const y=(level(i)+level(i+1))/2-f.height
    const outer=i<5?edge:frontage(i+1)+.02
    // Sink the backing just below the setts and close the joints below
    // the paving, including the projecting apron at Bridge House.
    const start=i===5?5.15:i
    f.box(x,y-.107,0,length+.003,.186,edge*2,'#867c6f',0,slope)
    if(i>=5)f.box((start+i+1)/2,y-.107+(start-i)*Math.tan(slope)/2,
      (outer+edge)/2,(i+1-start)*length,.186,outer-edge,'#867c6f',0,slope)
    for(const k of sides){
      const end=k<0?edge:outer
      // A shallow mortar bed keeps narrow joints from reading as
      // deep black slots at grazing angles along the kerb.
      f.box(x,y+.03,k*((end+kerb)/2+.012),length+.002,.096,end-kerb-.038,'#998e7d',0,slope)
      const slab=(lo,hi,from,row)=>{
        const dx=i+1-from,mid=i+1-dx/2
        f.box(mid,y+.03+(mid-x)*Math.tan(slope),k*(lo+hi)/2,
          length*dx-.012,.11,hi-lo-.009,row===0?'#c7baa5':flags[(i+15+row*2+k+1)%5],0,slope)
      }
      slab(kerb,kerb+.19,i,0)
      slab(kerb+.19,4.87,i,1)
      slab(4.87,edge,i,2)
      if(end>edge){
        slab(edge,6.29,start,3)
        slab(6.29,end,start,4)
      }
    }
  }
  const road=new T.BufferGeometry()
  road.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  road.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  road.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  road.setIndex(indices)
  road.computeVertexNormals()
  const surface=new T.Mesh(road,new T.MeshLambertMaterial({map:setts(),vertexColors:true}))
  surface.receiveShadow=true
  f.add(surface)
  // Clip the exposed flags to each pier, sill and return. The apron
  // follows the projecting plinth of Bridge House up to the mill.
  function register(from,to,z,half){
    const k=Math.sign(z),width=Math.abs(z)-half-kerb
    const p=f.point((from+to)/2,k*(kerb+width/2))
    recordFlag(...world(...p),-angle-t,to-from,width,k,ends,true)
  }
  const apron=bridgeParapets(f,level,recordFlag&&register)
  if(recordFlag)for(let x=apron;x<15;){
    const next=Math.min(15,x<13.13?13.13:15,x+.5)
    register(x,next,frontage((x+next)/2),x<13.13?.085:0)
    x=next
  }
}

// NHLE 1211895 and Witney Wool Trail (2019) p.20, street view.
// The three curved pediments screen seven openings (3, 2, 2).
// Two further bays to their left complete the nine-bay elevation.
// Keep the keyed heads, omit the conversion's new glazing and board.
function shapedGable(f,x,rise,stepped){
  const t=face(f,x,.217)
  const base=7.58,r=stepped?2.29:2.31,shoulder=base+rise-r
  const w=stepped?3.8:2.39
  const profile=new T.Shape()
  profile.moveTo(-w,base)
  for(const k of sides){
    const steps=[[w,base],[w,shoulder-.89],[3.14,shoulder-.89],
      [3.14,shoulder-.39],[2.77,shoulder-.39],[2.77,shoulder],[r,shoulder]]
    const points=stepped?steps:[[w,base],[w,shoulder],[r,shoulder]]
    if(k>0)points.reverse()
    for(let i=0;i<points.length;i++){
      const [u,h]=points[i]
      profile.lineTo(k*u,h)
      if(!i)continue
      const [v,y]=points[i-1]
      t.beam(k*u,h,.035,k*v,y,.035,.154,trim)
    }
    if(k<0)profile.absarc(0,shoulder,r,pi,0,true)
    if(stepped){
      // The shoulder curls back into the step below the arc.
      const v=carving(t,{x:k*2.79,y:shoulder-.19,colour:ash})
      const spiral=[]
      for(let i=0;i<=17;i++){
        const a=pi*i/7,r=.332-.016*i
        spiral.push([k*r*Math.cos(a),r*Math.sin(a),.075])
      }
      v.tube(spiral,.064,{steps:5})
    }
  }
  profile.closePath()
  const width=1.74,height=1.76,y=shoulder+.38
  const hole=new T.Path()
  hole.moveTo(-width/2,y-height/2)
  hole.lineTo(-width/2,y+height/2)
  hole.lineTo(width/2,y+height/2)
  hole.lineTo(width/2,y-height/2)
  hole.closePath()
  profile.holes.push(hole)
  const {vertices,pose}=wallInfill(t,millStone)
  const panel=new T.ExtrudeGeometry(profile,{depth:.37,bevelEnabled:false,curveSegments:10})
  panel.translate(0,0,-.37).applyMatrix4(pose)
  vertices.push(...panel.attributes.position.array)
  hoodMould(t,{spring:shoulder,radius:r,rise:r,thickness:.188,colour:trim})
  // The same contour sets the physical opening and the rebate.
  t.cut=()=>-.12
  const attic=f.elevation('dutch-'+x,t,{width:w*2,base,top:shoulder+r})
  attic.opening({id:'attic',x:0,y,width,height,kind:'fixed',lights:3,rows:3,trim:frame})
  t.box(0,y+height/2+.116,.042,width+.45,.229,.182,ash)
  t.box(0,y+height/2+.162,.123,.243,.344,.149,trim)
  const top=shoulder+r
  t.box(0,top+.05,.056,.48,.18,.42,ash)
  t.ball(0,top+.33,.056,.22,.24,.22,{ornament:trim})
}

const frame=material('paint','#ded6c4'),millStone=material('ashlar','#ab9b83')
function millLight(f,x,y,w,h){
  f.opening({id:'loom-'+x+'-'+y,kind:'fixed',x,y,width:w,height:h,lights:3,rows:3,trim:frame})
  f.box(x,y+h*.17,-.065,w-.092,.076,.094,frame)
  for(const k of sides)f.box(x+k*(w/2+.09),y,.061,.19,h+.18,.16,ash)
  f.box(x,y+h/2+.113,.052,w+.46,.222,.19,ash)
  f.box(x,y+h/2+.121,.11,.274,.37,.18,trim)
}

// Smith's Bridge Street Mill. POX0069736 shows Bridge House between
// the 1899 works and the river. Keep the seven openings in three groups
// between the house and loft, with the two narrower northern bays.
function mill(g){
  const common={period:1905,wall:millStone,source:'OS SP3510SE, NHLE 1211895, POX0069736, POX0134009 (1905), Witney Wool Trail p20',
    inferred:'Party lines, roof heights and iron glazing. Earlier river wings, sheds and chimney estimated.'}
  const joint=[-15207.47,-3715.56]
  const {front:f,rear}=streetRange({...common,id:'witney/bridge-street-mill',
    from:joint,to:[-15223.07,-3696.32],depth:12.6,eaves:7.76,roof:{rise:3.36,cover:slate}})
  f.box(0,-1.71,-6.3,f.w,1.45,12.6,stone)
  const w=f.w/3
  for(const k of [-1,0,1]){
    const mid=k*w
    shapedGable(f,mid,3.77,true)
    for(const u of k<0?[-2.56,0,2.56]:[-1.81,1.81]){
      const x=mid+u
      for(const y of [2.06,5.62]){
        if(k<0&&u===0&&y<3)f.door({id:'works',x,width:1.51,height:2.73,sill:gradedSill(f,x,1.51,.161),paired:true,
          fanlight:'square',fanHeight:.54,paint:oak})
        else millLight(f,x,y,1.82,2.26)
        rear.opening({id:'rear-'+x+'-'+y,kind:'fixed',x:-x,y,width:1.82,height:2.22,lights:4,rows:5,trim:frame})
      }
    }
    for(const j of k<1?[-1]:sides){
      const x=mid+j*(w/2-.21)
      f.cyl(x,3.61,.17,.063,.063,8.12,iron,8)
      for(const y of [.51,3.64,7.41])f.cyl(x,y,.17,.099,.099,.092,iron,8)
    }
  }
  f.box(0,3.82,.078,f.w,.125,.196,ash)
  // POX0134009 puts a broad arched entrance under the plain
  // northern gable, then the round head and three sash boxes. The
  // door is open for a delivery. The unseen rear bed is inferred.
  const gateLine=run(-15201,-3723.4,...joint)
  const bay=gateLine.w/4,depth=12.8,eaves=7.88
  const office=face(gateLine,bay,0),gate=face(gateLine,-bay,0)
  gate.w=office.w=2*bay
  const spec={...common,depth,eaves,roof:{rise:3.1,cover:slate}}
  const {front:loft,rear:stores}=streetRange({...spec,id:'witney/bridge-street-loft'},office)
  shapedGable(loft,0,3.23,false)
  for(const y of [2.08,5.78]){
    for(const k of [-1,0,1])loft.opening({id:'office-'+k+'-'+y,x:k*1.31,y,width:k?.87:1.27,height:2.09,
      lights:k?2:3,kind:'sash',rows:4})
    loft.box(0,y+1.21,.1,4.12,.187,.39,trim)
    loft.box(0,y+1.36,.123,4.34,.133,.51,ash)
    stores.opening({id:'store-1-'+y,x:0,y,width:1.91,height:2.16,lights:4,rows:5,trim:frame,kind:'fixed'})
  }
  const model=building(gate,{...spec,width:gate.w,id:'witney/bridge-street-mill-gate'})
  const [front,back]=jointedPassage(model,gate,{...spec,width:4.16,spring:3.53,rise:1.21,
    ring:{band:.31,depth:.37,base:-.54,rows:9,scale:'medium',count:17}})
  // The lintel of the small attic opening sits beneath the brick
  // coping. Use a true cut through the projecting gable.
  const screen=face(front,0,.181)
  gableFace(screen,{width:gate.w,base:7.64,eaves,wall:millStone,rise:3.01})
  const attic=front.elevation('plain-gable',screen,{width:gate.w,base:7.64,top:10.89})
  attic.opening({id:'light',x:0,y:8.91,width:1.23,height:1.37,kind:'fixed',lights:3,rows:3,trim:frame})
  for(const k of sides){
    gate.beam(k*bay,7.95,.147,0,10.97,.147,.22,brick)
    const leaf=face(gate,k*1.976,-1.47,-k*pi/2)
    leaf.box(0,1.764,0,2.018,3.45,.136,oak)
    leaf.obstacle(0,0,2.018,.136)
    for(const y of [.59,2.96])leaf.box(0,y,.094,1.88,.113,.047,iron)
  }
  back.opening({id:'store--1-5.78',x:0,y:6.42,width:1.91,height:1.79,kind:'fixed',lights:4,rows:4,trim:frame})
  pitch(gate,0,eaves,-depth/2,gate.w,depth,3.1,slate,millStone,[-1])
  steamWorks(gate,depth)
  // Three broadleaf marks across the bridge, immediately
  // upstream on the opposite side of the road. OS SP3510SE.
  for(const p of [[-15260,-3731,13.6],[-15248,-3719,15.4],[-15235,-3709,14.2]])
    broadleaf(g,...p,true)
}

export function witneyBridge(g){
  bridge()
  bridgeHouse(level)
  mill(g)
  smithyIsland()
  gasWorks()
  for(let i=0;i<windrush.length;i++){
    const [x,z]=windrush[i]
    if(z< -3530||z> -1300||(z> -3200&&z< -3090)||(z> -2810&&z< -2640)||i%4===0)continue
    tree(g,x+(i%2?12:-13),z,8+i%8,i)
  }
}
