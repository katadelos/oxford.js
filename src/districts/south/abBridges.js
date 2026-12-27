import {spans,level,inn,tow} from './abBridgeLevels.js'
import * as T from 'three'
import {site} from '../../core/site.js'
import {wharf} from '../../survey/abHelen.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {willow,broadleaf,standard} from '../../landscape/trees.js'
import {run,shell,sash,door,stack,opening,sides,iron,slate,trim} from '../../architecture/range.js'

const limestone='#b6a68b',dress='#d8c7a8',grit='#b7a489'
function span(p){
  const {d,width,bays}=p,w=width/2
  const f=site(0,0,p.a,p.b,Math.atan2(p.s,p.c))
  const y=x=>level(p,x)-f.height
  const mid=y(d/2),slope=Math.atan2(y(d)-y(0),d),l=d/Math.cos(slope)
  f.box(d/2,mid-.252,0,l+.18,.5,width,grit,0,slope)
  const masonry=p.red?'#955945':limestone
  const open=p.a===inn[0]||p.a===tow[0]
  if(!bays.length)f.box(d/2,mid-2.53,0,l,4.56,width-.21,masonry,0,slope)
  if(!open)for(const k of sides){
    const z=k*(w-.23)
    f.box(d/2,mid+.28,z,l+.12,1.37,.46,masonry,0,slope)
    f.box(d/2,mid+1.03,z,l+.15,.162,.59,dress,0,slope)
    f.obstacle(d/2,z,d,.45)
    if(width>8.5)f.box(d/2,mid+.029,z-k*.78,l+.03,.075,1.07,'#c0b093',0,slope)
  }
  if(!bays.length)return
  const unit=d/bays.reduce((sum,n)=>sum+n,0)
  let x=0
  for(const bay of bays){
    const length=bay*unit,x0=x+length/2
    const r=length*.406,pointed=bay<14&&!p.red,rise=Math.min(3.38,r*.69)
    const top=y(x0)-.85
    const profile=new T.Shape()
    profile.moveTo(x,y(x)-.29)
    profile.lineTo(x,top-6)
    profile.lineTo(x0-r,top-6)
    let last
    for(let i=0;i<=20;i++){
      const t=-1+i/10,u=x0+r*t
      const v=top-rise*(1-Math.sqrt(1-t*t)*(pointed?1-.34*Math.abs(t):1))
      profile.lineTo(u,v)
      if(last)for(const k of sides)
        f.beam(last[0],last[1]+.11,w*k,u,v+.11,w*k,.267,dress)
      last=[u,v]
    }
    profile.lineTo(x0+r,top-6)
    profile.lineTo(x+length,top-6)
    profile.lineTo(x+length,y(x+length)-.29)
    profile.closePath()
    const vault=new T.Mesh(new T.ExtrudeGeometry(profile,{depth:width,bevelEnabled:false}),
      new T.MeshLambertMaterial({color:masonry}))
    vault.position.z=-w
    vault.receiveShadow=vault.castShadow=true
    f.add(vault)
    for(const k of sides){
      f.box(x0,top+.27,w*k,.52,.57,.32,dress)
      if(!x)continue
      f.box(x,top-3.48,w*k,1.33,3.71,1.32,masonry,Math.PI/4)
      f.box(x,top-1.64,w*k,1.49,.18,1.48,dress,Math.PI/4)
    }
    x+=length
  }
}
// The island houses flank the toll-free road between the parapets.
// Gable lettering on the inn is unclear. Retain its blank painted panel.
function island(){
  const pub=run(-1071,9603,-1061.3,9614.8)
  shell(pub,8.62,5.77,3.43,'#e2d0b0','#8b5740')
  door(pub,1.64,1.14,2.38,'#465348')
  for(const x of [-3.38,-.8,3.51])sash(pub,x,1.61,1.33,1.52)
  for(const x of [-3.38,-.8,1.64,3.51])sash(pub,x,4.44,1.22,1.47)
  stack(pub,-4.19,9.1,-4.23,3)
  pub.box(pub.w/2+.025,5.84,-4.33,.083,1.12,5.83,'#e8d9bf')
  const terrace=run(-1018,9655,-1002,9671)
  const rear=shell(terrace,8.54,5.27,3.19,'#b89e7e','#945a41')
  for(let i=0;i<4;i++){
    const x=5.55*(i-1.5)
    door(terrace,x-1.3,1.06,2.28,i%2?'#394946':'#674535')
    sash(terrace,x+1,1.52,1.3,1.56)
    sash(rear,-x,4.03,1.05,1.2)
    opening(rear,-x,1.42,1.26,1.41)
    sash(terrace,x+.56,4.04,1.15,1.3)
    if(i%2===0)stack(terrace,x+2.67,8.1,-4.17,4)
  }
  const boat=run(-1038,9599,-1018,9583)
  shell(boat,4.51,2.43,1.32,'#795b43',slate)
  for(let i=-2;i<=2;i++)opening(boat,i*5,1.49,2.9,.8,4,0,trim)
}
function lock(){
  // Chamber and timber gate ends on OS parcel 75, above the towpath.
  const f=run(-378,9391,-330,9378)
  const y=-13.29-f.height
  for(const k of sides){
    f.box(0,y-1.84,k*4.22,f.w,3.64,1.38,'#905340')
    f.box(0,y,k*4.22,f.w,.22,1.62,trim)
    for(let i=-2;i<=2;i++)f.cyl(i*9,y+.23,k*4.33,.154,.136,.24,iron,10)
    for(const x of [-22,22]){
      f.box(x,y-1.54,k*1.82, .35,3.66,3.86,'#69503b',-.32*k)
      f.box(x-.41,y+.55,k*3.74,.28,.29,7.51,'#453529',-.32*k)
    }
  }
  const hut=run(-398,9376,-390,9374)
  shell(hut,5.23,4.67,2.01,'#b27154',slate)
  door(hut,0)
  for(const k of sides)for(const h of [1.35,3.68])opening(hut,k*2.43,h,1.11,1.21,2)
  const weir=run(-441,9325,-401,9349)
  const z=-13.93-weir.height
  weir.box(0,z,0,weir.w,.23,1.7,'#75614c')
  for(let i=-21;i<=21;i+=3){
    weir.box(i,z-1.68,0,.22,5.94,.26,iron)
    weir.box(i,z-1.4,0,2.84,2.16,.24,'#574337')
  }
  weir.box(0,z+1.15,0,weir.w,.12,.11,iron)
}
export function abBridges(g){
  landing()
  for(const p of spans)span(p)
  island()
  lock()
  for(const [a,b,h] of [[-1037,9586,12],[-1025,9604,10],[-1175,9670,11],
    [-1243,9689,13],[-1124,9643,9],[-1168,9742,13],[-1001,9541,11],
    [-811,9455,14],[-686,9443,12],[-670,9420,9],[-629,9409,15],[-567,9370,10],
    [-486,9340,9],[-385,9354,10],[-1404,9864,11]])willow(g,a,b,h)
  // Davis views cited in abBridgeLevels. Take the tall tree behind
  // the inn for the poplar, with an inferred upright habit.
  standard(g,-1045,9603,21,'poplar')
  for(const [a,b,h] of [[-1044,9610,15],[-1031,9625,13],
    [-1094,9644,11],[-1189,9744,12],[-1161,9753,11],[-1167,9760,10],
    [-1142,9758,14],[-1139,9746,10],[-1129,9745,11],[-1114,9732,12],
    [-1125,9727,7],[-1131,9730,16],[-1142,9735,13],[-1155,9732,15]])broadleaf(g,a,b,h)
}

// OS quay edge and Edwardian Abingdon, St Helen's Wharf, 2 Nov 1907.
// The 4 m raster misses the vertical retaining wall. Hold the cobbles
// and inn thresholds at 51 m, then let the street climb to the church.
function wharfLevel(b){
  return -13.09+.55*Math.max(0,Math.min(1,(9808-b)/64))
}
export function gradeAbingdonQuay(){
  gradeTerrain(-1380,9730,-1270,9851,(x,z,h)=>{
    const [a,b]=grid(x,z)
    let d=20
    for(let i=1;i<wharf.length;i++){
      const [u,v]=wharf[i-1],[U,V]=wharf[i],dx=U-u,dz=V-v
      const t=Math.max(0,Math.min(1,((a-u)*dx+(b-v)*dz)/(dx*dx+dz*dz)))
      d=Math.min(d,Math.hypot(a-u-t*dx,b-v-t*dz))
    }
    return h+(wharfLevel(b)-h)*Math.max(0,Math.min(1,(9-d)/4))
  })
  // Narrow island by the bridge inn. Preserve the old street datum
  // across the terrace rather than the modern sloping verge.
  gradeTerrain(-1083,9584,-1048,9621,(x,z,h)=>{
    const [a,b]=grid(x,z),u=a+1066,v=b-9609
    const l=.635*u+.773*v,d=.773*u-.635*v
    const weight=Math.max(0,Math.min(1,(12-Math.abs(l))/5,(d+3)/3,(14-d)/6))
    return h+(-10.72-h)*weight
  })
}
function landing(){
  for(let i=1;i<wharf.length;i++){
    const [a,b]=wharf[i-1],[u,v]=wharf[i]
    const f=run(a,b,u,v),y=wharfLevel((b+v)/2)-f.height
    const slope=Math.atan2(wharfLevel(v)-wharfLevel(b),f.w)
    f.box(0,y-1.88,-4.56,f.w+1.15,3.76,2.53,'#857867',0,slope)
    f.box(0,y+.01,-5.54,f.w+1.16,.23,.91,limestone,0,slope)
    for(let j=0;j<f.w-1;j+=3.12){
      f.box(j-f.w/2,y+.03,-5.56,.035,.232,.92,'#70624d',0,slope)
    }
    f.cyl(0,y+.33,-5.09,.153,.182,.62,iron,9)
    f.cyl(0,y+.66,-5.09,.212,.207,.105,iron,9)
  }
  const f=site(0,0,-1354,9833,.73)
  f.box(0,2.93,0,.33,6.28,.34,'#493721')
  f.beam(0,5.81,0,3.92,6.98,0,.28,'#54412b')
  f.beam(0,.46,0,3.92,6.98,0,.23,'#493721')
  f.cyl(3.8,6.98,0,.3,.3,.26,iron,12,0,Math.PI/2)
  f.cyl(3.98,5.44,0,.037,.037,3.12,iron,6)
  f.ball(3.98,3.83,0,.135,.17,.126,iron)
  f.obstacle(0,0,.43,.43)
}
