import * as T from 'three'
import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {face,run,opening,door,stack,pi,trim,sides,slate} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {belt,boundary,house,outbuilding,stone,brick,buff,shell,sash,sign,tile} from '../east/oldHeadingtonFabric.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,gravel,lawn} from '../../landscape/cover.js'

// OS 25-inch SP 403 014–402 019, c.1900. NHLE 1368262 describes the
// pointed limestone spans and cutwaters. Six further flood openings on
// the Berkshire bank (New Bridge, thames.me.uk/NewBridge.pdf p.2).
// BM 219.8 feet taken on the parapet. Arch spacing, recess depth, and the
// two small crossings at the corn mill are inferred from the EA 1 m DTM.
const bridges=[
  [-10637.2,5101,-4,42,4.9,2.16,6,6,-1.89],
  [-10640.25,5163.5,-.5,37,5.4,1.26,6,7,-1.17],
  [-10851,4707,12,4.5,5.3,1.34,1,8,-1.06],
  [-10803,4725,14,5.25,5.3,1.28,1,8,-1.31],
  [-11676.6,1043.65,15,-.1,4.6,6.09,1,7,4.72]
].map(([a,b,da,db,width,y,n,apron,bed])=>{
  const length=Math.hypot(da,db)
  return {a,b,c:da/length,s:db/length,angle:Math.atan2(db,da),width,y,n,apron,bed,r:length/2}
})

function grade({a,b,c,s,r,y,apron},x){
  if(Math.abs(x)<=r)return y
  const end=Math.sign(x)*(r+apron)
  const h=heightAt(...world(a+c*end,b+s*end))+.05
  return y+(h-y)*(Math.abs(x)-r)/apron
}

export function valeDeck(a,b){
  if(a< -11695||a> -10626||b<1038||b>5191||b>1049&&b<4690)return null
  for(const q of bridges){
    const u=a-q.a,v=b-q.b,x=u*q.c+v*q.s,z=v*q.c-u*q.s
    if(Math.abs(x)<=q.r+q.apron&&Math.abs(z)<=q.width/2+.05)
      return Math.max(grade(q,x),heightAt(...world(a,b)))
  }
  return null
}

// A pair of circular arcs meeting at a point. The extruded section forms
// both spandrels and the open soffit. Stone rings follow the same curve.
function vault(f,x,h,r,rise,w){
  const radius=(r*r+(rise*1.18)**2)/(2*r)
  const soffit=u=>h-.64-rise+Math.sqrt(Math.max(0,radius**2-(Math.abs(u)+radius-r)**2))/1.18
  const section=new T.Shape()
  section.moveTo(x-r,h-.17)
  for(let i=-9;i<=9;i++){
    const u=r*i/9,t=soffit(u)
    section.lineTo(x+u,t)
    if(i===9)continue
    const v=r*(i+1)/9,l=soffit(v),theta=Math.atan2(l-t,v-u)
    for(const k of sides)f.box(x+(u+v)/2,(t+l)/2+.125,k*(w/2+.026),
      Math.hypot(v-u,l-t)-.012,.32,.13,i%3?buff:'#a9987b',0,theta)
  }
  section.lineTo(x+r,h-.17)
  section.closePath()
  const mesh=new T.Mesh(new T.ExtrudeGeometry(section,{depth:w,bevelEnabled:false}),
    new T.MeshLambertMaterial({color:'#ac9b7e'}))
  mesh.position.z=-w/2
  mesh.receiveShadow=mesh.castShadow=true
  f.add(mesh)
}

function bridge(q,main){
  const {a,b,angle,r,width,y,apron,n}=q
  const f=site(0,0,a,b,angle),h=y-f.height,base=q.bed-f.height-.76,w=width+.76
  const span=2*r/n,pier=main?1.21:.98,top=h+.81
  f.box(0,h-.11,0,2*r,.22,w,'#b9a683')
  for(let i=0;i<=n;i++){
    const x=i*span-r
    masonry(f,x,(base+h)/2,0,pier,h-base,w,stone)
    if(i<n)vault(f,x+span/2,h,(span-pier)/2,main?2.62:1.33,w)
    if(!main||!i||i===n)continue
    // Pointed upstream and downstream cutwaters, continued to foot level.
    for(const k of sides){
      const z=k*(w/2-.12)
      masonry(f,x,(h+base)/2,z,1.63,h-base,1.63,'#a89776',pi/4)
      for(const j of sides){
        const lip=z+k*.61
        masonry(f,x+.5*j,h+.37,lip,1.52,.86,.32,stone,k*j*pi/4)
        f.box(x+.5*j,top,lip,1.58,.13,.41,trim,k*j*pi/4)
        f.obstacle(x+.5*j,lip,.82,.28,k*j*pi/4)
      }
    }
  }
  for(const k of sides){
    const z=k*(width/2+.19)
    for(let i=0;i<n;i++){
      const x=(i+.5)*span-r,d=main?span-1.77:span
      masonry(f,x,h+.34,z,d,.89,.38,stone)
      f.box(x,top,z,d+.08,.15,.46,trim)
      f.obstacle(x,z,d,.38)
    }
    const end=grade(q,k*(r+apron))-f.height,theta=k*Math.atan2(end-h,apron)
    const x=k*(r+apron/2),l=Math.hypot(apron,end-h)
    f.box(x,(h+end)/2-.14,0,l+.04,.28,w,'#b9a683',0,theta)
    for(let j=0;j<6;j++){
      const t=(j+.5)/6,cap=h+(end-h)*t-.16
      masonry(f,k*(r+apron*t),(cap+base)/2,0,apron/6+.01,cap-base,w-.08,stone)
    }
    for(const side of sides){
      const u=side*(width/2+.19)
      f.box(x,(h+end)/2+.26,u,l+.06,1,.39,stone,0,theta)
      f.box(x,(h+end)/2+.81,u,l+.07,.14,.46,trim,0,theta)
      f.obstacle(x,u,apron,.38)
      f.box(k*(r+apron),end+.21,u,.56,1.48,.54,buff)
    }
  }
}

// OS plots 130 and 132, Rose & Crown and May Bush. The north inn is
// also called the Old Rose in the Historic England HT04718 catalogue.
// Retain the map names and pre-extension footprints. Inn openings, roof
// finishes and the mill's hoist are reconstructed.
function inns(s){
  const inn=run(-10625.2,5061.3,-10622.2,5077.3)
  const rear=shell(inn,10.3,5.32,3.33,stone,tile)
  for(const x of [-6.25,-3.11,0,3.11,6.25]){
    if(x===0)door(inn,x,1.18,2.28,'#404435')
    else opening(inn,x,1.4,1.67,1.41,3)
    sash(inn,x,4.05,1.12,1.4)
    sash(rear,x,4.05,1.09,1.34)
    opening(rear,x,1.35,1.32,1.21,3)
  }
  const river=face(inn,inn.w/2,-5.15,pi/2)
  for(const x of [-2.26,2.26])for(const y of [1.44,4.07])sash(river,x,y,1.25,1.39)
  sign(inn,'ROSE & CROWN',5.3,2.98)
  for(const k of sides)stack(inn,6.65*k,8.39,-5.15,3,brick)
  outbuilding(-10612.1,5075.5,-10607.6,5074.7,3.62,2.82)
  outbuilding(-10624.2,5056.7,-10620.7,5056.3,3.77,2.35)
  const may=house(-10644.8,5140.1,-10643.1,5124.1,6.14,4.72,2.44,buff)
  masonry(may,0,-1.49,-3.07,may.w,2.34,6.11,stone)
  sign(may,'MAY BUSH',4.58,2.71)
  const south=face(may,may.w/2,-3.07,pi/2)
  for(const y of [1.29,3.68])opening(south,0,y,1.76,1.14,3)
  outbuilding(-10635.1,5126.4,-10635.5,5133,3.93,3.08)
  outbuilding(-10630.3,5128.4,-10630.8,5132.9,3.26,2.37)
  path([[-10645,5062],[-10629,5064],[-10626,5070],[-10631,5076]],4.2)
  parcel([[-10638,5069],[-10629,5057],[-10623,5057],[-10620,5079],[-10631,5077]],gravel)
  parcel([[-10653,5127],[-10657,5148],[-10699,5147],[-10693,5135]],lawn)
  boundary([[-10657,5145],[-10651,5147],[-10644,5147]],.83)
  for(const p of [[-10603,5078,11],[-10615,5055,9],[-10625,5048,12],[-10666,5131,8],
    [-10675,5136,10],[-10654,5144,7],[-10620,5128,11],[-10613,5134,7]])tree(s,...p)
}

function cornMill(s){
  const f=run(-10807,4644,-10792,4638)
  masonry(f,0,-1.47,-5.05,f.w,2.85,10.08,stone)
  const rear=shell(f,10.1,8.31,3.8,buff,slate)
  for(const face of [f,rear])for(const x of [-6,-3,0,3,6]){
    for(const y of [1.47,4.21,6.96]){
      if(x!==0)opening(face,x,y,1.06,1.42,3)
      else face.box(x,y-.09,.08,1.54,2.03,.12,'#554331')
    }
  }
  f.box(0,8.04,1.21,2.34,2.27,2.6,'#746149')
  f.box(0,9.29,1.21,2.61,.24,2.95,slate)
  for(const k of sides)f.beam(k*.91,5.33,.14,k*.91,7.06,2.16,.2,'#453726')
  f.cyl(-8.9,1.51,-4.83,2.42,2.42,1.74,'#423628',20,pi/2)
  for(let i=0;i<20;i++){
    const t=2*pi*i/20
    f.box(-8.9,1.51+2.35*Math.sin(t),-4.83+2.35*Math.cos(t),1.94,.13,.52,'#79573c',0,0,-t)
  }
  house(-10791,4642,-10776,4646,6.14,5.27,2.58,stone,2)
  outbuilding(-10775,4658,-10765,4656,8.1,4.4)
  outbuilding(-10811,4624,-10816,4602,3.62,3.12)
  belt(s,[[-10824,4579],[-10803,4552],[-10779,4498]],10,18)
  belt(s,[[-10789,4698],[-10794,4665]],8,12)
}

export function newbridge(s){
  for(const q of bridges)bridge(q,q===bridges[0])
  inns(s)
  cornMill(s)
  house(-10876,5284,-10891,5284,8.07,5.18,2.87,stone)
  outbuilding(-10910,5285,-10897,5285,5.82)
  outbuilding(-10888,5302,-10874,5303,9.19,4.78)
  outbuilding(-10874,5268,-10897,5268,7.19,4.6)
  belt(s,[[-10929,5274],[-10928,5313],[-10896,5328]],10,12)
}
