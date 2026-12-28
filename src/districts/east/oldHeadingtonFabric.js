import {retain} from '../../core/placement.js'
import {thatchedRange} from './headingtonThatch.js'
import {facade,facingDepth,panels} from '../../core/facade.js'
import {doorway} from '../../architecture/door.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {housePlan} from '../../architecture/housePlan.js'
import {material,masonry} from '../../architecture/materials.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {face,pitch,run,groundLevel,gradedSill,shell as pitchedShell,opening,stack,trim,iron,pane,slate,pi,sides} from '../../architecture/range.js'
import {framedSash} from '../../core/sash.js'
import {tree} from '../../landscape/trees.js'

export const stone='#bba98a',buff='#cabea6',lime='#dfd5bd',reed='#8f795b',tile='#807363'
export const brick='#99563f',red='#894e3c',gold='#e1bd78',green='#2d443a'

export function sash(f,x,y,w=1.07,h=1.36,n=2){
  framedSash(f.box,x,y,0,w,h,pane,lime,trim,n,4,1,f.cut?.(x,y,w,h)??.04)
  f.box(x,y+h/2+.135,.051,w+.37,.15,.18,trim)
}

// The two Georgian houses and the Britannia have hips all round.
// Local zero is on the front wall, as for the village ranges.
export function hip(f,w,d,h,r,c=slate){
  const width=Math.max(w,d)+.28,depth=Math.min(w,d)+.28
  roofPlanes(f,{wings:[{width,depth,z:-d/2,y:h,rise:r,hip:depth/2,yaw:d>w?pi/2:0}],
    thickness:.112,colour:c})
}

export function shell(f,d,h,r,c=stone,roof=tile,hips=false,base=-1.42){
  const w=f.w
  const wall=material(c===brick||c===red?'brick':c===buff?'ashlar':c===lime?'render':'rubble',c)
  if(!hips)return pitchedShell(f,d,h,r,wall,roof,facingDepth,base)
  const rear=face(f,0,-d,pi)
  f.box(0,(h+base)/2,-d/2,w,h-base,d-2*facingDepth,wall)
  for(const plane of [f,rear])plane.cut=facade(plane,w,h,base,wall)
  f.block(0,-d/2,w,d)
  hip(f,w,d,h,r,roof)
  f.box(0,h-.07,-d/2,w+.18,.16,d+.26,trim)
  return rear
}

export function bay(f,x,h=2.82,w=2.55){
  const b=face(f,x,0)
  const casing=material('paint',lime),stonework=material('ashlar',buff)
  const base=-1.155,tiers=h>4?2:1
  const front=face(b,0,.914)
  front.cut=facade(front,w,h,base,casing,.134)
  const cheeks=sides.map(k=>{
    const cheek=face(b,k*w/2,.39,k*pi/2)
    cheek.cut=facade(cheek,.78,h,base,casing,.138)
    return cheek
  })
  b.box(0,(h+base)/2,.39,w-.276,h-base,.78,stonework)
  b.obstacle(0,.458,w,.916)
  for(let i=0;i<tiers;i++){
    const y=h*(i+.5)/tiers,span=(w-.278)/3,height=h/tiers-.93
    for(let j=-1;j<=1;j++){
      const x=j*span,width=span-.072
      framedSash(front.box,x,y,0,width,height,pane,lime,trim,1,4,1,front.cut(x,y,width,height))
    }
    for(const cheek of cheeks)sash(cheek,0,y,.461,height-.103,1)
    b.box(0,y-height/2-.102,.44,w+.133,.126,1.052,stonework)
    b.box(0,(i+1)*h/tiers-.072,.453,w+.179,.148,1.044,stonework)
  }
  for(const k of sides)b.box(k*(w/2-.046),h/2,.887,.138,h,.144,casing)
  b.box(0,h+.149,.463,w+.233,.149,1.143,material('slate',slate),0,0,.218)
  b.box(0,h+.328,.044,w+.172,.193,.119,material('lead','#6e6a64'))
}

export function gable(f,x,w,y,r,c,d=2.7){
  const end=face(f,x,.1)
  end.gable(0,y,-d/2,d,r,w,c,pi/2)
  pitch(face(end,0,-d/2,pi/2),0,y,0,d+.14,w,r,slate,c)
  for(const k of sides)end.beam(k*(w/2+.05),y,.135,0,y+r+.08,.135,.15,lime)
  end.cyl(0,y+r+.27,.135,.033,.07,.66,lime,7)
}

export function house(a,b,A,B,d,h,r,c=stone,n=1,style=''){
  const f=run(a,b,A,B),paint=Math.round(Math.abs(a))%3
  // Keep the hidden party ends blind. Infer a yard entrance in the
  // unglazed bay of each dwelling. Land both steps on the local grade,
  // especially the descending Barton row, without tilting its eaves.
  const u=f.w/n,bays=Math.max(2,Math.round(u/3.23))
  const thresholds=Array.from({length:n},(_,i)=>{
    const j=bays===2?1-i%2:Math.floor(bays/2),x=(i+(j+.5)/bays)*u-f.w/2
    const pipe=i*u-f.w/2+.168
    return [j,gradedSill(f,x,1.128,.112,.133),gradedSill(f,x,1.08,.122,-d-.133),
      groundLevel(f,pipe,.164),groundLevel(f,pipe,-d-.164)]
  })
  const inputs=[f.w,d,h,r,c,n,style,paint,bays,thresholds]
  if(style==='villa'||style==='thatch')drawHouse(f,...inputs)
  else housePlan(f,'districts/east/oldHeadingtonFabric#house',inputs,drawHouse)
  return f
}

const plinth=stockSection('headington-plinth',[[-.5,-.5],[.5,-.5],[.5,.38],[-.24,.5],[-.5,.5]])(material('brick',red))
function drawHouse(f,width,d,h,r,c,n,style,paint,bays,thresholds){
  f.w=width
  const u=f.w/n,terrace=c===red||c===brick
  const roof=terrace||c===lime||style==='villa'?slate:tile
  const w=Math.min(1.27,u/bays*.51)
  const station=(i,j)=>(i+(j+.5)/bays)*u-f.w/2
  const brows=[]
  if(style==='thatch'&&h<=4.15)for(let i=0;i<n;i++){
    for(let j=0;j<bays;j++)if(j!==thresholds[i][0])brows.push(station(i,j))
  }
  const base=Math.min(-1.42,...thresholds.map(([,a,b,p,q])=>Math.min(a,b,p,q)-.44))
  const rear=style==='thatch'?thatchedRange(f,d,h,r,material(c===lime?'render':'rubble',c),brows,base):
    shell(f,d,h,r,c,roof,style==='villa',base)
  for(let i=0;i<n;i++){
    const x=(i+.5)*u-f.w/2,[entry,frontSill,backSill]=thresholds[i]
    for(let j=0;j<bays;j++){
      const v=station(i,j)
      if(j===entry){
        const colour=[green,'#604839','#374354'][(i+paint)%3],height=Math.min(2.019,h-frontSill-.279)
        doorway(f,{x:v,width:.97,height,sill:frontSill,paint:colour,trim})
        f.box(v,frontSill+height+.116,.061,1.308,.165,.252,material('ashlar',buff))
        f.box(v,frontSill-.281,.118,1.177,.562,.438,material('ashlar',buff))
      }
      else if(style==='bay')bay(f,v,2.71,Math.min(2.42,u/bays-.34))
      else if(terrace||style==='villa')sash(f,v,1.46,w,1.46)
      else opening(f,v,1.34,w+.18,1.17,3)
      if(h>4.15&&(j!==entry||h-1.775>frontSill+2.32)){
        if(terrace||style==='villa')sash(f,v,h-1.12,w,1.31)
        else opening(f,v,h-1,w,1.13,2)
      }
      if(j!==entry)opening(rear,-v,1.29,1.07,1.16,2)
      else{
        const height=Math.min(1.94,h-backSill-.279),width=Math.min(.878,u/bays*.548)
        doorway(rear,{x:-v,width,height,sill:backSill,kind:'boarded',paint:green,trim:'#765d42'})
        rear.box(-v,backSill+height+.09,.026,width+.38,.169,.218,material('wood','#765d42'))
        rear.box(-v,backSill-.249,.135,width+.209,.498,.484,material('ashlar',buff))
      }
      if(h>4.7&&(j!==entry||h-1.575>backSill+2.16))opening(rear,-v,h-1.01,.94,1.13,2)
    }
    if(n===1||i%2===0)stack(f,n===1?-f.w/2+.76:x+u/2-.26,h+r-.4,-d/2,terrace?4:2,terrace?red:brick)
  }
  if(terrace){
    // The scarlet plinth and buff stretcher course break at a deep
    // step and at any high door head on the uphill end of the row.
    const band=(bottom,head,z,d,finish)=>{
      const stops=f.cut.openings.filter(o=>o.bottom<head&&o.head+.296>bottom)
        .map(o=>({left:o.left-.113,right:o.right+.113,bottom,head}))
      panels(width,bottom,head,stops,(x,y,w,h)=>f.box(x,y,z,w,h,d,finish))
    }
    band(.025,.415,.026,.15,plinth)
    band(h/2-.0685,h/2+.0685,.05,.16,material('brick','#d0a475'))
  }
  // Keep the open drip under thatch. Ironwork on the later brick
  // terraces and villas is inferred from the Oxford rows. No yard
  // outlet across a door, even on an unpaired end plot.
  if(terrace||style==='villa')for(const plane of [f,rear]){
    eavesGutter(plane,width,h-.065)
    for(let i=0;i<n;i+=2){
      const x=(plane===rear?-1:1)*(i*u-width/2+.168)
      if(!plane.cut.openings.some(o=>x>o.left-.177&&x<o.right+.177))
        fallPipe(plane,x,h-.065,thresholds[i][plane===rear?4:3])
    }
  }
  if(n===1&&f.w>9)stack(f,f.w/2-.82,h+r-.52,-d/2,3,brick)
}

export function outbuilding(a,b,A,B,d,h=3.21,r=d*.38,c=stone){
  const f=run(a,b,A,B)
  const sill=gradedSill(f,0,Math.min(3.18,f.w*.58),.062)
  // On the hillside the low gable can be well below the cart sill.
  const base=Math.min(-1.42,sill-.44,...sides.map(k=>{
    const x=k*f.w/2
    return Math.min(groundLevel(f,x,0),groundLevel(f,x,-d))-.31
  }))
  housePlan(f,'districts/east/oldHeadingtonFabric#outbuilding',[f.w,d,h,r,c,sill,base],drawOutbuilding)
}

function drawOutbuilding(f,width,d,h,r,c,sill,base){
  f.w=width
  const w=Math.min(3.18,f.w*.58)
  shell(f,d,h,r,c,tile,false,base)
  // Keep the old cart opening and the blind rear. Recess both leaves
  // behind the jamb, with a continuous oak lintel across the head.
  const top=h*.835,wood=material('wood','#68533f')
  const quoins=material(c===brick||c===red?'brick':'ashlar',c===brick||c===red?red:buff)
  doorway(f,{x:0,width:w,height:top-sill,sill,kind:'boarded',paired:true,paint:'#634e38',trim:'#503e2c'})
  f.box(0,sill-.25,.069,w+.264,.5,.397,quoins)
  f.box(0,top+.115,.009,w+.51,.23,.286,wood)
  const jambs=retain(f,'cart-jambs')
  for(const k of sides){
    const x=k*(w/2+.098)
    jambs.box(x,(top+sill)/2,.019,.145,top-sill,.179,wood)
    jambs.box(x,sill+.163,.067,.209,.325,.241,quoins)
    jambs.box(x,top-.098,.06,.215,.196,.235,wood)
    if(f.w<=8)continue
    const u=k*f.w*.36,v=h*.67
    f.cut(u,v,.53,.82)
    jambs.box(u,v,-.146,.53,.82,.032,material('iron',iron))
    for(const t of sides){
      jambs.box(u+t*.291,v,-.032,.056,.832,.189,wood)
      jambs.box(u,v+t*.467,.018,.822,.111,.219,quoins)
    }
    for(let j=-2;j<=2;j++)jambs.box(u,v+j*.147,-.027,.53,.145,.049,wood,0,0,-.492)
  }
}

export function sign(f,label,w,y=2.94,x=0){
  f.box(x,y,.14,w+.14,.78,.21,green)
  f.sign(label,x,y,.265,w,.63,green,gold)
  for(const k of sides)f.box(x,y+k*.36,.25,w+.21,.078,.16,trim)
}

// Subdivide long rubble walls so the plinth follows the hill.
const cope=stockSection('field-wall-cope',[
  [-.5,-.5],[.5,-.5],[.5,.05],[.43,.19],[.1,.5],[-.1,.5],[-.43,.19],[-.5,.05]
])(material('ashlar',buff))
export function boundary(points,h=1.5,rails=false){
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[A,B]=points[i],n=Math.ceil(Math.hypot(A-a,B-b)/11)
    const point=j=>[a+(A-a)*j/n,b+(B-b)*j/n]
    for(let j=0;j<n;j++){
      const f=run(...point(j),...point(j+1))
      masonry(f,0,h/2-.5,0,f.w+.04,h+1,.39,stone)
      f.box(0,h,0,f.w+.07,.14,.48,cope)
      f.obstacle(0,0,f.w,.39)
      if(rails){
        const fence=retain(f,'yard-rail'),bar=material('iron',iron)
        for(const y of [h+.21,h+.79])fence.box(0,y,0,f.w,.05,.054,bar)
        const count=Math.ceil(f.w/.203)
        for(let k=0;k<count;k++)fence.box(f.w*(k/count-.5),h+.48,0,.037,.88,.04,bar)
        if(j===n-1&&i===points.length-1)fence.box(f.w/2,h+.48,0,.055,.88,.055,bar)
      }
    }
  }
}

export function belt(s,points,height=10,gap=12){
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[A,B]=points[i],n=Math.ceil(Math.hypot(A-a,B-b)/gap)
    for(let j=0;j<n;j++){
      const t=(j+.23+.21*Math.sin(j*36+a))/n
      tree(s,a+t*(A-a)+Math.cos(j+a)*1.6,b+t*(B-b)+Math.sin(j+b)*1.6,height*(.91+.23*Math.sin(j*37+b)))
    }
  }
}
