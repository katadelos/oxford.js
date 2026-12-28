import {facade} from '../../core/facade.js'
import {masonry,material} from '../../architecture/materials.js'
import {thatchedRange} from '../east/headingtonThatch.js'
import {run,face,pitch,opening,door,sash,stack,pi,sides,slate,trim,oak,iron} from '../../architecture/range.js'

export const rubble='#c5b69a',lime='#e0d5bc',tile='#8a5741',brick='#a15e44',stoneSlate='#898373',thatch='#998056'

// Front and back are recessed independently. A low, swept eave covers
// the whitewashed cottages. The later brick pairs have shallower slates.
export function range(a,b,A,B,d,h,r,wall=rubble,roof=stoneSlate){
  const f=run(a,b,A,B),w=f.w,back=face(f,0,-d,pi)
  function fabric(s,...box){
    if(wall===lime)s.box(...box,wall)
    else masonry(s,...box,wall,0,wall===brick?'brick':'rubble')
  }
  fabric(f,0,h/2-1,-d/2,w,h+2,d-.32)
  f.block(0,-d/2,w,d)
  for(const side of [f,back]){
    side.cut=facade(side,w,h,-2,(...box)=>fabric(side,...box))
    if(roof===thatch){
      for(let j=0;j<3;j++)side.box(0,h-.09+j*.12,.28-j*.088,w+.57,.17,.36,roof)
    }else{
      side.box(0,h-.095,.035,w+.17,.14,.19,roof===slate?'#d6d0c1':'#b9a990')
      side.box(0,h-.06,.133,w+.18,.097,.099,iron)
    }
  }
  pitch(f,0,h,-d/2,w,d,r,roof,wall)
  if(roof===thatch){
    f.cyl(0,h+r-.05,-d/2,.24,.24,w+.49,'#af956a',9,pi/2)
    for(const k of sides)f.box(0,h+r-.21,-d/2+k*.29,w+.3,.15,.68,'#af956a',0,0,k*Math.atan2(2*r,d))
  }
  f.back=back
  return f
}

export function dormer(f,x,h,roof){
  const g=face(f,x,.09)
  g.box(0,h+.44,-.8,1.52,1.26,1.6,lime)
  pitch(face(g,0,-.84,pi/2),0,h+1.06,0,1.99,1.62,.62,roof,lime)
  opening(g,0,h+.5,1,.94,2,1)
}

// Units follow the plot divisions, never a fixed row length. Frontage
// colours, back doors and party stacks are interpretations throughout.
export function house(a,b,A,B,d,n=1,h=4.8,wall=rubble,roof=stoneSlate){
  const w=Math.hypot(A-a,B-b),unit=w/n
  const low=roof===thatch||h<4.2,victorian=wall===brick
  const rise=d*(low?.6:roof===slate?.31:.45)
  let f
  if(roof===thatch){
    f=run(a,b,A,B)
    const brows=Array.from({length:n},(_,i)=>(i-(n-1)/2)*unit)
    // Wolvercote History Society, Wren's Cottage (1905). In the low
    // whitewashed range one small light sits over the entrance and
    // another to its right. Local type, exact plot and axes uncertain.
    if(n===1&&wall===lime&&h<2.75&&unit>8)brows.push(unit*.31)
    const fabric=material(wall===lime?'render':victorian?'brick':'rubble',wall)
    f.back=thatchedRange(f,d,h,rise,fabric,brows,-2)
  }else f=range(a,b,A,B,d,h,rise,wall,roof)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*unit,hand=i%2?1:-1
    const middle=unit>=7.2
    const dx=middle?0:hand*unit*.252
    door(f,x+dx,.94,2.07,victorian?'#364c45':i%2?'#6c4437':'#3d4841')
    if((middle||low)&&(roof!==thatch||h>2.75)){
      f.box(x+dx,2.33,.29,1.67,.094,.74,roof,0,0,.24)
      for(const k of sides)f.beam(x+dx+k*.59,1.98,.18,x+dx+k*.59,2.28,.56,.071,oak)
    }
    const windows=middle?[-.31,.31]:[-hand*.175]
    for(const u of windows){
      const X=x+u*unit
      if(victorian)sash(f,X,1.38,1.18,1.61)
      else opening(f,X,1.35,unit>5?1.49:1.12,1.22,unit>5?3:2,1)
      if(!low){
        if(victorian)sash(f,X,h-1.06,1.11,1.42)
        else opening(f,X,h-.89,1.18,1.18,2,1)
      }
    }
    if(low&&h>2.75&&roof!==thatch)dormer(f,x,h,roof)
    if(!low&&(middle||victorian))opening(f,x+dx,h-.86,.82,1.08,2,1)
    opening(f.back,-x,1.35,1.25,1.24,2)
    if(!low)opening(f.back,-x,h-.95,1.15,1.21,2)
    if(i%2===0||i===n-1){
      const X=i+1<n?x+unit/2:x+unit/2-.84
      stack(f,X,h+rise-.31,-d/2,n===1?2:3,victorian?brick:'#9c684e')
    }
  }
  if(n===1&&unit>8)stack(f,-w/2+.79,h+rise-.38,-d/2,2,'#965d45')
  return f
}

export function inn(f,name,h){
  const w=Math.min(f.w-1,name.length*.38+.85)
  f.sign(name,0,h,.16,w,.58,'#2c4038','#efdb9d')
  const x=-f.w/2+.42
  f.box(x,3.82,.78,.075,.09,1.63,iron)
  f.beam(x,3.38,.05,x,3.81,.82,.059,iron)
  for(const z of [.74,1.37])f.box(x,3.64,z,.037,.39,.036,iron)
  f.box(x,3.06,1.06,.11,.97,1.04,oak)
  for(const k of sides)f.sign(name,x+k*.066,3.06,1.06,.99,.86,'#314239','#f3dc99',k*pi/2)
}

// Cartsheds, loose boxes, barns and small service ranges.
export function barn(a,b,A,B,d,h=3.1,roof=tile){
  const f=run(a,b,A,B),w=f.w
  masonry(f,0,h/2-.84,-d/2,w,h+1.68,d,rubble)
  f.block(0,-d/2,w,d)
  pitch(f,0,h,-d/2,w,d,d*.41,roof,rubble)
  const width=Math.min(2.9,w*.56),y=Math.min(3.4,h-.17)
  for(const k of sides){
    f.box(k*width*.253,y/2-.2,.036,width*.492,y+.4,.077,k>0?'#665244':oak)
    f.beam(k*.09,.17,.081,k*(width*.49),y-.16,.081,.082,'#96775b')
    if(w>7)f.box(k*w*.337,h-.79,.04,.21,.77,.09,iron)
  }
  f.box(0,y,.047,width+.42,.17,.18,oak)
  return f
}

export function boundary(points,h=.93){
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[A,B]=points[j]
    const n=Math.ceil(Math.hypot(A-a,B-b)/5)
    const step=i=>[a+(A-a)*i/n,b+(B-b)*i/n]
    for(let i=0;i<n;i++){
      const f=run(...step(i),...step(i+1))
      masonry(f,0,h/2-.45,0,f.w+.02,h+.9,.37,'#b8aa8e')
      f.box(0,h,0,f.w+.04,.14,.45,trim)
      f.obstacle(0,0,f.w,.37)
    }
  }
}
