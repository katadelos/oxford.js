import * as T from 'three'
import {setts} from '../../landscape/sett.js'
import {material} from '../../architecture/materials.js'
import {industrialFlue} from '../../architecture/industrial.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {recordFlag} from '../../survey/streetProfile.js'
import {site} from '../../core/site.js'
import {gradeTerrain,heightAt} from '../../landscape/terrain.js'
import {angle,grid,world} from '../../survey/southRoads.js'
import {run,face,arch,pi,trim,slate,brick,iron,door,shell,opening,stack,sash} from '../../architecture/range.js'
import {path,parcel,gravel,clay} from '../../landscape/cover.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {windrush} from '../../survey/windrush.js'
import {bridgeMasonry} from './witneyBridgeMasonry.js'
import {bridgeParapets} from './witneyBridgeParapets.js'
import {bridgeHouse} from './witneyBridgeHouse.js'

const stone='#bcaa8b',ash='#d1bb99',tile='#82776a',oak='#4d3a2d',sides=[-1,1]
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
// about 82 m OD on the crown. Rise and profile estimated for c.1912.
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
  const t=face(f,x,.09)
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
      t.beam(k*u,h,.14,k*v,y,.14,.154,trim)
    }
    if(k<0)profile.absarc(0,shoulder,r,pi,0,true)
    if(stepped){
      t.cyl(2.81*k,shoulder-.17,.142,.292,.292,.16,ash,16,0,pi/2)
      t.cyl(2.81*k,shoulder-.17,.237,.157,.157,.059,trim,12,0,pi/2)
    }
  }
  profile.closePath()
  const panel=new T.Mesh(new T.ExtrudeGeometry(profile,{depth:.37,bevelEnabled:false}),
    new T.MeshLambertMaterial({color:stepped?stone:ash}))
  panel.position.z=-.29
  panel.castShadow=panel.receiveShadow=true
  t.add(panel)
  arch(t,0,shoulder,r,r,.14,.16,trim)
  const top=shoulder+r
  t.box(0,top+.05,.056,.48,.18,.42,ash)
  t.ball(0,top+.33,.056,.22,.24,.22,trim)
  opening(face(t,0,.099),0,shoulder+.38,1.74,1.76,3,3,iron)
}

const frame=material('paint',iron),millStone=material('rubble',stone)
function millLight(f,x,y,w,h){
  f.opening({id:'loom-'+x+'-'+y,kind:'fixed',x,y,width:w,height:h,lights:4,rows:5,trim:frame})
  for(const k of sides)f.box(x+k*(w/2+.09),y,.061,.19,h+.18,.16,ash)
  f.box(x,y+h/2+.113,.052,w+.46,.222,.19,ash)
  f.box(x,y+h/2+.121,.11,.274,.37,.18,trim)
}

// Smith's Bridge Street Mill. POX0069736 shows Bridge House between
// the 1899 works and the river. Keep the seven openings in three groups
// between the house and loft, with the two narrower northern bays.
function mill(g){
  const common={period:1912,wall:millStone,source:'OS SP3510SE, NHLE 1211895, POX0069736, Witney Wool Trail p20',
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
        if(k<0&&u===0&&y<3)f.door({id:'works',x,width:1.51,height:2.73,paired:true,
          fanlight:'square',fanHeight:.54,paint:oak})
        else millLight(f,x,y,1.82,2.26)
        rear.opening({id:'rear-'+x+'-'+y,kind:'fixed',x:-x,y,width:1.82,height:2.22,lights:4,rows:5,trim:frame})
      }
    }
    for(const j of sides){
      const x=mid+j*(w/2-.21)
      f.cyl(x,3.61,.17,.063,.063,8.12,iron,8)
      for(const y of [.51,3.64,7.41])f.cyl(x,y,.17,.099,.099,.092,iron,8)
    }
  }
  f.box(0,3.82,.078,f.w,.125,.196,ash)
  const {front:loft,rear:stores}=streetRange({...common,id:'witney/bridge-street-loft',
    from:[-15201,-3723.4],to:joint,depth:12.8,eaves:7.88,roof:{rise:3.1,cover:slate}})
  const bay=loft.w/4
  shapedGable(loft,-bay,3.23,false)
  for(const y of [2.08,5.78]){
    for(const k of [-1,0,1])loft.opening({id:'office-'+k+'-'+y,x:-bay+k*1.31,y,width:k?.87:1.27,height:2.09,
      lights:k?2:3,kind:'sash',rows:4})
    loft.box(-bay,y+1.21,.1,4.12,.187,.39,trim)
    loft.box(-bay,y+1.36,.123,4.34,.133,.51,ash)
    millLight(loft,bay,y,2.61,2.28)
    for(const k of sides)stores.opening({id:'store-'+k+'-'+y,kind:'fixed',x:bay*k,y,width:1.91,height:2.16,lights:4,rows:5,trim:frame})
  }
  loft.gable(bay,7.65,.05,.31,3.16,bay*2,stone,pi/2)
  opening(face(loft,bay,.21),0,8.81,1.41,1.53,3,3,iron)
  for(const k of sides)loft.beam(bay+k*bay,7.66,.21,bay,10.91,.21,.22,brick)
  const end=face(loft,-loft.w/2,-6.4,-pi/2)
  for(const x of [-4.3,0,4.3])opening(end,x,5.73,1.69,2.36,3,4,iron)
  for(let i=0;i<21;i++)end.box(-5+i*.29,.1+i*.168,.81,.32,.15,1.51,iron)
  end.beam(-5,1,1.55,1,4.44,1.55,.061,iron)
  for(let i=0;i<=5;i++)end.box(-5+i*1.17,.55+i*.67,1.55,.052,1.01,.052,iron)
  door(face(end,0,.02),3.92,1.87,2.83,oak)
  const chimney=site(0,0,-15166.4,-3696,0)
  chimney.box(0,2.4,0,4,6.7,4,stone)
  chimney.cyl(0,17,0,1.09,1.94,25.6,stone,12)
  for(const y of [5.56,28.62,29.8])chimney.cyl(0,y,0,y<6?2.4:1.34,y<6?2.45:1.39,.41,ash,12)
  industrialFlue(chimney,30.065,.93,12,'#302c2a')
  chimney.block(0,0,4,4)
  for(const [x,z,X,Z,d,h] of [
    [-15215,-3679,-15155,-3623,10.41,5.36],[-15206,-3690,-15142,-3630,10.74,6.27],
    [-15176,-3717,-15111,-3653,12.18,5.98],[-15162,-3732,-15098,-3667,10.35,5.41]
  ]){
    const r=run(x,z,X,Z)
    const back=shell(r,d,h,2.31,stone,x===-15215?tile:slate)
    for(const side of [r,back])for(let i=0;i<16;i++){
      const u=r.w*((i+.5)/16-.5)
      if(i%8===0)door(side,u,2.47,3.06,oak)
      else opening(side,u,h*.54,2.29,2.75,4,4,iron)
    }
    for(const k of sides)for(const u of [-2.23,2.23])opening(face(r,k*r.w/2,-d/2,k*pi/2),u,2.6,2,2.8,4,4,iron)
  }
  // Three broadleaf marks across the bridge, immediately
  // upstream on the opposite side of the road. OS SP3510SE.
  for(const p of [[-15260,-3731,13.6],[-15248,-3719,15.4],[-15235,-3709,14.2]])
    broadleaf(g,...p,true)
  parcel([[-15225,-3688],[-15191,-3731],[-15102,-3666],[-15147,-3628]],gravel)
}

// Smithy island and Witney Gas & Coke Co. works from the OS plan.
// Two tank diameters from the plate; guide frames, retort fittings,
// level of the telescoping bells and smithy doors conjectural.
function trades(){
  const smithy=run(-15404,-3194.2,-15402,-3165.8)
  shell(smithy,7.82,4.01,2.33,stone,tile)
  for(const x of [-11.3,-6.2,2.9,11.36])opening(smithy,x,1.81,1.64,1.49,3,2)
  for(const x of [-1.66,7.32]){
    door(smithy,x,3.08,3.21,oak)
    for(const k of sides)smithy.box(x+k*.74,1.55,.24,.07,3.07,.08,iron)
  }
  stack(smithy,-8.6,6.61,-3.9,3,brick)
  const end=face(smithy,smithy.w/2,-3.91,pi/2)
  door(end,1.68,1.01,2.29,oak)
  sash(end,-1.44,1.61,1.4,1.67)
  parcel([[-15387,-3255],[-15277,-3251],[-15276,-3219],[-15364,-3223]],clay)
  path([[-15395,-3276],[-15361,-3266],[-15329,-3252],[-15290,-3241]],3.2)
  for(const [x,z,r,h] of [[-15330,-3240,6.93,6.8],[-15290,-3230,5.37,4.61]]){
    const f=site(0,0,x,z)
    f.block(0,0,r*1.86,r*1.86)
    f.cyl(0,-.33,0,r+.39,r+.45,2.09,brick,28)
    f.cyl(0,h/2,0,r,r,h,'#464946',32)
    f.cyl(0,h+.33,0,r*.54,r,.66,'#595952',32)
    for(const y of [.74,h*.53,h-.24])f.cyl(0,y,0,r+.12,r+.12,.16,iron,32)
    for(let i=0;i<12;i++){
      const q=i*pi/6,p=face(f,Math.sin(q)*(r+.23),Math.cos(q)*(r+.23),q)
      p.box(0,5,0,.19,10,.19,iron)
      for(const y of [5.3,9.65])p.beam(0,y,0,(r+.23)*.5,y,-(r+.23)*.134,.11,iron)
      p.beam(0,.83,0,(r+.23)*.5,5.3,-(r+.23)*.134,.082,iron)
    }
  }
  for(const [x,z,X,Z,d,h] of [[-15343,-3244,-15341,-3253,12,5.16],[-15391,-3236,-15363,-3239,4.78,3.1],[-15363,-3244,-15356,-3246,5,3.57]]){
    const f=run(x,z,X,Z)
    shell(f,d,h,2.26,brick,slate)
    door(f,-f.w*.24,2.27,2.68,oak)
    opening(f,f.w*.25,1.84,1.66,1.85,3,3,iron)
  }
}
export function witneyBridge(g){
  bridge()
  bridgeHouse(level)
  mill(g)
  trades()
  for(let i=0;i<windrush.length;i++){
    const [x,z]=windrush[i]
    if(z< -3530||z> -1300||(z> -3200&&z< -3090)||(z> -2810&&z< -2640)||i%4===0)continue
    tree(g,x+(i%2?12:-13),z,8+i%8,i)
  }
}
