import {Color} from 'three'
import {figureRelief} from '../architecture/ornament/figureRelief.js'
import {facingDepth} from '../core/facade.js'
import {pitch,passage,face,pi,sides,stack,gradedSill} from '../architecture/range.js'
import {streetRange,stoneLight,gateTower} from '../architecture/stoneRange.js'
import {material} from '../architecture/materials.js'
import {building} from '../architecture/building.js'
import {crossGable,gableFace} from '../architecture/gable.js'
import {gothicOrder,battlement} from '../architecture/gothic/orders.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {course} from '../architecture/geometry/moulding.js'

const wall=material('rubble','#b39d7e'),dress=material('weatheredAshlar','#c4ad8a')
const roof=material('slate','#72695f'),stone='#d0ba94',trim='#dfcba7',lead='#575554'
const record={period:1910,source:'OS 25-inch. Taunt POX0097868, POX0097857, POX0098165. POX0411073 and POX0280473 for surviving openings.',
  inferred:'Sills, kitchen and service yard elevations, roof pitches and interior divisions.'}
function range(m,id,x,z,yaw,width,depth,eaves,rise,ends,finish=wall){
  const f=face(m,x,z,yaw)
  f.w=width
  return streetRange({...record,id,depth,eaves,wall:finish,roof:{cover:roof,rise},gableEnds:ends},f)
}
function hallLight(f,order,x,i){
  const light={tiers:[{head:2.55,arch:.44,rise:.44},{lights:[{rise:.21},{rise:.21}],mullion:.071}]}
  order.window(f,{id:'hall-'+i,x,sill:1.26,width:2.22,height:3.86,rise:.64,
    jamb:.135,mullion:.124,pitch:.192,design:{lights:[light,light]}})
  order.label(f,{x,spring:4.48,width:2.38,rise:.72,drop:.14})
}

const lip=[[0,0],[.079,.012],[.126,.066],[.168,.069],[.17,.142],[.02,.195],[0,.195]]
function band(f,y,a=-f.w/2,b=f.w/2){
  course(f,new Color(stone),[[a,y,0],[b,y,0]],lip)
}
function door(f,x,id='door'){
  const sill=gradedSill(f,x,1.3)
  f.door({id,x,sill,width:1.16,height:2.19,paint:'#413127'})
  f.box(x,sill-.09,.16,1.49,.18,.46,stone)
  f.ball(x+.38,sill+1,.017,.045,.045,.068,'#987347')
}
function drain(f,x,h){
  f.cyl(x,h/2,.17,.054,.061,h,lead,8)
  f.box(x,h-.12,.18,.28,.25,.31,lead)
  for(let y=.49;y<h;y+=2.18)f.box(x,y,.12,.155,.071,.23,lead)
}
// Taunt POX0098143 fixes Pope above the screens entry. Thomas
// POX0280089 shows a three-quarter length figure, cap, gathered sleeves,
// fur borders and hands meeting at the waist. The curved ledge is its bed.
function founder(f){
  f.part('founder',{kind:'statue',x:0,y:4.81,width:1.64,height:1.85})
  f.aperture({x:0,base:4,top:5.62,width:1.34,part:'founder'})
  f.box(0,4.81,-.108,1.34,1.62,.04,'#887659')
  for(const k of sides){
    f.box(k*.743,4.81,.103,.154,1.72,.32,dress)
    f.box(k*.743,5.31,.15,.21,.1,.4,stone)
  }
  for(const y of [3.94,5.69]){
    f.box(0,y,.124,1.95,.132,.56,stone)
    f.cyl(0,y,.078,.59,.52,.131,stone,24)
  }
  figureRelief(f,{x:0,y:5.31,z:.19,scale:1.42,compression:.86,bow:.078,colour:'#d7c3a2',
    hands:[[-.027,.982,.229],[.044,1.016,.244]],dress({joint,loft,line,oval}){
      joint(0,.91)
      loft([[.62,.289,.174],[.85,.224,.138],[1,.174,.14],[1.32,.231,.142],[1.424,.159,.109],
        [1.45,.073,.075]],'white',40,(p,t,j)=>{p[2]+=.011*Math.sin(t*16+j*.17)})
      for(const k of sides){
        line('white',.041,[[.162*k,.63,.146],[.102*k,.88,.146],[.139*k,1.37,.116],[.118*k,1.4,.01]],0,9)
        oval('white',k*.234,1.243,.023,.101,.153,.119)
        oval('white',k*.195,1.002,.163,.103,.097,.102)
      }
      for(let j=0;j<5;j++)oval('white',0,1.076+.064*j,.146,.013,.015,.016)
      joint(3,.79)
      loft([[1.635,.112,.11],[1.666,.154,.147],[1.702,.149,.144],[1.744,.103,.113],[1.749,0,0]],'white')
    }})
}
function hall(m,order){
  const {front:f,rear}=range(m,'trinity/hall',-3.25,-14.16,pi/2,18.4,8.9,9.52,2.67,undefined,dress)
  const tower=face(m,-3.25,-25.0375,pi/2)
  tower.w=3.355
  const model=building(tower,{...record,id:'trinity/screens',width:tower.w,eaves:9.52,depth:8.9,wall:dress})
  const [portal,back]=gateTower(model,tower,{depth:8.9,eaves:9.52,radius:1.02,spring:2.14,rise:.47,wall:dress})
  pitch(tower,0,9.52,-4.45,tower.w,8.9,2.67,roof,dress,[1])
  founder(portal)
  order.label(portal,{width:2.54,spring:2.93,drop:.61})
  const axes=[-.91,3.04,6.99]
  axes.forEach((x,i)=>hallLight(f,order,x,i))
  order.buttresses(f,{axes:[-2.94,1.06,5.01,8.95],base:-.52,stages:[
    {top:.91,width:.79,depth:.85},{top:3.56,width:.55,depth:.66},{top:6.05,width:.46,depth:.48}]})
  band(f,.72,-7.01,9.18)
  // The south bay has a straight transom and a light on each return.
  const bay=facetedBay(f,face(f,-5.03,0),{id:'oriel',base:-.52,top:5.76,wall:dress,
    plan:[[-1.49,0],[-1.49,1.05],[1.49,1.05],[1.49,0]]})
  f.obstacle(-5.03,.52,2.98,1.05)
  const pane={tiers:[{head:2.24,rise:.29,cusps:3},{rise:.31,cusps:3}]}
  for(const p of bay.leaves)order.window(p,{id:'great',x:0,width:p.w-.27,sill:1.21,height:4.22,
    rise:.134,design:{lights:Array(p===bay.front?3:1).fill(pane)}})
  for(const y of [.84,5.51])bay.band(y,new Color(trim),lip)
  for(const p of bay.leaves)battlement(p,{from:[-p.w/2,5.74],to:[p.w/2,5.74],low:.15,high:.44,count:p===bay.front?4:1})
  door(f,-8.04)
  stoneLight(f,'stair',-8.04,4.28,1.14,1.89,2)
  drain(f,1.06,9.45)
  for(const p of [f,portal,rear,back]){
    band(p,6.19)
    const count=p.w>5?7:1
    for(let i=0;i<count;i++){
      const x=(i+.5-count/2)*p.w/count
      order.window(p,{id:'loft-'+i,x,sill:7.4,width:1.42,height:1.61,rise:.134,
        design:{lights:[{rise:.138,round:true},{rise:.138,round:true}]}})
      order.label(p,{x,width:1.61,spring:9.045,drop:.2,stops:false})
    }
    battlement(p,{from:[-p.w/2,9.51],to:[p.w/2,9.51],count:count*2,low:.29,high:.765})
  }
  for(const x of [-6,-2,2,6])stoneLight(rear,'west-'+x,x,3.57,1.85,3.07,3)
}
// The paired lights are distinctly uneven. Count from north: a single,
// two isolated pairs, then five closely spaced pairs (Taunt POX0098122).
function library(m,order){
  const d=8.11,w=30.085,h=7.33
  const s=face(m,18.985,-20.0025,-pi/2)
  const b=building(s,{...record,id:'trinity/library',width:w,eaves:h,depth:d,wall})
  const a=4.16
  const p=face(s,a,0)
  p.w=2.48
  passage(p,d,3.23,.877,1.97,.68,stone)
  b.part('garden-door',{kind:'passage',x:a,y:1.325,width:1.754,height:2.65,depth:d})
  for(const [l,r] of [[-w/2,a-1.24],[a+1.24,w/2]]){
    const cut=l===-w/2?facingDepth:0
    s.box((l+r+cut)/2,1.115,-d/2,r-l-cut,4.23,d-2*facingDepth,wall)
    s.block((l+r)/2,-d/2,r-l,d)
  }
  s.box(facingDepth/2,(h+3.23)/2,-d/2,w-facingDepth,h-3.23,d-2*facingDepth,wall)
  pitch(s,0,h,-d/2,w,d,4.02,roof,wall,[1])
  // The exposed end beyond Garden Quad (Taunt POX0098201).
  const end=face(s,-w/2,-d/2,-pi/2)
  gableFace(end,{width:d,base:-1,eaves:h,rise:4.02,wall})
  const north=b.elevation('north-gable',end,{width:d,base:-1,top:h+4.02})
  for(const [j,y] of [1.92,5.24,8.52].entries())stoneLight(north,'end-'+j,0,y,1.43,1.74,2,0)
  for(const k of sides)end.beam(k*d/2,h,.035,0,h+4.08,.035,.174,stone)
  end.box(0,11.81,0,.123,1.08,.14,trim)
  end.box(0,11.99,0,.667,.119,.14,trim)
  for(const k of sides){
    const g=k===1?s:face(s,0,-d,pi)
    const f=b.elevation(k===1?'front':'garden',g,{base:3.23,skin:true})
    const left=b.elevation(k===1?'north':'south-back',face(g,k*(-w/2+a-1.24)/2,0),{base:-1,top:3.23,width:w/2+a-1.24,skin:true})
    const right=b.elevation(k===1?'south':'north-back',face(g,k*(w/2+a+1.24)/2,0),{base:-1,top:3.23,width:w/2-a-1.24,skin:true})
    band(f,3.66)
    g.box(0,h-.08,.03,w,.16,.29,lead)
    if(k===1){
      for(const [i,x] of [-5.84,-4.02,-.27,3.82,6.18,8.31,10.6,12.94].entries()){
        const n=i?2:1
        order.window(f,{id:'books-'+i,x,sill:4.07,width:n*.62,height:2.35,rise:.095,
          jamb:.081,mullion:.104,design:{lights:Array(n).fill({rise:.36,cusps:3})}})
      }
      door(left,-3.8+6.06125)
      door(right,3.52)
      for(const [x,n] of [[-5.91,2],[-.6,2],[1.64,2],[7.08,3],[9.22,1],[11.37,3]])
        stoneLight(x<a?left:right,'room-'+x,x+(x<a?6.06125:-10.22125),1.93,n*.46,1.63,n,0)
      for(const [i,x] of [-3.74,1.43,5.99,10.55].entries()){
        const dorm=crossGable(f,'dormer-'+i,{x,z:-.43,base:7.91,width:2.33,eaves:9.51,rise:1.37,depth:3.8,wall,cover:roof,coping:'#584838'})
        dorm.opening({id:'casement',kind:'casement',x:0,y:8.76,width:1.94,height:1.36,lights:4,rows:4,trim:material('paint','#594736')})
        for(const u of sides)dorm.box(u*1.12,8.66,-.79,.12,1.6,1.58,wall)
        dorm.box(0,7.88,-.39,2.42,.13,.94,stone)
      }
      drain(f,5.24,h)
    }else{
      // POX0098165, east from the President's garden. Two stair gables
      // interrupt the run of timber dormers and paired flue stacks.
      for(const [i,x] of [-13,-9.7,-6.48,-2.94,.63,4.14,7.26,10.4,13.25].entries()){
        const stair=i===3||i===5
        if(x< -5.4||x> -2.92)stoneLight(x< -5.4?right:left,'garden-'+i,x+(x< -5.4?10.22125:-6.06125),1.89,stair?.68:1.21,1.66,stair?1:2,0)
        stoneLight(f,'upper-'+i,x,5.44,stair?.65:1.31,1.98,stair?1:2,0)
        if(i===0||i===2||i===8)continue
        const dorm=crossGable(f,'gable-'+i,{x,z:stair?.08:-.37,base:h,width:stair?3.44:2.46,eaves:9.12,rise:1.5,depth:3.94,wall,cover:roof})
        stoneLight(dorm,'head',0,8.33,stair?.71:1.67,1.36,stair?1:2,0)
        for(const u of sides)dorm.box(u*(dorm.w/2-.08),8.23,-.87,.16,1.84,1.74,wall)
      }
      for(const x of [-6.47,1.69,9.23])stack(g,x,11.29,-3.93,3,stone)
    }
  }
}
export function durham(m){
  const order=gothicOrder(m,{stone,trim,edge:'#a28d70',style:'perpendicular'})
  service(m)
  hall(m,order)
  library(m,order)
  order.finish()
}

// POX0098179, 1907. Five stations on the common-room return to the
// Fellows' garden. The ground-floor door lies at the Balliol end.
function service(m){
  const {front:f,rear,ends}=range(m,'trinity/common-room',-12.025,2.31,0,17.55,7.27,9.09,2.84,[-1])
  for(const [i,x] of [-7.14,-3.88,-.46,2.98,6.36].entries()){
    for(const [j,y] of [1.68,4.61,7.56].entries()){
      if(i===0&&!j)door(f,x)
      else f.opening({id:'room-'+i+'-'+j,kind:'sash',x,y,width:1.18,height:j===1?2.22:1.76,lights:3,rows:j===1?6:4})
    }
  }
  for(const y of [2.96,6.04,8.86])band(f,y)
  for(const x of [-5.58,4.91])drain(f,x,9.03)
  for(const x of [-6,-3,0,3,6])stoneLight(rear,'attic-'+x,x,7.83,1.22,1.56,2,0)
  for(const y of [1.71,4.7,7.67])stoneLight(ends[-1],'gable-'+y,0,y,1.4,1.81,2)
  stack(f,-4.38,12.22,-3.7,3,stone)
  // Kitchen yard. Leave the screens passage clear at the north end.
  const k=range(m,'trinity/kitchen',-16.475,-20.76,pi,8.65,15.8,6.13,2.31,sides)
  door(k.front,1.82)
  for(const x of [-2.9,-.38,2.1])stoneLight(k.front,'loft-'+x,x,4.46,1.26,1.43,2)
  for(const x of [-6,-2.83,.22,3.3,6.18]){
    for(const y of [1.88,4.53])stoneLight(k.ends[1],'west-'+x+'-'+y,x,y,1.41,1.63,2)
  }
  stack(k.front,-1,9.1,-7.7,4,'#9b7154')
  const yard=range(m,'trinity/scullery',-16.475,-26.715,0,8.65,6.3,4.96,2.44,[-1])
  door(yard.front,-2.92)
  for(const x of [-.58,2.56]){
    stoneLight(yard.front,'service-'+x,x,2.09,1.83,2.04,3)
    stoneLight(yard.rear,'back-'+x,x,2.09,1.31,1.58,2)
  }
}
