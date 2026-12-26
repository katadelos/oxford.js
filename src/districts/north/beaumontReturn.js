import {facingDepth} from '../../core/facade.js'
import {Color} from 'three'
import {face,pi,run,groundLevel} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {patch} from '../../architecture/nearby.js'

const bath=material('ashlar','#d8c6a5'),iron='#282825',paint='#eee6d4'

// St John Street, looking across from (77.23,-29.08) and (79.87,-20.39),
// March 2026 panoramas. Retain the different divisions of the two heads.
// Vertical bars at 34 follow the semicircle, 33 has a radial fan.
function entrance(f,x,west){
  const ground=groundLevel(f,x,.7),sill=ground+(west?.30:.48),r=west?.59:.68,h=2.48,y=sill+h
  f.door({id:'side-door',x,sill,width:2*r,height:h,paint:'#213349',trim:paint,
    fanlight:west?'round':undefined,fanHeight:west?r:0})
  if(!west){
    f.cut(x,y+r/2,2*r,r)
    const draw=patch(f),stone=new Color(bath.tint)
    const rim=Array.from({length:25},(_,i)=>[x-r*Math.cos(i*pi/24),y+r*Math.sin(i*pi/24),0])
    draw(stone,[rim,rim.map(([u])=>[u,y+r,0])])
    draw(stone,[rim,rim.map(([u,v])=>[u,v,-.12])])
    f.box(x,y+r/2,-.13,2*r,r,.025,material('glass','#343c3e'))
    f.box(x,y,-.025,2*r,.092,.12,paint)
    for(let j=-5;j<=5;j++){
      const u=j*r/6,H=Math.sqrt(r*r-u*u)
      f.box(x+u,y+H/2,-.068,.029,H,.04,{ornament:paint})
    }
  }
  const n=west?2:3
  f.obstacle(x,.12*n,2*r+.35,.24*n)
  for(let i=0;i<n;i++){
    const reach=.25+(n-i-1)*.218,top=sill-.025-i*.15
    f.box(x,top-.11,reach/2,2*r+.35,.22,reach,bath)
    f.box(x,top-.025,reach,2*r+.38,.05,.078,bath)
  }
}

// September 1909. POX0101219 fixes the west corner on Beaumont.
// Side openings projected back from surviving fabric. The blocked
// lights may have changed, particularly the little upper service sash.
export function beaumontReturn(model,s,k,depth,eaves){
  const west=k===1
  const f=model.elevation('st-john',face(s,k*s.w/2,-depth/2,k*pi/2),
    {width:depth,base:-1.42,top:eaves,skin:true,wall:bath})
  function sash(id,x,y,width,height,lights=3,rows=4){
    f.opening({id,kind:'sash',x,y,width,height,lights,rows})
  }
  function blind(id,x,y,width,height){
    f.part(id,{kind:'blind',x,y,width,height})
    f.cut(x,y,width,height)
    f.box(x,y,-.113,width,height,.08,bath)
    f.box(x,y-height/2,.012,width+.12,.085,.19,bath)
  }
  if(west){
    entrance(f,1.04,true)
    blind('lower-panel',-1.56,2.39,1.23,2.19)
    for(const [id,y,h] of [['principal',6.11,2.32],['upper',9.36,1.53]]){
      sash(id,-1.56,y,1.21,h)
      blind(id+'-panel',1.04,y,1.21,h)
    }
    sash('closet',-.25,9.34,.57,1.03,2,2)
    f.door({id:'yard-door',x:depth/2-.84,sill:.12,width:.91,height:2.01,paint:'#273947'})
  }else{
    serviceWing(model,face(f,-depth/2-4.53/2,0))
    entrance(f,-.64,false)
    sash('principal',-.64,6.11,1.18,2.08)
    sash('upper',-.64,9.36,1.14,1.55)
    sash('landing',-3.94,4.46,.88,1.79,2)
    sash('closet',-2.31,9.59,.54,.76,2,2)
    for(const x of [-2.75,1.58]){
      const y=groundLevel(f,x,.31)+.29
      f.cut(x,y,1.17,.46)
      f.box(x,y,-.104,1.17,.46,.056,'#222628')
      const bars={ornament:'#626059'}
      for(let j=-6;j<=6;j++){
        f.box(x+j*.09,y,.015,.031,.47,.04,bars)
        f.box(x+j*.09,y-.21,.29,.031,.036,.56,bars)
      }
      for(const h of [-.22,.22])f.box(x,y+h,.015,1.22,.044,.049,bars)
      f.box(x,y-.21,.57,1.18,.041,.04,bars)
    }
  }
  f.course({y:8.14,height:.13,depth:.104,material:bath})
  if(west)f.course({y:.26,height:.65,depth:.14,material:bath})
  for(const x of west?[-2.45,-.61]:[-3.26]){
    f.cyl(x,5.38,.18,.059,.059,10.76,iron,10)
    for(const y of [.54,3.87,7.87,10.53])f.cyl(x,y,.18,.077,.077,.082,iron,10)
    f.box(x,10.63,.18,.25,.24,.24,iron)
  }
  return f
}

// Short rear wing of No. 34. The round vent is visible beside the
// stair light. Flat coping and footprint from the street and OS,
// height and the arrangement on the yard side estimated.
function serviceWing(model,s){
  const width=4.53,depth=3.74,top=7.38
  const f=model.elevation('service',s,{width,top,base:-.84,wall:bath,skin:true})
  f.box(0,(top-.84)/2,-(depth+facingDepth)/2,width,top+.84,depth-facingDepth,material('brick','#985e49'))
  f.block(0,-depth/2,width,depth)
  f.box(0,top,-depth/2,width+.05,.12,depth+.17,bath)
  f.moulding({y:top-.14,colour:bath.tint,profile:[[0,-.1],[.04,-.1],[.086,.008],[.086,.09],[0,.09]]})
  const x=1.56,y=2.97,r=.386
  f.part('vent',{kind:'oculus',x,y,width:r*2,height:r*2})
  f.cut(x,y,r*2,r*2)
  const draw=patch(f),stone=new Color(bath.tint)
  for(const k of [-1,1]){
    const arc=Array.from({length:21},(_,i)=>[x-r*Math.cos(i*pi/20),y+k*r*Math.sin(i*pi/20),0])
    draw(stone,[arc,arc.map(([u])=>[u,y+k*r,0])])
    draw(stone,[arc,arc.map(([u,v])=>[u,v,-.124])])
  }
  f.box(x,y,-.139,r*2,r*2,.03,'#333636')
  for(let j=-4;j<=4;j++){
    const v=j*r/5
    f.box(x,y+v,-.083,2*Math.sqrt(r*r-v*v),.036,.052,{ornament:'#78766b'})
  }
  f.box(x,y,-.048,.049,r*2,.052,{ornament:paint})
  for(const u of [-1.88,1.91])f.box(u,6.91,.008,.28,.22,.022,iron)
  f.box(0,.38,.008,.41,.38,.026,iron)
  f.course({y:.61,height:.14,depth:.114,material:bath})
}

// OS 1:500, 1874, and estate plan in Worlledge p.9. Leave the open
// yards and both lane mouths between the houses and the stable ranges.
// Brick on the west survives. East enclosure and gate details inferred,
// before the library entrance of 2001.
function enclosure(a,b,A,B,h){
  const f=run(a,b,A,B)
  f.box(0,h/2-.35,0,f.w,h+.7,.28,material('brick','#98533c'))
  f.box(0,h,0,f.w+.05,.102,.36,'#baa58a')
  f.block(0,0,f.w,.28)
}

export function beaumontYards(){
  enclosure(72.69,-29.93,69.03,-39.79,2.66)
  enclosure(84.19,-36.9,81.26,-46.37,2.44)
  enclosure(81.26,-46.37,91.8,-49.23,2.44)
  const f=run(69.03,-39.79,68.12,-41.6)
  f.box(0,1.08,0,f.w,2.45,.112,'#354345')
  f.obstacle(0,0,f.w,.13)
  for(const k of [-1,1]){
    f.box(k*f.w/2,1.11,0,.21,2.84,.23,'#403a32')
    for(const y of [.43,1.93])f.box(k*f.w*.31,y,.073,f.w*.38,.062,.044,iron)
  }
  f.box(0,1.18,.067,.062,2.28,.046,iron)
  f.box(0,2.35,0,f.w+.34,.115,.245,'#403a32')
}
