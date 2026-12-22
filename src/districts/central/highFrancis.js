// Francis, 1866–68. Oxford History 120–122, NHLE 1047258.
// Street View 2026-07 at (462,290), (472,287) and (483,284). The bank
// has a projecting entrance, narrow stair light, two pairs and an
// octagonal angle turret. Only Russell's carries three equal gables.
// Sill heights, the upper Alfred Street return and the bank sign inferred.
import {Color} from 'three'
import {registerWindow} from '../../architecture/windows/registers.js'
import {mouldings} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {portals} from '../../architecture/portal.js'
import {rosette} from '../../architecture/ornament/relief.js'
import {face,pi,sides} from '../../architecture/range.js'
import {ledge} from './highDressings.js'

const dress='#cbb38e',stone='#baa17c',slate='#575358'
const portal=portals({stone,trim:dress})
const colour=new Color(stone)
function hood(f,x,y,r,rise,z=.09){
  const draw=mouldings(f)
  section(archPath(x,y,r,rise,true,7),[[0,z-.02],[0,z+.045],[.052,z+.098],[.09,z+.098],[.13,z+.045],[.13,z-.05]],
    (...p)=>draw(colour,...p))
}
function lights(f,id,x,base,head,width,n=2,upper=false){
  const rise=n===1?.5:.41
  registerWindow(f,{id,x,width,base,groups:[n],bar:.105,
    rows:[{head,rise,pointed:true,grid:{columns:[],rows:[.47],gauge:.036}}],
    glass:'#849091',colours:{pale:dress,bed:stone},range:185,
    profiles:{surround:[[-.13,-.08],[-.13,.045],[-.098,.045],[-.07,.007],[-.03,.007],[-.03,0]],
      rebate:[[.021,.052,'bed'],[.044,.052,'pale'],[.068,-.019,'bed']]}})
  if(!upper){
    hood(f,x,head-.487,width/2+.039,.618)
    for(const k of sides)f.box(x+k*(width/2+.086),head-.52,.145,.173,.133,.191,stone)
  }
}

function gable(b,f,id,x,h,w,r,wall,stepped){
  // A cross roof dies into the main pitch. The attic sits in a full
  // depth cheek, behind the coping and clear of the slopes.
  const d=4.52
  f.gable(x,h,-d/2+.016,d,r,w,wall,pi/2)
  for(const k of sides){
    f.box(x+k*w/4,h+r/2,-d/2-.066,Math.hypot(r,w/2),.115,d,slate,0,-k*Math.atan2(r,w/2))
    if(!stepped)f.beam(x+k*w/2,h,.095,x,h+r,.095,.162,dress)
  }
  if(stepped){
    const step=w/11
    for(let j=-5;j<=5;j++){
      const y=h+r*(1-Math.abs(j)/5.5)
      f.box(x+j*step,(h+y)/2,.072,step,y-h,.262,wall)
      f.box(x+j*step,y,.075,step+.039,.105,.336,dress)
    }
  }
  const width=Math.min(1.42,w*.535),top=h+r*.599
  const g=face(f,x,stepped?.392:.212)
  g.box(0,(h+top)/2,-.248,width+.29,top-h+.156,.176,wall)
  const attic=b.elevation(id,g,{base:h-.079,top:top+.078,width:width+.29,skin:true})
  lights(attic,'attic',0,h+.043,top,width,2)
}

function turret(f,x){
  const z=-.197
  for(const [y,h,r] of [[1.47,4.2,.64],[6.88,6.93,.829],[11.08,1.66,.748]])
    f.cyl(x,y,z,r,r,h,dress,8,0,0,pi/8)
  for(const [y,r] of [[3.26,.747],[3.42,.82],[3.59,.907],[3.79,.954],[6.94,.91],[10.19,.94],[11.92,.84]])
    f.cyl(x,y,z,r,r-.057,.148,stone,8,0,0,pi/8)
  for(const a of [0,pi/4,pi/2]){
    const g=face(f,x,z,a)
    for(const [y,h] of [[5.39,2.34],[8.54,2.14],[11.05,1.12]]){
      const z=y>10?.696:.772
      g.box(0,y,z,.295,h,.034,'#746e61')
      g.box(0,y,z+.024,.182,h-.151,.021,'#9a9c92')
      for(const k of sides)g.beam(k*.157,y+h/2-.19,z+.033,0,y+h/2+.027,z+.033,.056,dress)
    }
  }
  f.cyl(x,13.23,z,.023,.894,2.66,slate,8,0,0,pi/8)
  for(let i=0;i<4;i++){
    const r=.907-i*.213
    f.cyl(x,11.96+i*.646,z,r-.061,r,.136,'#85796a',8,0,0,pi/8)
  }
  f.cyl(x,14.64,z,.027,.055,.515,'#534b43',8)
}

function porch(f,x,wall){
  // Keep the shaft bases behind the walking line on the south flags.
  const g=face(f,x,.31)
  const oriel=f.elevation('porch',g,{width:3.314,base:-.7,top:10.276,wall,skin:true})
  g.box(0,4.788,-.314,3.314,10.976,.307,wall)
  g.obstacle(0,.064,3.314,.403)
  portal(oriel,{id:'bank',width:2.194,height:3.492,spring:2.126})
  hood(g,0,2.126,1.431,1.645,.067)
  for(const k of sides){
    const u=k*1.306
    g.cyl(u,1.073,.241,.116,.13,2.138,stone,10)
    g.cyl(u,2.094,.241,.205,.124,.257,dress,10)
    rosette(g,{x:k*1.173,y:3.319,z:.034,size:.396,petals:6,range:85})
  }
  ledge(g,0,3.772,3.562,stone)
  for(let j=-5;j<=5;j++){
    const u=j*.286
    g.box(u,4.142,.038,.235,.394,.081,'#88765a')
    g.box(u-.132,4.127,.102,.054,.443,.162,dress)
    for(const k of sides)g.beam(u+k*.127,4.247,.145,u,4.392,.145,.046,dress)
  }
  ledge(g,0,4.382,3.532,dress)
  lights(oriel,'first',0,4.655,6.594,2.466,3)
  ledge(g,0,6.917,3.593,stone)
  lights(oriel,'second',0,7.378,9.516,2.456,3,true)
  ledge(g,0,9.911,3.614,dress,true)
}

export function francis(b,f,plot,shopFront){
  const {eaves:h,wall,shop,depth}=plot,w=f.w,bank=shop.trade==='bank'
  for(const y of [3.831,6.925,9.931])ledge(f,0,y,w,stone,y>9)
  if(!bank){
    for(let i=0;i<3;i++){
      const x=w*(i-1)/3
      lights(f,'bay-'+(i+1)+'-0',x,4.285,6.509,1.716)
      lights(f,'bay-'+(i+1)+'-1',x,7.398,9.502,1.716,2,true)
      gable(b,f,'attic-'+(i+1),x,h,w/3,2.397,wall,false)
    }
    return shopFront.shop(shop)
  }
  porch(f,-w/2+1.882,wall)
  const centre=w/2-3.111
  for(const [j,y] of [4.386,7.375].entries()){
    lights(f,'stair-'+j,-1.213,y,y+2.092,.838,1)
    for(const k of sides)lights(f,'pair-'+j+'-'+k,centre+k*.988,y,y+2.092,1.648,2,j===1)
  }
  lights(shopFront,'stair',-1.213,.794,3.357,.852,1,true)
  lights(shopFront,'hall',centre,.735,3.371,3.577,4,true)
  f.sign('LONDON & COUNTY BANK',centre,4.105,.051,3.738,.304,'#413d34','#e2c68b')
  rosette(f,{x:centre,y:6.698,z:.065,size:.344,petals:6,range:110})
  gable(b,f,'attic-2',centre,h,4.996,2.967,wall,true)
  // Retain the pierced parapet together with its coping on compact tiles.
  const draw=mouldings(f,640)
  for(let i=0;i<11;i++){
    const u=-w/2+.237+i*.44
    section([[u-.219,h],[u,h+.365],[u+.219,h]],
      [[0,-.069],[0,.111],[.079,.111],[.079,-.069],[0,-.069]],(...p)=>draw(colour,...p))
  }
  f.box(-w/2+2.436,h+.476,.021,4.881,.144,.245,stone)
  turret(f,w/2-.39)
  const side=b.elevation('return',face(f,w/2,-depth/2,pi/2),{width:depth,skin:true})
  for(const y of [3.831,6.925,9.931])ledge(side,0,y,depth,stone,y>9)
  for(let i=0;i<5;i++){
    const x=(i-2)*2.603+.173
    for(const [j,y] of [.783,4.391,7.373].entries())
      lights(side,'floor-'+(j+1)+'-'+(i+1),x,y,y+(j?2.084:2.51),1.52,2,j!==1)
  }
}
