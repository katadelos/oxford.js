import {facade,facingDepth} from '../../core/facade.js'
import {doorway} from '../../architecture/door.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {housePlan} from '../../architecture/housePlan.js'
import {material,masonry} from '../../architecture/materials.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {face,pitch,run,shell as pitchedShell,door,opening,stack,trim,iron,pane,slate,pi,sides} from '../../architecture/range.js'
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

export function shell(f,d,h,r,c=stone,roof=tile,hips=false){
  const w=f.w
  const wall=material(c===brick||c===red?'brick':c===buff?'ashlar':c===lime?'render':'rubble',c)
  if(!hips)return pitchedShell(f,d,h,r,wall,roof)
  const rear=face(f,0,-d,pi)
  f.box(0,h/2-.7,-d/2,w,h+1.4,d-2*facingDepth,wall)
  for(const plane of [f,rear])plane.cut=facade(plane,w,h,-1.4,wall)
  f.block(0,-d/2,w,d)
  hip(f,w,d,h,r,roof)
  f.box(0,h-.07,-d/2,w+.18,.16,d+.26,trim)
  return rear
}

export function bay(f,x,h=2.82,w=2.55){
  const b=face(f,x,0)
  b.box(0,h/2-.6,.39,w,h+1.2,.8,buff)
  b.obstacle(0,.4,w,.81)
  const n=h>4?2:1
  for(let i=0;i<n;i++){
    const y=h*(i+.5)/n
    b.box(0,y,.82,w-.28,h/n-.73,.15,lime)
    for(let j=-1;j<=1;j++)sash(face(b,0,.91),j*(w-.29)/3,y,(w-.59)/3,h/n-.93,1)
    for(const k of sides)sash(face(b,k*w/2,.42,k*pi/2),0,y,.46,h/n-1.04,1)
    b.box(0,(i+1)*h/n,.42,w+.17,.15,1.05,trim)
  }
  b.box(0,h+.16,.42,w+.24,.14,1.14,slate,0,0,.22)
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
  // Hipped villas need the placed frame for their custom roof mesh.
  if(style==='villa')drawHouse(f,f.w,d,h,r,c,n,style,paint)
  else housePlan(f,'districts/east/oldHeadingtonFabric#house',[f.w,d,h,r,c,n,style,paint],drawHouse)
  return f
}

const plinth=stockSection('headington-plinth',[[-.5,-.5],[.5,-.5],[.5,.38],[-.24,.5],[-.5,.5]])(material('brick',red))
function drawHouse(f,width,d,h,r,c,n,style,paint){
  f.w=width
  const u=f.w/n,terrace=c===red||c===brick
  const roof=style==='thatch'?reed:terrace||c===lime||style==='villa'?slate:tile
  const rear=shell(f,d,h,r,c,roof,style==='villa')
  const bays=Math.max(2,Math.round(u/3.23)),w=Math.min(1.27,u/bays*.51)
  if(terrace)f.box(0,h*.5,.05,f.w,.137,.16,'#d0a475')
  let start=-width/2
  function bed(end){
    if(end>start)f.box((start+end)/2,.22,.026,end-start,.39,.15,plinth)
  }
  for(let i=0;i<n;i++){
    const x=(i+.5)*u-f.w/2,entry=bays===2?1-i%2:Math.floor(bays/2)
    if(terrace){
      const axis=x+u*((entry+.5)/bays-.5)
      bed(axis-.59)
      start=axis+.59
    }
    for(let j=0;j<bays;j++){
      const v=x+u*((j+.5)/bays-.5)
      if(j===entry)door(f,v,.97,2.11,[green,'#604839','#374354'][(i+paint)%3])
      else if(style==='bay')bay(f,v,2.71,Math.min(2.42,u/bays-.34))
      else if(terrace||style==='villa')sash(f,v,1.46,w,1.46)
      else opening(f,v,1.34,w+.18,1.17,3)
      if(h>4.15){
        if(terrace||style==='villa')sash(f,v,h-1.12,w,1.31)
        else opening(f,v,h-1,w,1.13,2)
      }else if(style==='thatch'&&j!==entry){
        f.box(v,h+.18,.02,1.42,1.08,.38,lime)
        opening(face(f,0,.21),v,h+.18,.95,.73,2)
        f.box(v,h+.83,-.24,1.64,.24,1.38,reed,0,0,.33)
      }
      if(j!==entry)opening(rear,-v,1.29,1.07,1.16,2)
      if(h>4.7)opening(rear,-v,h-1.01,.94,1.13,2)
    }
    if(n===1||i%2===0)stack(f,n===1?-f.w/2+.76:x+u/2-.26,h+r-.4,-d/2,terrace?4:2,terrace?red:brick)
  }
  if(terrace)bed(width/2)
  // Keep the open drip under thatch. Ironwork on the later brick
  // terraces and villas is inferred from the Oxford rows. No yard
  // outlet across a door, even on an unpaired end plot.
  if(terrace||style==='villa')for(const plane of [f,rear]){
    eavesGutter(plane,width,h-.065)
    for(let i=0;i<n;i+=2){
      const x=(plane===rear?-1:1)*(i*u-width/2+.168)
      if(!plane.cut.openings.some(o=>x>o.left-.177&&x<o.right+.177))fallPipe(plane,x,h-.065,0)
    }
  }
  if(n===1&&f.w>9)stack(f,f.w/2-.82,h+r-.52,-d/2,3,brick)
}

export function outbuilding(a,b,A,B,d,h=3.21,r=d*.38,c=stone){
  const f=run(a,b,A,B)
  housePlan(f,'districts/east/oldHeadingtonFabric#outbuilding',[f.w,d,h,r,c],drawOutbuilding)
}

function drawOutbuilding(f,width,d,h,r,c){
  f.w=width
  const w=Math.min(3.18,f.w*.58)
  shell(f,d,h,r,c,tile)
  // Keep the old cart opening and the blind rear. Recess both leaves
  // behind the jamb, with a continuous oak lintel across the head.
  const top=h*.835
  doorway(f,{x:0,width:w,height:top-.055,sill:.055,kind:'boarded',paired:true,paint:'#634e38',trim:'#503e2c'})
  f.box(0,top+.115,.009,w+.41,.23,.286,material('wood','#68533f'))
  if(f.w>8)for(const k of sides){
    const x=k*f.w*.36
    f.cut(x,h*.67,.53,.82)
    f.box(x,h*.67,-.134,.53,.82,.036,iron)
    for(let j=-2;j<=2;j++)f.box(x,h*.67+j*.143,-.032,.53,.155,.034,material('wood','#615443'),0,0,-.49)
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
        for(const y of [h+.21,h+.79])f.box(0,y,0,f.w,.05,.054,iron)
        const count=Math.ceil(f.w/.203)
        for(let k=0;k<count;k++)f.box(f.w*(k/count-.5),h+.48,0,.037,.88,.04,iron)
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
