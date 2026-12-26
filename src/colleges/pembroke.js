import {bed} from '../landscape/cover.js'
import {tree} from '../landscape/trees.js'
import {ivy} from '../landscape/shoots.js'
import {placed} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,pitch,sides} from '../architecture/range.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {crossGable} from '../architecture/gable.js'
import {portals} from '../architecture/portal.js'
import {throughRange} from '../architecture/passage.js'
import {battlement} from '../architecture/gothic/orders.js'
import {shield} from '../architecture/ornament/sculpture.js'
import {stagedTower} from '../architecture/roofs/tower.js'

const stone='#c4ae8b',pale='#e0cda9',buff='#b49c78',lead='#565458',ash='#d3bd99'
const wall=material('ashlar',stone),iron='#302f28'
const source='Pembroke PMB/N/1/1 (2–4), Wheeler & Day c.1875. OS college plate and EA surface heights. '
const old=source+'POX0119173 (1890–1900), POX0095946 and POX0095780 (1899).'
const chapel=source+'POX0076368 (1890–1900), POX0076025 (1900–1950).'
const portal=portals({stone:ash,trim:pale})

// The OS control lines run down the ridges. Offset the cut elevation
// once, retaining the measured position of both through routes.
function axis(s,x,z,X,Z){
  const a=(x+X)/2,b=(z+Z)/2
  const p=placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0)
  p.w=Math.hypot(X-x,Z-z)
  return p
}
function spec(name,depth,eaves,rise,source){
  return {id:'pembroke/'+name,period:1907,depth,eaves,wall,source,
    inferred:'Rear openings, attic spacing and stack positions partly inferred. Stone colours estimated.',
    roof:{kind:'pitched',rise,cover:lead}}
}

function light(f,id,x,y,width,height,n=2,bars=1){
  stoneLight(f,id,x,y,width,height,n,bars)
  f.box(x,y+height/2+.16,.084,width+.47,.124,.285,pale)
  for(const k of sides)f.box(x+k*(width/2+.175),y+height/2+.06,.089,.12,.289,.23,pale)
}
function crest(f,h){
  battlement(f,{from:[-f.w/2,h],to:[f.w/2,h],count:Math.round(f.w/1.36),
    low:.24,high:.79,depth:.38,stone,trim:ash})
}
function chimney(p,x,y,n=3){
  p.box(x,y+.15,0,n*.54+.15,2.72,.77,wall)
  p.box(x,y+1.38,0,n*.54+.31,.22,.91,ash)
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*.54
    p.cyl(u,y+2.19,0,.255,.255,1.45,wall,8)
    p.cyl(u,y+2.93,0,.287,.287,.19,ash,8)
  }
}

// Four shields above the openwork, a pair of single lights above a
// double, and a three-light chamber above the vault in POX0119173.
function gate(p){
  const depth=7.88,width=7.33,h=16.73
  const s=face(p,0,depth/2)
  const model=building(s,{id:'pembroke/gate',period:1907,width,depth,eaves:h,wall,source:old,
    inferred:'Court face governs the less visible square side. Shield charges omitted. Passage section estimated.',
    roof:{kind:'flat',cover:lead,rise:1.78}})
  const arch={id:'entry',width:3.3,height:3.92,spring:2.67,depth}
  const pier=(width-arch.width)/2
  for(const k of sides){
    const x=k*(width-pier)/2
    p.box(x,1.46,0,pier,4.92,depth,wall)
    p.block(x,0,pier,depth)
  }
  p.box(0,(h+arch.height)/2,0,width-2*facingDepth,h-arch.height,depth-2*facingDepth,wall)
  p.box(0,h+.015,0,width,.083,depth,lead)
  for(const k of sides){
    const f=model.elevation(k===1?'front':'square',face(p,0,k*depth/2,k===1?0:pi),{base:arch.height,skin:true})
    const g=model.elevation(k===1?'east':'west',face(p,k*width/2,0,k*pi/2),{base:arch.height,width:depth,skin:true})
    if(k===1)portal(f,arch)
    else f.part('entry',{kind:'passage',x:0,y:arch.height/2,...arch})
    f.box(0,4.22,.113,4.25,.167,.397,pale)
    light(f,'chamber',0,6.2,2.88,2.83,3,0)
    light(f,'upper',0,10.32,1.97,2.78,2,0)
    for(const side of sides){
      light(f,'lancet-'+side,side*1.15,14.31,1.06,2.53,1,0)
      f.box(side*1.99,2.1,.076,.17,4.24,.312,ash)
    }
    light(g,'upper',0,14.31,1.6,2.24,2,0)
    for(const b of [f,g]){
      for(const y of [8.32,12.31,16.66]){
        b.moulding({y,mitres:[1,1],colour:pale,profile:[[0,-.113],[.173,-.113],[.219,-.032],[.219,.045],[0,.121]]})
      }
      battlement(b,{from:[-b.w/2,h],to:[b.w/2,h],count:4,low:1.08,high:1.92,
        depth:.41,fraction:.66,pierced:true,stone:ash,trim:buff})
      for(let i=0;i<4;i++)shield(b,{x:b.w*((i+.5)/4-.5),y:h+1.51,z:.015,size:.48,colour:pale})
      for(let j=-3;j<=3;j++)b.box(b.w*j/6,h-.18,.135,.218,.321,.331,buff)
    }
  }
  ivy(s,[[-2.84,3.89,.08,.71,3.49],[2.61,4.65,.13,.62,3.79],[1.18,8.44,.078,2.01,.39]])
  s.beam(0,4.65,.12,0,4.41,.92,.07,iron)
  s.cyl(0,4.1,.92,.216,.147,.46,{gas:'#f1cf98'},5)
  s.cyl(0,4.39,.92,.046,.273,.174,iron,5)
}

// Dormer cheeks meet the main slope at the height of the dormer eaves.
// The low square heads alternate with smaller peaked ones in Old Quad.
function attic(f,id,x,h,d,r,broad){
  const w=broad?2.86:1.89,t=h+2.13,run=(t-h)*d/(2*r)
  const g=crossGable(f,id,{x,width:w,eaves:t,base:h,rise:broad?.18:.93,depth:d/2,
    wall,cover:lead,z:.06,coping:ash})
  stoneLight(g,'light',0,h+1.29,broad?2.24:1.33,1.21,broad?3:2,0)
  for(const k of sides)g.box(k*(w/2-.076),(h+t)/2,-run/2,.154,t-h,run,wall)
  if(broad){
    g.box(0,t,.092,w+.22,.16,.41,pale)
    battlement(g,{from:[-w/2,t],to:[w/2,t],count:5,low:.16,high:.47,depth:.26,stone,trim:pale})
  }
}

function rooms(p,name,d,h,r,n,{court=1,stairs=[],dormers=[],third=false}={}){
  const f=face(p,0,d/2)
  f.w=p.w
  const {front,rear}=streetRange(spec(name,d,h,r,third?chapel:old),f)
  for(const k of sides){
    const b=k===1?front:rear
    const inside=court===k,step=p.w/n
    const sprays=[]
    if(!third)crest(b,h)
    for(let i=0;i<n;i++){
      const x=(i+.5-n/2)*step
      const lights=inside&&i%3===1?3:2
      if(inside&&stairs.includes(i))portal(b,{id:'stair-'+i,x,width:1.52,height:2.74,spring:2.19})
      else light(b,'lower-'+i,x,2.01,lights===3?2.26:1.68,1.68,lights,0)
      light(b,'upper-'+i,x,5.53,lights===3?2.31:1.72,2.17,lights,0)
      if(third)light(b,'second-'+i,x,9.08,1.72,1.78,2,0)
      if(dormers.includes(i)){
        if(third){
          const g=crossGable(b,'gable-'+i,{x,width:step-.12,eaves:h,rise:r,depth:d/2,
            wall,cover:lead,coping:pale,z:.055})
          g.opening({id:'paired',kind:'pointed',x:0,y:h+.98,width:1.43,height:1.6,
            lights:2,rows:4,rise:.54,bars:0})
        }else attic(b,'dormer-'+i,x,h,d,r,i%3===1)
      }
      if(inside&&i>0)sprays.push([x-step/2,3.97,.097,.47,3.59],[x,3.74,.117,step*.52,.49])
    }
    if(!third)b.box(0,3.83,.06,p.w,.162,.32,pale)
    if(sprays.length)ivy(b,sprays)
  }
  for(let i=0;i<n;i+=3)chimney(p,(i+1-n/2)*p.w/n,h+r,i===0?4:3)
}

function square(s){
  const line=axis(s,314,523.12,352,528.65)
  const centre=13.06-line.w/2
  gate(face(line,centre,0))
  for(const k of sides){
    const edge=centre+k*3.665
    const p=face(line,(edge+k*line.w/2)/2,0)
    p.w=line.w/2-k*edge
    if(k===1)rooms(p,'square-east',7.25,8.03,3.04,5,{stairs:[3],dormers:[0,1,3,4]})
    else rooms(p,'square-west',7.25,8.03,3.04,2,{stairs:[0],dormers:[0,1]})
  }
  rooms(axis(s,348.72,531.86,346.74,550.91),'old-east',6.64,8.12,3.09,5,
    {stairs:[3],dormers:[1,3]})
  rooms(axis(s,311.02,550.09,349.41,554.49),'old-south',7.01,8.1,3.1,10,
    {court:-1,stairs:[2,7],dormers:[1,3,4,6,8]})

  // Short west side. Keep the vault on the existing surveyed axis
  // rather than centring it under one of the room bays.
  const p=axis(s,311,527,309.47,547.08),d=5.54,x=5.56-p.w/2
  const a=face(p,0,d/2)
  a.w=p.w
  const {ends}=throughRange(a,spec('crossing',d,8,2.98,old),
    {id:'crossing',x,width:3.3,height:3.92,lintel:ash})
  portal(ends[0].upper,{x,width:3.3,height:3.92,spring:2.67,depth:d})
  pitch(p,0,8,0,p.w,d,2.98,lead,wall)
  for(const [j,{upper,flanks}] of ends.entries()){
    const sign=j?-1:1
    crest(upper,8)
    for(let i=0;i<5;i++){
      const u=(i-2)*p.w/5
      if(Math.abs(u-x)<2.9)continue
      const side=Math.sign(u-x),lower=flanks[side]
      const v=sign*(u-side*(p.w-lower.w)/2)
      light(lower,'lower-'+i,v,2.01,1.73,1.68,2,0)
      light(upper,'upper-'+i,sign*u,5.53,1.77,2.21,2,0)
      if(i===0||i===3)attic(upper,'dormer-'+i,sign*u,8,d,2.98,i===3)
    }
    if(j)ivy(upper,[[2.01,4.04,.102,.57,3.73],[-6.18,3.81,.08,.69,3.69]])
  }
  chimney(p,2.03,10.98,3)
}

function halls(s){
  const p=axis(s,250,506.3,282.6,505.85),a=face(p,0,4.9)
  a.w=p.w
  const hall=streetRange(spec('hall',9.8,11.89,4.7,chapel),a)
  const step=p.w/7
  for(const f of [hall.front,hall.rear]){
    for(let i=-3;i<=3;i++){
      const x=step*i
      f.opening({id:'hall-'+i,kind:'tracery',pattern:'panel',x,y:7.46,width:2.53,
        height:6.26,rise:1.22,lights:3,bars:2,rows:12})
      light(f,'undercroft-'+i,x,1.83,1.75,1.47)
      for(const k of sides)f.beam(x+k*1.51,9.29,.105,x,10.91,.105,.16,pale)
      const u=x-step/2+.25
      f.box(u,5.88,.21,.57,12.14,.81,wall)
      for(const y of [1.2,5.2,9.2,11.94])f.box(u,y,.31,.76,.21,.97,pale)
    }
  }
  ivy(hall.front,[[-9.19,5.25,.094,.81,4.61],[-2.48,5.38,.084,.74,4.91],[7.31,6,.095,.77,5.64]])
  stagedTower(p,{curb:{bottom:15.19},stages:[{radius:.89,y:16.96,top:18.98}],
    crown:{section:[[19.18,.99],[19.38,.89],[19.93,.53],[20.67,.13],[20.74,.11]]}})
  rooms(axis(s,282.6,505.85,309.98,505.41),'broadgates',9.03,11.57,3.94,7,
    {stairs:[2,5],third:true,dormers:[1,3,5]})
  rooms(axis(s,315.15,501.98,314.37,519.81),'north-east',10.46,11.83,4.01,4,
    {stairs:[2],third:true,dormers:[1,2]})
  rooms(axis(s,252.13,511.1,252.4,540.42),'west',9.32,10.52,4.46,7,
    {stairs:[2,5],court:-1,third:true,dormers:[1,4,6]})

  const c=axis(s,289.3,546.47,307.46,549.05),g=face(c,0,8.87/2)
  g.w=c.w
  const {front,rear}=streetRange(spec('chapel',8.87,10.38,3.03,chapel),g)
  for(const f of [front,rear]){
    for(let i=0;i<4;i++){
      const x=(i-1.5)*c.w/4
      f.opening({id:'light-'+i,x,y:5.69,width:2.53,height:6.41,kind:'segmental',rise:1.265,
        lights:3,rows:12,bars:2})
      f.box(x-c.w/8+.31,4.92,.1,.67,10,.47,ash)
      f.box(x,2.34,.08,2.99,.21,.38,pale)
    }
    f.box(0,9.92,.16,c.w,.32,.61,ash)
    for(let i=0;i<4;i++)f.box(c.w*((i+.5)/4-.5),10.17,.18,4.41,.15,.58,pale)
  }
}

export function pembroke(s){
  square(s)
  halls(s)
  for(const [x,z,X,Z] of [[246,539.9,290,543.1],[352.25,526.75,360.10,527.87],[350,554,380,556]]){
    const f=placed(s.level(x,z),x,z,Math.atan2(z-Z,X-x),0),w=Math.hypot(X-x,Z-z)
    f.box(w/2,1.1,0,w,3.57,.44,buff);f.block(w/2,0,w,.44)
    f.box(w/2,2.88,0,w,.16,.56,pale)
  }
  function lawn(x,z,w,d,a){
    const f=placed(s,x,z,a,0)
    bed(f,0,0,w,d)
    for(const k of sides){
      f.box(k*w/2,.012,0,.19,.089,d+.13,ash)
      f.box(0,.012,k*d/2,w,.089,.19,ash)
    }
  }
  lawn(328.59,539.56,23.47,12.78,-.13)
  lawn(281.81,526.67,43.79,24.73,-.027)
  for(const [x,z,h] of [[262,540,6.7],[284,540.5,5.4],[243,520,9.12]])tree(s,x,z,h)
}
