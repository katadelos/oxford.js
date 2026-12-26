import {farm,innSheds} from './newbridgeFarm.js'
import {banks,landingDeck} from './newbridgeBanks.js'
import {newbridgeFields} from './newbridgeFields.js'
import {bridgeDeck,crossings} from './newbridgeBridge.js'
import {cornMill,millFloor} from './newbridgeMill.js'
import * as T from 'three'
import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {trim,sides} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {stone,buff} from '../east/oldHeadingtonFabric.js'
import {inns,innFloor} from './newbridgeInns.js'

// Existing Hardwick crossing belongs to the Vale assembly. Keep its
// surveyed axis, deck and approach recipe independent of the Thames.
const bridges=[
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
  if(b>4400){
    if(a>=-10823&&a<=-10790&&b>=4620&&b<=4647)return millFloor(a,b)
    return bridgeDeck(a,b)??innFloor(a,b)??landingDeck(a,b)
  }
  if(a< -11695||a> -11660||b<1038||b>1049)return null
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

function bridge(q){
  const {a,b,angle,r,width,y,apron,n}=q
  const f=site(0,0,a,b,angle),h=y-f.height,base=q.bed-f.height-.76,w=width+.76
  const span=2*r/n,pier=.98,top=h+.81
  f.box(0,h-.11,0,2*r,.22,w,'#b9a683')
  for(let i=0;i<=n;i++){
    const x=i*span-r
    masonry(f,x,(base+h)/2,0,pier,h-base,w,stone)
    if(i<n)vault(f,x+span/2,h,(span-pier)/2,1.33,w)
  }
  for(const k of sides){
    const z=k*(width/2+.19)
    for(let i=0;i<n;i++){
      const x=(i+.5)*span-r,d=span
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

export function newbridge(s){
  bridge(bridges[0])
  newbridgeFields(s)
  banks(s)
  crossings('newbridge/')
  inns(s)
  cornMill(s)
  innSheds(s)
  farm(s)
}
