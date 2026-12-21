import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,stack} from '../architecture/range.js'
import {streetRange} from '../architecture/stoneRange.js'
import {hoodMould} from '../architecture/hood.js'
import {portals} from '../architecture/portal.js'
import {facingDepth} from '../core/facade.js'

// POX0064966, Turl Street front of Exeter, c.1890, looking south.
// The oriels interrupt the first-floor string and sit above wider lights.
// March 2026 Street View kqEKAfCXSVttF_u3wn73Vw and 4_4o62x3eteMr3D2azhhkA
// resolve the gate orders, the stops of the labels and the splayed returns.
const wall=material('ashlar','#c5ad86'),trim='#dbc59e',shadow='#a28b68',lead='#555359'
const source='POX0064966, c.1890. OS 25-inch and EA surface. Street View Turl Street, March 2026.'
const inferred='Height of strings, window spacing, cusps, undercrofts, stack profiles and inner faces.'
const portal=portals({stone:'#cbb38d',trim})
const levels=[[2.48,2.03],[6.08,2.13],[9.46,1.84]]

function lights(f,id,x,y,n,h){
  const w=n*.593+.088
  f.opening({id,x,y,width:w,height:h,kind:'square',lights:n,rows:6,bars:0,trim:wall})
  hoodMould(f,{x,spring:y+h/2+.152,radius:w/2+.127,drop:.35,thickness:.104,colour:trim})
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    for(const k of sides){
      f.beam(u+k*.31,y+h/2-.359,.029,u+k*.164,y+h/2-.162,.029,.052,trim)
      f.beam(u+k*.164,y+h/2-.162,.029,u,y+h/2-.104,.029,.047,trim)
    }
  }
}

// A single continuous canted face. The recesses along the parapet
// follow both mitres, including the narrow side lights.
function oriel(f,x,base,height){
  const head=base+height+.48,top=head+.56
  const faces=f.bay({id:'oriel',x,base,top,width:2.56,frontWidth:1.54,projection:.79,
    joinery:'square',lights:2,returnLights:1,rows:8,bars:1,y:base+.48+height/2,height,
    surround:wall,trim,courses:[base+.14,head+.18,top]})
  for(const p of faces){
    const n=p===faces[0]?4:2
    for(let i=0;i<n;i++){
      const u=p.w*((i+.5)/n-.5)
      p.box(u,head+.381,.009,.182,.214,.023,shadow)
      p.box(u,top+.102,.021,.192,.198,.198,trim)
    }
  }
  for(let i=0;i<4;i++){
    const z=.81-i*.171
    f.box(x,base-.072-i*.146,z/2-.026,2.14-i*.324,.157,z+.069,i%2?wall:trim)
  }
}

function wing(b,name,start,end,axes,stacks){
  const w=end-start,s=face(b,-4.06,(start+end)/2,-pi/2)
  s.w=w
  const {front:f,rear}=streetRange({id:'exeter/turl/'+name,period:1904,source,inferred,
    depth:8.12,eaves:11.12,wall,roof:{rise:2.83,cover:lead}},s)
  for(const y of [.36,1.19,4.26,7.92,10.82,11.29]){
    f.box(0,y,.036,w,.134,.249,y===.36?shadow:trim)
    if(y>1)f.box(0,y+.087,.088,w,.047,.294,shadow)
  }
  f.box(0,11.14,-.046,w,.284,.24,wall)
  for(const [i,[x,n,bay]] of axes.entries()){
    for(const [j,[y,h]] of levels.entries()){
      if(bay&&j===1)oriel(f,x,4.32,2.68)
      else lights(f,'light-'+i+'-'+j,x,y,n,h)
    }
  }
  for(const z of stacks){
    stack(f,z,14.14,-4,3,wall)
    f.cyl(z,5.45,.238,.067,.067,11.09,'#4c4945',9)
    for(const y of [1.3,4.31,7.94,10.92])f.cyl(z,y,.237,.101,.101,.142,lead,9)
  }
  const count=name==='north'?8:6
  for(let i=0;i<count;i++){
    const u=w*((i+.5)/count-.5),z=(start+end)/2-u
    if(z< -22||z>17)continue
    for(const [j,[y,h]] of levels.entries()){
      if(!j&&i%5===2)rear.door({id:'stair-'+i,x:u,width:1.39,height:2.84,sill:.1,kind:'boarded'})
      else lights(rear,'room-'+i+'-'+j,u,y,3,h)
    }
  }
}

function gate(b){
  const s=face(b,-4.44,0,-pi/2),w=8,d=8.88,h=18.81
  const model=building(s,{id:'exeter/turl/gate',period:1904,source,inferred,width:w,depth:d,eaves:h,wall})
  const front=model.elevation('front',s,{base:5.44,skin:true})
  const quad=model.elevation('quad',face(s,0,-d,pi),{base:5.44,skin:true})
  for(const k of sides){
    s.box(3*k,2.17,-d/2,2,6.54,d,wall)
    s.block(3*k,-d/2,2,d)
  }
  s.box(0,(h+5.44)/2,-d/2,w,h-5.44,d-2*facingDepth,wall)
  portal(front,{id:'passage',width:4,height:5.44,spring:3.44,depth:d,gates:true})
  for(const f of [front,quad]){
    for(const k of sides){
      f.box(k*2.61,2.86,.089,.159,5.88,.266,trim)
      f.box(k*3.29,1.21,.089,1.48,.208,.394,trim)
      lights(f,'belfry-'+k,k*1.83,16.38,2,1.69)
    }
    f.box(0,5.83,.114,5.39,.173,.41,trim)
    for(const y of [8.66,14.49,18.11])f.box(0,y,.034,w+.16,.164,.297,shadow)
    if(f===front)oriel(f,0,6.67,4.22)
    else for(const y of [7.94,12.05])lights(f,'quad-'+y,0,y,3,2.07)
  }
  for(const side of [front,quad,face(s,-w/2,-d/2,-pi/2),face(s,w/2,-d/2,pi/2)]){
    const span=side===front||side===quad?w:d
    side.box(0,h,0,span+.16,.234,.46,trim)
    for(let i=0;i<6;i++){
      const u=(i-2.5)*(span-.72)/5
      side.box(u,h+.431,0,.754,.72,.41,wall)
      side.box(u,h+.822,0,.831,.104,.52,trim)
    }
  }
}

export function exeterTurl(b){
  wing(b,'north',-36.44,-4,[[-14.81,1],[-12.22,3],[-9.42,1],[-6.92,2],
    [-3.61,3,true],[-.72,2],[1.84,3],[4.43,1],[6.96,3],[9.83,1],[12.21,3],[14.81,1]],[-10.39,3.39,13.84])
  gate(b)
  wing(b,'south',4,27,[[-10.24,2],[-7.57,3],[-4.79,1],[-2.05,3],[.74,1],[3.28,3],[6.26,3,true],[9.43,1]],[-6.06,1.56])
}
