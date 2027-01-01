import {pillarBox} from '../../architecture/letterBoxes.js'
import {material} from '../../architecture/materials.js'
import {intersect,line,offset} from '../../architecture/geometry/settingOut.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {prism} from '../../architecture/geometry/solids.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {turlShops,turlBend,bendDepths} from './turlShops.js'
import {framedSash} from '../../core/sash.js'
import {site} from '../../core/site.js'
import {marketGrid,edge as hallEdge} from '../../survey/marketSurvey.js'
import {front as innFront,depth as innDepth} from '../../survey/maidenhead.js'

// West side of the Turl, 1908. Plot tails and the kink at the Mitre entry
// follow the OS 25-inch city plate. Earth at 441,216 (plan and both obliques)
// and EA DSM minus DTM: about 9–11 m over the inn, 12–14 m south of the entry.
// Exclude the present infill over the northern court and the modern white shed.
// The roof coverings, displays, lost yard elevations and shop colours are inferred.
const brick='#a1664e',ash='#ccb693',ivory='#ede1c5',oak='#4c3326',glass='#354449'
const slate='#525255',tile='#81513d',lead='#454343'
const both=[-1,1],pi=Math.PI

function range(a,b,A,B){
  const w=Math.hypot(A-a,B-b)
  return {...site(0,0,(a+A)/2,(b+B)/2,Math.atan2(B-b,A-a)),w}
}
function sash(s,x,y,z,w,h,n=2,face=1){
  framedSash(s.box,x,y,z,w,h,glass,ivory,ash,n,2,face)
}
function roof(s,d,h,r,color){
  const pitch=Math.atan2(2*r,d)
  for(const k of both){
    s.gable(k*(s.w/2-.09),h,-d/2,.18,r,d,color)
    s.box(0,h+r/2,(k-2)*d/4,s.w+.07,.15,Math.hypot(d/2,r)+.24,slate,0,0,k*pitch)
  }
  s.box(0,h+r,-d/2,s.w+.08,.16,.19,lead)
}
function stack(s,x,y,z){
  s.box(x,y,z,.66,2.9,1.06,brick)
  s.box(x,y+1.36,z,.82,.23,1.22,ash)
  for(const k of both)s.cyl(x,y+1.72,z+k*.25,.126,.17,.58,tile,8)
}
// Service buildings face the lanes, not the street. Keep the narrow cuts
// between successive shop tails and grade the sills individually.
function wing(a,b,A,B,d,h,r,wall=brick,blind=0){
  const s=range(a,b,A,B),w=s.w
  s.box(0,h/2-.4,-d/2,w,h+.8,d,wall)
  s.block(0,-d/2,w,d)
  roof(s,d,h,r,wall)
  wingFront(s,d,h,r,w,blind)
}
function wingFront(s,d,h,r,backWidth,blind=0){
  const w=s.w
  if(h>5)stack(s,w/2-.61,h+r*.55,-d*.55)
  const count=Math.max(1,Math.floor(w/2.65))
  for(let i=blind;i<count;i++){
    const u=w*((i+.5)/count-.5)
    if(i===blind){
      s.box(u,1.06,.055,1.42,2.41,.13,oak)
      for(const y of [.48,1.83])s.box(u,y,.14,1.38,.12,.09,lead)
      s.box(u,2.35,.08,1.65,.2,.28,ash)
    }else sash(s,u,1.69,0,1.18,1.29,3)
    if(h>4.85)for(const k of both){
      if(k<0&&u+.6>backWidth-w/2)continue
      sash(s,u,h-1.42,k>0?0:-d,1.03,1.29,2,k)
    }
  }
  s.box(0,h,.11,w,.16,.19,lead)
  s.cyl(w/2-.19,h/2,.17,.074,.074,h,lead,7)
}

// The last market aisle runs into the taller southern service wing at
// a slight skew. Cut the wall and both slopes back to the same line.
function marketBack(party){
  const start=marketGrid(29.65,25),front=line(start,marketGrid(29.65,-10))
  const d=4.15,h=5.16,r=1.48,end=intersect(front,party)
  const s=range(...start,...end),w=s.w
  const back=intersect(offset(front,-d),party),[u,v]=front.direction
  const delta=(back[0]-end[0])*u+(back[1]-end[1])*v
  const plan=[[-w/2,0],[w/2,0],[w/2+delta,-d],[-w/2,-d]]
  masonryAssembly(s).add('market-back',s,prism(plan,-.8,h),material('ashlar',ash)).finish()
  s.footprintPolygon(plan)
  s.obstacle(delta/2,-d/2,w+delta,d)
  const [a,b,c,e]=plan.map(([x,z])=>[x,h+.055,z])
  const p=[-w/2,h+r+.055,-d/2],q=[(b[0]+c[0])/2,p[1],p[2]]
  roofPlanes(s,{faces:[[a,b,q,p],[p,q,c,e]],colour:slate,thickness:.121})
  s.gable(-w/2+.09,h,-d/2,.18,r,d,ash)
  s.beam(...p,...q,.152,lead)
  wingFront(s,d,h,r,w+delta)
}
// The low return runs up to 13 Turl. Its back eaves stop much
// sooner at 14. Continue the front slope under both tall walls;
// the ridge ends at the first one. Tail depths and stack inferred.
function marketReturn(){
  const start=[423.41,212.96],front=line(start,[441.5,207.58]),d=4.41,h=5.24,r=1.53
  const [a,b,c]=turlBend,shop=line(b,c)
  const first=offset(line(a,b),-bendDepths[0]),next=offset(shop,-bendDepths[1])
  const party=line(b,offset(b,shop.normal)),end=intersect(front,first)
  const s=range(...start,...end),w=s.w
  const local=([x,z])=>{
    const [u,v]=front.direction,X=x-start[0],Z=z-start[1]
    return [X*u+Z*v-w/2,Z*u-X*v]
  }
  const p=local(intersect(first,party)),q=local(intersect(next,party))
  const t=local(intersect(next,offset(front,-d))),ridge=local(intersect(next,offset(front,-d/2)))
  const plan=[[-w/2,0],[w/2,0],p,q,t,[-w/2,-d]]
  masonryAssembly(s).add('market-return',s,prism(plan,-.8,h),material('brick',brick)).finish()
  s.footprintPolygon(plan)
  s.obstacle((t[0]-w/2)/2,-d/2,t[0]+w/2,d)
  s.obstacle(0,q[1]/2,w,-q[1])
  const peak=([x,z])=>[x,h+r+.055-Math.abs(z+d/2)*2*r/d,z]
  const [A,B,P,Q,T,F]=plan.map(peak),U=peak([-w/2,-d/2]),V=peak(ridge)
  roofPlanes(s,{faces:[[A,B,Q],[Q,B,P],[A,Q,V],[A,V,U],[U,V,T,F]],colour:slate,thickness:.121})
  s.gable(-w/2+.09,h,-d/2,.18,r,d,brick)
  s.beam(...U,...V,.152,lead)
  wingFront(s,d,h,r,t[0]+w/2)
}
function wall(a,b,A,B,h){
  const {box,obstacle,w}=range(a,b,A,B)
  box(0,h/2-.28,0,w+.1,h+.56,.28,material('brick',brick))
  box(0,h,0,w+.16,.13,.41,material('ashlar',ash))
  obstacle(0,0,w,.29)
}
function entry(){
  const s=range(453.36,230,452.62,227.24),r=s.w/2
  s.box(0,4.86,-2.3,s.w,2.82,4.6,ash)
  s.box(0,6.31,-2.3,s.w+.36,.2,5,slate)
  for(const k of both){
    s.box(k*(r-.14),1.6,-2.3,.28,4,4.6,ash)
    s.block(k*(r-.14),-2.3,.28,4.6)
    s.box(k*(r-.15),2.68,.06,.45,.16,.44,ivory)
  }
  for(let i=0;i<14;i++){
    const a=pi*i/14,b=pi*(i+1)/14
    s.beam((r-.18)*Math.cos(a),2.69+.79*Math.sin(a),.07,
           (r-.18)*Math.cos(b),2.69+.79*Math.sin(b),.07,.25,ivory)
  }
  sash(s,0,4.85,0,1.06,1.39)
}
function northCourt(){
  // Covered Market Heritage Statement (2015), figs 7–8, 1872 and 1898–1900 OS: the corner remains
  // open beside No.14. Take the clipped enclosure and letter box from city.webp.
  const side=range(440.7,193.92,429.65,199.86)
  for(const x of [-4.6,-1.91,1.83,4.6]){
    for(const y of [4.78,7.49])sash(side,x,y,.03,1.13,1.52)
    if(x===-1.91)side.box(x,1.12,.08,1.22,2.53,.17,oak)
    else sash(side,x,1.73,.03,1.15,1.59)
  }
  side.box(0,8.81,.01,12.6,.16,.29,lead)
  side.cyl(.62,4.33,.11,.075,.075,8.88,lead,7)
  wall(416.7,182.2,431.7,175.4,1.81)
  wall(431.7,175.4,435.4,177.1,1.81)
  wall(435.4,177.1,438.04,185.44,1.81)
  wall(439.15,189.05,440.7,193.92,1.81)
  // Stop the court wall on the outside face of the hall. Its brickwork
  // and coping lap 50 and 80 mm into the 180 mm wall behind the sash.
  wall(...marketGrid(hallEdge,-47.492),426.34,188.09,1.63)
  wall(426.34,188.09,430,189.85,1.63)
  wall(430,189.85,432.55,197.1,1.63)
  for(const [a,b] of [[431.7,175.4],[435.4,177.1],[438.04,185.44],[439.15,189.05]]){
    const s=site(0,0,a,b,-.3)
    s.box(0,.94,0,.56,2.52,.56,brick)
    s.box(0,2.19,0,.72,.18,.72,ash)
    s.block(0,0,.55,.55)
  }
  // Oxford History records the slim 1889–1901 type at the Market.
  const s=site(0,0,432.25,174.09,pi)
  pillarBox(s,.216)
  s.obstacle(0,0,.54,.54)
  // Open leaves and iron straps inside the piers. Leave the full cartway clear.
  const gate=site(0,0,438.6,187.23,-.3)
  for(const k of both){
    gate.box(-.87,.92,k*1.73,1.72,1.91,.13,oak)
    for(let i=0;i<8;i++)gate.box(-.13-i*.21,.93,k*1.73,.19,1.96,.16,i%2?'#734733':'#805339')
    gate.beam(-1.59,1.66,k*1.62,-.09,.27,k*1.62,.11,oak)
    for(const y of [.26,1.59])gate.box(-.84,y,k*1.62,1.58,.095,.049,lead)
    gate.obstacle(-.87,k*1.73,1.72,.18)
  }
  // Stacked timber cases against the partition leave the gate open.
  for(let i=0;i<6;i++){
    const c=site(0,0,421+i*1.1,191-i*.31,-.29)
    for(let j=0;j<1+i%3;j++){
      c.box(0,.31+j*.63,0,1.06,.62,.81,'#9d7046')
      for(const k of both)c.box(k*.42,.31+j*.63,0,.11,.62,.89,'#be915c')
    }
    c.obstacle(0,0,1.06,.84)
  }
}

export function marketEast(){
  // Narrow south end and the turn out of the High; keep the Mitre entry open.
  turlShops()
  entry()
  northCourt()
  // Northern outhouses and the cross ranges behind the inn.
  wing(421.65,204.95,431.29,202.43,3.94,3.36,1.04)
  marketReturn()
  // The two service ranges meet the back of the Maidenhead at slightly
  // different angles. Bed both gable ends within its outer 160 mm leaf.
  const party=offset(line(...innFront),-innDepth+.078)
  const tail=(a,b,...section)=>wing(...a,...intersect(line(a,b),party),...section)
  tail([426,221.35],[443.23,216.49],5.01,5.65,1.71,ash)
  const south=[428,227.82],turn=[445.75,222.41]
  tail(south,turn,6.42,7.93,2.13,brick,1)
  marketBack(line(south,turn))
  wing(438.77,239.3,447.33,236.76,4.28,3.16,1.12)
  wing(440,248.92,448.09,247.13,3.95,4.12,1.24)
  wing(440.25,261.96,450.1,260.74,6.2,7.29,2.02)
  wall(438.8,239.12,440.24,256.06,2.12)
  wall(439.45,244.42,447.56,242.69,1.97)
  wall(439.93,252.35,449.88,250.91,1.94)
}
