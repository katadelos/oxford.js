import {tree} from '../../landscape/trees.js'
import {placed} from '../../core/placement.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {hippedRange} from '../../architecture/hipped.js'
import {facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {crossGable,gableFace} from '../../architecture/gable.js'
import {face,stack,arch,pitch,pi,sides,slate,oak} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'

const ash='#c9b895',trim='#e0d1ae',base='#b09b7d',iron='#333633'
const stone=material('rubble',ash),dress=material('ashlar',trim)
const source='Tyler, Oxoniensia 66, p.381 fig.10, c.1875; Church Heritage Record 627213; EA DSM'
function frame(level,x,z,X,Z){
  const f=placed(level,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0)
  f.w=Math.hypot(X-x,Z-z)
  return f
}
function light(f,id,x,width,lights,sill,height){
  f.opening({id,x,y:sill+height/2,width,height,lights,kind:'tracery',
    trim:dress,rise:width*.66,rows:Math.round(height/.46),bars:0})
}
function buttress(f,x,h,width,depth){
  for(let j=0;j<3;j++){
    const y=h*(.98-.315*j),z=(j+.5)*depth
    f.box(x,y/2,z,width,y,depth+.029,base)
    f.box(x,y,z+.035,width+.106,.197,depth+.143,trim,0,0,.54)
  }
}

// The north aisle stops short of the chancel. Keep the three east
// gables on the same datum, with the higher nave ridge visible between.
function churchRanges(level){
  function ridge(id,x,z,X,Z,depth,eaves,rise,gableEnds){
    return streetRange({id:'aldates-parish/'+id,period:1907,source,
      inferred:'Tracery curves and the western service wing',
      depth,eaves,wall:stone,roof:{kind:'pitched',rise,cover:slate},gableEnds},
      frame(level,x,z,X,Z))
  }
  function eastern(id,x,z,width,length,eaves,rise,lights){
    // The east apertures climb through the eaves. Return the eaves
    // course on the long walls only so it never crosses the glass.
    const f=frame(level,x-length,z+width,x,z+width)
    const model=building(f,{id:'aldates-parish/'+id,period:1907,source,
      inferred:'Tracery patterns and side windows',width:length,depth:width,eaves,
      wall:stone,roof:{kind:'pitched',rise,cover:slate}})
    const base=-1.42
    f.box(-facingDepth/2,(base+eaves)/2,-width/2,length-facingDepth,eaves-base,width-2*facingDepth,stone)
    f.block(0,-width/2,length,width)
    pitch(f,0,eaves,-width/2,length,width,rise,slate,stone,[-1])
    const front=model.elevation('front',f,{base,skin:true})
    const rear=model.elevation('rear',face(f,0,-width,pi),{base,skin:true})
    const plane=face(f,length/2,-width/2,pi/2)
    gableFace(plane,{width,base,eaves,rise,wall:stone})
    const end=model.elevation('right-gable',plane,{width,base,top:eaves+rise})
    for(const k of sides){
      end.beam(width*k/2,eaves,.133,0,eaves+rise,.133,.25,trim)
      buttress(end,k*(width*.5-.4),eaves,.79,.305)
    }
    end.box(0,.67,.14,width,.31,.63,trim)
    end.box(0,eaves+rise+.48,.17,.13,1.11,.16,{ornament:trim})
    end.box(0,eaves+rise+.69,.17,.77,.14,.16,{ornament:trim})
    light(end,'east',0,width*.612,lights,2.07,eaves-1.14)
    return {front,rear}
  }
  const north=eastern('north',375.35,490.98,5.96,30.74,7.07,3.21,3)
  eastern('chancel',378.53,496.94,7.14,10.64,7.39,3.27,5)
  const south=eastern('south',375.36,504.08,6.4,30.75,7.58,3.51,4)
  ridge('nave',346.05,504.08,367.89,504.08,7.14,8.07,4.04)
  const wing=ridge('west',344.61,492.04,338.42,492.04,4.94,4.33,1.77)
  wing.front.door({id:'yard',width:1.09,height:2.17,kind:'boarded'})
  for(const k of sides)light(wing.front,'light-'+k,k*1.84,.83,1,1.26,1.92)

  // Five nave bays, one behind the porch, then two shorter chancel bays.
  for(const [aisle,k,h] of [[north.rear,-1,7.07],[south.front,1,7.58]]){
    for(const y of [.56,h-.21])aisle.box(0,y,.09,aisle.w,.27,.51,trim)
    for(let i=0;i<7;i++){
      if(i===0&&k>0)continue
      const x=i<5?i*4.54:22.7+(i-5)*4.02,w=i<5?4.54:4.02
      light(aisle,'bay-'+i,k*(x+w/2-aisle.w/2),i<5?2.51:1.84,i<5?3:2,1.95,h-2.71)
      buttress(aisle,k*(x-aisle.w/2),h*.93,.61,.26)
    }
  }
  const porch=ridge('porch',348.77,513.04,348.77,510.48,4.19,3.53,2.02,[-1]).ends[-1]
  porch.door({id:'entrance',width:2.04,height:2.44,kind:'boarded',paired:true})
  arch(porch,0,2.55,1.05,.38,.22,.21,{ornament:trim})
  for(const k of sides){
    porch.beam(k*2.11,3.49,.19,0,5.52,.19,.2,trim)
    porch.box(k*1.1,1.27,.27,.24,2.54,.36,trim)
    porch.box(k*.59,1.32,.019,.85,.095,.09,iron)
  }
}

// Christopher's 1873 tower, with clasping buttresses and projecting
// stair. EA DSM peak at E451342 N205999. Pinnacle height inferred.
function tower(church){
  const x=342.82,z=500.51,r=3.23
  const t=hippedRange({id:'aldates-parish/tower',period:1907,source,
    inferred:'Spire ribs, louvers and pinnacle heights',wall:stone,
    depth:2*r,eaves:16.86,roof:{rise:0,cover:slate}},frame(church,x-r,z+r,x+r,z+r))
  for(const y of [.67,5.66,11.22,15.92,16.85])church.box(x,y,z,7.09,.28,7.09,trim)
  for(const f of [t.left,t.right,t.front,t.rear]){
    light(f,'belfry',0,1.95,2,12.06,3.62)
    for(let j=0;j<8;j++)f.box(0,12.21+j*.254,.043,1.85,.078,.049,iron)
    f.opening({id:'stair',kind:'fixed',x:0,y:8.67,width:.32,height:1.42,lights:1,rows:4})
    for(let j=-4;j<=4;j++)f.box(j*.72,16.41,.13,.35,.47,.22,base)
    for(const k of sides){
      buttress(f,k*2.88,16.31,.74,.275)
      f.beam(k*.91,17,-.26,0,19.86,-.26,.21,trim)
      f.beam(k*.47,17,-.25,0,18.85,-.25,.2,iron)
    }
  }
  for(const d of sides)for(const k of sides){
    church.cyl(x+3*d,17.58,z+3*k,.035,.43,1.72,trim,4)
    church.cyl(x+3*d,16.88,z+3*k,.46,.52,.19,base,8)
  }
  church.cyl(343.69,5.51,504.16,1.06,1.06,11.6,base,8)
  church.block(343.69,504.16,1.96,1.96)
  church.cyl(343.69,12.15,504.16,.07,1.26,1.85,slate,8)
  church.cyl(x,23.69,z,.068,3.48,13.66,'#656469',8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const a=(j+.5)*pi/4
    church.beam(x+3.47*Math.cos(a),16.9,z+3.47*Math.sin(a),x,30.52,z,.083,base)
  }
  church.cyl(x,30.8,z,.038,.069,1.97,iron)
  church.box(x,31.21,z,1.02,.096,.11,iron)
}

function churchyard(s){
  function rail(x,z,X,Z){
    const f=frame(s.level((x+X)/2,(z+Z)/2),x,z,X,Z)
    f.box(0,-.11,-.2,f.w,1.6,.4,base)
    f.block(0,-.2,f.w,.4,false)
    f.box(0,.74,-.17,f.w,.113,.52,trim)
    for(const y of [.98,1.8])f.box(0,y,-.18,f.w,.043,.049,{ornament:iron})
    const count=Math.ceil(f.w/.159)
    for(let j=0;j<count;j++){
      const u=f.w*((j+.5)/count-.5)
      f.box(u,1.37,-.18,.031,1.23,.032,{ornament:iron})
      if(j%12===0)f.cyl(u,1.42,-.18,.066,.066,1.34,iron)
    }
  }
  rail(333.42,513.75,343.32,514.99)
  rail(350.05,515.31,379,513.13)
  rail(333.42,513.75,332.2,503.95)
  rail(332.2,497.3,336.45,490.12)
  rail(336.45,490.12,372,488.7)
  tree(s,380.24,510.35,9.17)
  tree(s,336.24,510.17,6.21)
  rail(379,513.13,385,510.5)
  rail(385,510.5,383,488)
  rail(383,488,372,488.7)
  for(const [x,z] of [[381,504],[382.8,508],[381,490.4],[378.2,491.5],[370,511.4],[359,512.67]]){
    s.box(x,.58,z,.21,1.16,.69,base)
    s.cyl(x,1.13,z,.345,.345,.21,base,16,pi/2)
    s.box(x,.12,z,.47,.23,.92,ash)
    s.block(x,z,.44,.84)
  }

}

// South side of Pembroke Street. The last house stops at the back of
// the two gabled cases to keep their shallow return free of party walls.
function houses(s){
  function house(id,x,z,X,Z,depth,eaves,wall,rise){
    return streetRange({id:'aldates-parish/'+id,period:1907,depth,eaves,wall,
      source:'OS Oxford 25-inch, Pembroke Street, south side',
      inferred:'House divisions, gables and fenestration before street widening',
      roof:{kind:'pitched',rise,cover:slate}},frame(s.level((x+X)/2,(z+Z)/2),x,z,X,Z))
  }
  const plots=[330,335.9,341.1,346.3,351.7,357.1,362.8,369.5,374.2,377.94]
  const heights=[8.41,9.26,10.35,10.04,9.93,10.37,9.21,8.49,8.93]
  const walls=[stone,material('brick','#a5684f'),material('render','#d5c5a6'),material('ashlar','#c2ad8f')]
  const line=x=>476.23+.067*(x-330)
  for(const [j,h] of heights.entries()){
    const x=plots[j],X=plots[j+1],wall=walls[j%4]
    const {front,rear}=house('pembroke-'+(j+1),X,line(X),x,line(x),8.41,h,wall,2.94)
    for(const f of [front,rear]){
      f.box(0,h-.25,.14,f.w,.22,.45,trim)
      for(const k of sides){
        f.opening({id:'first-'+k,kind:'sash',x:k*f.w*.236,y:4.77,width:1.14,height:1.82,lights:2})
        f.opening({id:'second-'+k,kind:'sash',x:k*f.w*.236,y:h-1.42,width:1.08,height:1.41,lights:2})
      }
      f.opening({id:'room',kind:'sash',x:f.w*.205,y:1.77,width:Math.min(1.76,f.w*.42),height:1.85,lights:3})
      f.door({id:'entry',x:-f.w*.242,width:1.11,height:2.21,fanlight:'square',fanHeight:.29,paint:oak})
      f.box(-f.w*.242,2.7,.18,1.62,.14,.57,trim)
      if(j>=7)crossGable(f,'gable',{x:0,width:f.w,eaves:h,rise:2.63,depth:4.2,wall,cover:slate})
    }
    stack(face(front,front.w/2-.51,-4.21,pi/2),0,h+2.63,0,3,'#a06b56')
  }
  const {front}=house('corner',382.59,488.07,380.66,479.64,2.68,8.95,stone,1.66)
  for(const k of sides){
    const u=k*front.w/4
    const g=crossGable(front,'gable-'+k,{x:u,width:front.w/2,eaves:8.95,rise:2.63,depth:2.68,wall:stone,cover:slate})
    g.opening({id:'attic',kind:'sash',x:0,y:9.73,width:.89,height:1.02,lights:2})
    for(const y of [4.76,7.05])front.opening({id:'room-'+k+'-'+y,kind:'sash',x:u,y,width:2.32,height:1.82,lights:3})
    front.shop({id:'case-'+k,x:u,width:front.w/2-.06,entry:k,tint:k<0?'#38463f':'#68453a'})
  }
}

export function parishFront(s){
  const church=s.level(357,501)
  churchRanges(church)
  tower(church)
  churchyard(s)
  houses(s)
}
