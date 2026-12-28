import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {run,shell,face,pitch,passage,door,opening,sash,stack,pediment,pi,sides,trim,pane,iron,oak,slate} from '../../architecture/range.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

// Coursed rubble and ashlar, rendered timber fronts and stone slates.
// The colours, paint and internal divisions of the shop windows are inferred.
export const honey='#c5af8b',rubble='#bbab90',ashlar='#d5c2a2',wash='#e3d9c5',ochre='#cdb591'
export const stoneRoof='#82796c',darkRoof='#716e66',green='#284539',lake='#6f3730',blue='#3b494c'
const clay='#955f47'

export function gabled(f,x,w,y,d,r,wall,roof=stoneRoof){
  pitch(face(f,x,-d/2+.085,pi/2),0,y,0,d,w,r,roof,wall)
  for(const k of sides)f.beam(x+k*w/2,y,.149,x,y+r,.149,.147,trim)
}

export function dormer(f,x,y,wall,roof){
  const d=face(f,x,-.72)
  d.box(0,y+.64,-.94,1.46,1.47,1.88,wall)
  opening(d,0,y+.59,1.1,1.06,2,1,trim)
  gabled(d,0,1.64,y+1.34,2.18,.78,wall,roof)
}

export function oriel(f,x,y,w,h,colour,depth=.54,n=3){
  const d=face(f,x,depth),m=w*.72
  f.box(x,y,depth*.47,m,h+.21,depth,colour)
  opening(d,0,y,m-.23,h,n,2,colour)
  for(const k of sides){
    const side=face(f,x+k*(w+m)/4,depth/2,k*Math.atan2(depth,(w-m)/2))
    const u=Math.hypot(depth,(w-m)/2)
    side.box(0,y,-.069,u+.09,h+.22,.14,colour)
    side.box(0,y,.025,u-.14,h-.04,.065,pane)
    for(const j of sides)side.box(0,y+j*h/6,.071,u,.056,.069,colour)
    f.box(x,y+k*(h/2+.124),depth/2,w+.08,.17,depth+.32,colour)
  }
}

export function shop(f,x,w,c,depth=.22){
  const d=face(f,x,depth)
  d.box(0,.97,-depth/2,w,3.52,depth+.07,c)
  opening(d,0,1.55,w-.25,1.86,Math.max(2,Math.round(w/.85)),1,c)
  d.box(0,2.79,.064,w+.06,.4,.23,c)
  d.box(0,3.05,.095,w+.15,.116,.37,trim)
  for(const k of sides){
    d.box(k*(w/2-.062),1.07,.115,.154,3.23,.25,c)
    d.box(k*(w/2-.062),2.57,.155,.245,.16,.34,trim)
    d.box(k*w*.22,.33,.023,w*.385,.35,.054,oak)
  }
}

export function pentice(f,w,y,depth=.98){
  f.box(0,y,.44*depth,w,.152,depth*1.18,stoneRoof,0,0,.49)
  f.box(0,y-.32,depth*.96,w,.09,.122,iron)
}

export function fascia(f,label,y,c,width=f.w-.5,z=.362){
  f.sign(label,0,y,z,width,.446,c,'#efe0bb')
  f.box(0,y+.248,z-.064,width+.12,.095,.232,trim)
}

// Raise individual entrances above their local threshold. On the Hill
// even one short range can climb a metre from one end to the other.
export function threshold(f,x,c=oak,h=2.27){
  const base=heightAt(...world(...f.point(x,.32)))-f.height
  door(face(f,x,0),0,1.03,h+base,c)
  f.box(x,base-.102,.235,1.38,.498,.533,trim)
}

export function parapet(f,h,w=f.w){
  f.box(0,h+.35,-.06,w,.92,.452,ashlar)
  f.box(0,h+.83,-.06,w+.11,.13,.56,trim)
  f.box(0,h-.065,.129,w+.17,.155,.42,trim)
}

// One bay per letter, seen from outside. Lower case is the ground
// floor, upstairs strings allow an independent rhythm and spacing.
// b = angled bay, c = casement, d = door, g = closed gates, m =
// stone mullions, o = oriel, p = pedimented door, s = sash, w = shop.
function front(f,d,h,r,ground,wall,style='',upper=ground.replace(/./g,'s'),paint=green,name){
  const roof=style.includes('slate')?slate:wall===rubble?darkRoof:stoneRoof
  const rear=shell(f,d,h,r,wall,roof)
  const w=f.w/ground.length
  for(let i=0;i<ground.length;i++){
    const x=(i+.5)*w-f.w/2,k=ground[i],width=Math.min(w*.61,1.27)
    if(k==='d'||k==='p'){
      threshold(f,x,paint)
      if(k==='p')pediment(f,x,2.66,1.93,.42)
    }else if(k==='w')shop(f,x,w-.13,paint)
    else if(k==='b')oriel(f,x,1.56,Math.min(w-.28,3.16),1.71,paint)
    else if(k==='g'){
      f.box(x,1.24,.044,w-.25,3.22,.14,oak)
      for(let j=1;j<9;j++)f.box(x+w*(j/9-.5),1.3,.136,.032,3.09,.052,iron)
      f.box(x,2.98,.135,w,.22,.28,trim)
    }else if(k==='c'||k==='m'){
      opening(f,x,1.58,k==='c'?width:Math.min(2.16,w*.74),1.47,k==='c'?2:3,k==='c'?1:2,trim)
      f.box(x,2.475,.123,Math.min(w-.12,k==='c'?width+.37:2.52),.119,.276,k==='c'?oak:trim)
    }else if(k==='s')sash(f,x,1.57,width,1.8)
  }
  if(style.includes('timber')){
    for(let i=0;i<=upper.length;i++)f.box(f.w*(i/upper.length-.5),h/2+1.39,.089,.163,h-2.68,.18,oak)
    for(const y of [2.92,h-.11])f.box(0,y,.091,f.w,.194,.225,oak)
  }
  const u=f.w/upper.length
  for(let i=0;i<upper.length;i++){
    const x=(i+.5)*u-f.w/2,k=upper[i],width=Math.min(u*.55,1.19),y=h-1.25
    if(h>7.78)sash(f,x,4.36,width,1.78)
    if(k==='o')oriel(f,x,y,Math.min(u-.45,2.76),1.48,oak,.45,4)
    if(k==='b')oriel(f,x,y,Math.min(u-.37,2.89),1.68,trim)
    if(k==='c'||k==='m')opening(f,x,y,k==='c'?width:Math.min(1.92,u-.51),1.32,k==='c'?2:3,k==='c'?1:2)
    if(k==='s')sash(f,x,y,width,h>7.78?1.29:1.63)
    if(style.includes('gable'))gabled(f,x,u,h,d*.61,Math.min(2.26,u*.64),wall,roof)
    opening(rear,x,y,width,1.36,2,1)
    if(i===0)door(rear,x,.87,2.07,oak)
    else opening(rear,x,1.43,width,1.21,2,1)
  }
  if(style.includes('pent'))pentice(f,f.w,3.06)
  if(style.includes('parapet'))parapet(f,h)
  if(style.includes('single'))gabled(f,0,f.w,h,d*.71,Math.min(3.17,f.w*.57),wall,roof)
  if(style.includes('attic')){
    const n=Math.max(1,Math.round(f.w/5.9))
    for(let i=0;i<n;i++)dormer(f,(i+.5)*f.w/n-f.w/2,h,wall,roof)
  }
  if(name)fascia(f,name,style.includes('pent')?3.18:2.81,paint,Math.min(6.72,f.w-.48),style.includes('pent')?.98:.43)
  eavesGutter(f,f.w,h-.05)
  fallPipe(f,-f.w/2+.175,h-.05,0,.162,.147)
  stack(f,-f.w/2+.59,h+r-.4,-d/2,f.w>8?3:2,wall===wash?clay:rubble)
  if(f.w>10.3)stack(f,f.w/2-.66,h+r-.47,-d/2,2,clay)
}

export function archway(f,d,h,r,wall=ashlar,span=2.7,singleLight=true){
  passage(f,d,h,span/2,2.53,.67,wall)
  pitch(f,0,h,-d/2,f.w,d,r,stoneRoof,wall)
  if(singleLight)sash(f,0,h-1.14,1.28,1.55)
}

// Local schedules use positive westings and northings from the scene
// origin. Change direction at each kink, with each plot on its own level.
export function range(a,b,A,B,plots){
  const x=z=>a+(z-b)*(A-a)/(B-b)
  let u=b
  for(const [v,depth,...spec] of plots){
    const f=run(-x(u),-u,-x(v),-v)
    u=v
    if(typeof depth==='function')depth(f,...spec)
    else front(f,depth,...spec)
  }
}
