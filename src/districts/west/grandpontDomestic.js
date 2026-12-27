import {retain} from '../../core/placement.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {face,groundLevel,gradedSill,pitch,trim,iron,slate,stack,pi,sides} from '../../architecture/range.js'
import {brick,lights} from './grandpontRanges.js'

// Reserve the whole recessed lobby behind the front including the fixed fanlight.
export function terraceRange(s,id,[a,b,A,B],spec){
  const x=(a+A)/2,z=(b+B)/2,yaw=Math.atan2(b-B,A-a)
  const p=face(s.level(x,z),x,z,yaw)
  p.w=Math.hypot(A-a,B-b)
  const range=streetRange({id:'grandpont/'+id,frontDepth:.86,...spec},p)
  range.ground=face(s,x,z,yaw)
  return range
}

const flags='#b6a487',slab='#cdc1a9',clay='#8b5140',plum='#674237'
export function lintel(f,x,y,width,colour=trim){
  f.box(x,y+.102,.026,width+.32,.204,.137,colour)
  f.box(x,y+.222,.051,width+.38,.043,.161,colour)
}

// On the narrow side of Newton Road the landing retreats under the lintel.
export function entrance(f,id,x,paint,gate,rise=.2,head=trim){
  const bottom=groundLevel(f,x,gate)+.095
  const raised=rise>.6,sill=raised?rise:gradedSill(f,x,1.04,rise)
  const recess=raised?.68:.27,total=raised?2.49:2.36,width=raised?1.22:1.14
  f.aperture({x,width,base:sill-(raised?.566:.05),top:sill+total+.09})
  f.door({id,x,z:-recess,width:width-.206,sill,height:total-.333,paint,fanlight:'square',fanHeight:.333})
  lintel(f,x,sill+total+.09,width,head)
  const landing=raised?-.28:.12,foot=raised?Math.min(2.28,gate-.36):.12+Math.min(.55,gate*.56)
  const n=Math.max(1,Math.round((sill-bottom)/.179)-Number(raised)),tread=(foot-landing)/n
  f.box(x,sill-.09,(landing-recess)/2,width,.14,recess+landing,slab)
  for(let i=0;i<n;i++){
    const top=sill-.021-(sill-bottom)*(i+Number(raised))/(n+Number(raised)),z=landing+(i+.5)*tread
    const base=groundLevel(f,x,z)-.23
    f.box(x,(top+base)/2,z,width-.018,top-base,tread+.003,flags)
    if(raised)f.box(x,top-.012,z+tread/2,.996*width,.036,.06,slab)
  }
  if(raised)for(const k of sides){
    const u=x+k*(width/2+.077),y=sill+.44,Y=bottom+.33
    f.beam(u,y,0,u,Y,foot,.175,clay)
    f.beam(u,y+.077,0,u,Y+.077,foot,.202,plum)
    for(let i=0;i<n;i++){
      const top=y+(Y-y)*(i+.5)/n
      f.box(u,(top-.3)/2,(i+.5)*foot/n,.154,top+.3,foot/n,clay)
    }
    f.obstacle(u,foot/2,.154,foot)
  }
}

// Centre the gate on the actual threshold, hanging it back along the path.
export function garden(g,x,w,door,z,colour,rails=true,hinge=Math.sign(door-x)||1){
  const bars=retain(g,'garden-iron')
  g.box(door,-.095,z/2,1.09,.261,z+.24,flags)
  for(const k of sides){
    const post=door+k*.776,end=x+k*w/2
    const span=k*(end-post),u=(post+end)/2
    if(span<.085)continue
    const h=rails?.48:.69
    g.box(u,h/2-.22,z,span,h+.44,.2,colour)
    g.box(u,h+.03,z,span,.085,.248,slab)
    g.obstacle(u,z,span,.203)
    if(rails){
      const count=Math.ceil(span/.18)
      for(const y of [.635,1.061])bars.box(u,y,z,span,.038,.046,iron)
      for(let i=0;i<count;i++)bars.box(u+span*((i+.5)/count-.5),.852,z,.027,.63,.027,iron)
    }
    g.box(post,.423,z,.25,1.464,.25,colour)
    g.box(post,1.178,z,.311,.092,.317,slab)
    g.obstacle(post,z,.25,.25)
  }
  if(z>1.92){
    const u=door+hinge*.632
    for(const y of [.256,1.042])bars.box(u,y,z-.698,.045,.049,1.182,iron)
    for(let i=0;i<8;i++)bars.box(u,.657,z-.14-i*.157,.029,.918,.028,iron)
  }
}

export function eaves(f,h){
  f.box(0,h-.161,.123,f.w,.144,.113,iron)
  f.box(0,h-.115,.193,f.w,.058,.052,iron)
}
export function pipe(f,x,h){
  const low=groundLevel(f,x)+.15
  f.cyl(x,(h+low-.23)/2,.113,.054,.054,h-low-.23,iron,8)
  f.beam(x,h-.23,.113,x,h-.159,.159,.109,iron)
  for(const y of [low+.39,h*.53,h-.46])f.box(x,y,.082,.161,.056,.195,iron)
  f.beam(x,low,.113,x,low-.1,.269,.119,iron)
}
export function partyStack(f,x,h,d,r,c){
  stack(f,x,h+r-.356,-d/2,4,c)
  f.box(x,h+r+.395,-d/2,1.806,.095,.828,c)
  for(const k of sides)f.box(x,h+r-.181,-d/2+k*.39,1.777,.18,.146,slate,0,0,k*.54)
}

// Rear face reads in reverse. Grade service doors separately from front sills.
export function yard(range,id,x,w,hand,d,length,colour,high=false,taper=0){
  const {ground,rear}=range
  const g=face(ground,x+(range.shift??0),-d,pi)
  const width=Math.max(1.958,Math.min(2.5,w*.472)),depth=length<2.5?0:Math.min(length-.82,high?4.34:3.5)
  const u=-x+hand*(w/2-width/2-.105)
  const v=-x-hand*w*.235,base=groundLevel(rear,u,depth)
  if(!depth){
    rear.door({id:id+'-yard',x:u,sill:gradedSill(rear,u,.88,.11),width:.88,height:1.98,
      kind:'boarded',paint:'#4c4936'})
    rear.box(u,base-.083,.181,1.05,.351,.372,slab)
  }else{
    const h=base+(high?4.96:2.52),wall=brick(colour)
    const p=face(rear,u,depth)
    const room=rear.elevation(id+'-scullery',p,{width,base:base-.94,top:h,wall,skin:true})
    p.box(0,(h+base-.94)/2,-(depth+.16)/2,width,h-base+.94,depth-.16,wall)
    p.block(0,-depth/2,width,depth)
    pitch(p,0,h,-depth/2,width,depth,.872,slate,wall)
    room.door({id:'yard',x:-hand*(width/2-.544),sill:gradedSill(p,-hand*.55,.86,.146),
      width:.811,height:1.943,kind:'boarded',paint:'#4c4936'})
    lights(room,'light',hand*(width/2-.536),base+1.54,.712,.924,2,2,{kind:'casement'})
    if(high)lights(room,'upper',0,h-1.4,1.021,1.237)
    room.box(-hand*(width/2-.544),base-.091,.19,.992,.372,.41,slab)
    eaves(room,h)
  }
  lights(rear,id+'-kitchen',v,groundLevel(rear,v)+1.49,1.034,1.332)
  g.box(0,-.142,length/2,w,.294,length,'#83815a')
  g.box(-hand*w*.23,-.118,length/2,w*.445,.298,length,'#917f67')
  g.box(0,-.11,depth+.354,w,.291,.748,flags)
  g.box(w/2,.401,length/2,.14,1.757,length,clay)
  g.box(w/2,1.315,length/2,.18,.087,length,plum)
  g.obstacle(w/2,length/2,.14,length)
  const change=taper*length
  g.box(-change/2,.42,length,w+change,1.841,.158,clay)
  g.box(-change/2,1.371,length,w+change,.092,.207,plum)
  g.obstacle(-change/2,length,w+change,.158)
}
