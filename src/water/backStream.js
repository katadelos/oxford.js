import {material} from '../architecture/materials.js'
import {placed,retain} from '../core/placement.js'
import {backStream,streamLevel,bridgePoint} from '../survey/backStream.js'

const rubble=material('rubble','#8e816c'),red=material('brick','#894e3a')
const iron=material('iron','#363938'),oak=material('wood','#705642')
const ashlar=['#ac997a','#b7a687','#ae9e82','#bcac8f'].map(c=>material('weatheredAshlar',c))
const sides=[-1,1]

// Projection used by the river ribbon. Take both edges of each bend
// from its mitre so the inner coping never steps out over the water.
const normals=backStream.slice(1).map(([a,b],i)=>{
  const [x,z]=backStream[i],d=Math.hypot(a-x,b-z)
  return [(b-z)/d,(x-a)/d]
})
const edges=backStream.map(([x,z,w,y],i)=>{
  const [c,t]=normals[Math.max(i-1,0)],[u,v]=normals[Math.min(i,normals.length-1)]
  const m=w*.5/(1+c*u+t*v)
  return sides.map(k=>[x+k*m*(c+u),y,z+k*m*(t+v)])
})

// Inferred soffit and riveted fascias behind the brick parapets.
// Keep the water ribbon continuous under the street formation.
function portal(f,x,z,yaw,w,level){
  const p=retain(placed(f,x,z,yaw,level),'back-stream-portal')
  p.box(0,-.076,0,w+.693,.197,.359,iron)
  for(const h of [-.161,-.007])p.box(0,h,.018,w+.723,.031,.432,iron)
  for(const k of sides){
    p.box(k*(w/2-.106),-.535,.008,.371,1.095,.61,rubble)
    p.box(k*(w/2-.135),-.241,.027,.471,.116,.633,ashlar[1])
    for(const h of [-.122,-.045])for(let j=0;j<15;j++)
      p.cyl(k*(j+.5)*w/30,h,.187,.013,.014,.023,'#574c3e',8,0,Math.PI/2)
  }
}

export function raceWalls(s,first,end=backStream.length-1){
  const base=s.level(...backStream[first].slice(0,2)),f=placed(base,0,0,0,-base.height)
  for(let i=first;i<end;i++){
    const [x,z,w,y]=backStream[i],[u,v,W,Y]=backStream[i+1]
    const yaw=Math.atan2(z-v,u-x),len=Math.hypot(v-z,u-x)
    const [a,b]=edges[i],[c,d]=edges[i+1]
    const plan=([x,,z])=>[x,z]
    if(i===10||i===16||i===26){
      portal(f,x,z,yaw-Math.PI/2,w,y)
      portal(f,u,v,yaw+Math.PI/2,W,Y)
      continue
    }
    f.footprintPolygon([a,b,d,c].map(plan))
    if(i===30)continue
    f.obstacle((x+u)/2,(z+v)/2,len+.014,(w+W)/2,yaw)
    for(const [k,[X,h,Z],[U,H,V]] of [[1,a,c],[-1,b,d]]){
      const length=Math.hypot(U-X,V-Z),slope=Math.atan2(H-h,length)
      const p=placed(f,X,Z,Math.atan2(Z-V,U-X),h)
      const n=Math.ceil(length/1.04),step=length/n
      const base=streamLevel((Z+V)*.5)-.73
      const masonry=i>=17&&i<30&&k===1||i===11?red:rubble
      // Project the cap over a rough face, with a set-back bed in
      // the 7 mm joint. The dark tide mark remains level on a ramp.
      p.box(length/2,(H-h)/2-.761,.224*k,length+.225,1.326,.489,masonry,0,slope)
      p.box(length/2,(H-h)/2-.092,.224*k,length+.019,.148,.468,'#736453',0,slope)
      p.box(length/2,base-h+.619,.187*k,length+.037,.394,.441,'#564e40')
      for(let j=0;j<n;j++){
        const u=(j+.5)*step
        p.box(u,(H-h)*u/length-.067,k*.218,step/Math.cos(slope)-.007,.134,.568,ashlar[(i+j)%4],0,slope)
      }
      if((i===6||i===8||i===13||i===21||i===24||i===32)&&k===1){
        p.beam(.12,-.389,-.088,length-.12,H-h-.389,-.088,.143,oak)
        for(let j=0;j<n;j+=2){
          const u=(j+.5)*step
          p.box(u,(H-h)*u/length-.51,-.174,.171,.94,.157,oak)
          p.cyl(u,(H-h)*u/length-.389,-.267,.034,.036,.032,iron,8,0,Math.PI/2)
        }
      }
    }
  }
}

// St Thomas's Street and the marked F.B. below the mill. Timber
// decking, rolled girders and the treatment of the ends are inferred.
export function breweryBridge(s){
  const b=s.level(-141,357)
  const f=placed(b,-140.94,357.08,.301,-6.33-b.height)
  for(const k of sides){
    const p=placed(f,0,k*4.067,0,0)
    const top=k>0?2.607:1.06
    p.box(0,top/2-.426,0,7.968,top+.758,.392,k>0?red:rubble)
    p.obstacle(0,0,7.968,.392)
    for(let i=-4;i<=4;i++)p.box(i*.889,top-.005,0,.882,.121,.49,ashlar[(i+4)%4])
    for(const t of sides)p.box(t*3.92,top/2-.346,0,.483,top+.832,.517,k>0?red:rubble)
  }
  const [a,z]=bridgePoint(0,0),p=retain(placed(b,a,z,Math.atan2(1.13,4.34),-6.413-b.height),'swan-footbridge')
  for(const k of sides){
    for(const q of [.53,1.68]){
      p.box(0,-.216,q*k,9.988,.288,.041,iron)
      for(const h of [-.353,-.083])p.box(0,h,q*k,9.988,.023,.167,iron)
    }
    p.box(k*4.096,-.69,0,2.918,.878,4.033,rubble)
    p.box(k*3.69,-.17,0,1.797,.345,4.12,ashlar[2])
    const rail=placed(p,0,1.903*k,0,0)
    rail.obstacle(0,0,10.72,.133)
    for(const h of [.49,1.055])rail.box(0,h,0,10.72,.043,.047,iron)
    for(let j=-4;j<=4;j++){
      const x=1.34*j
      rail.box(x,.449,0,.064,1.297,.065,iron)
      rail.ball(x,1.127,0,.059,.059,.059,iron)
      rail.box(x,.008,0,.155,.069,.159,iron)
      for(const h of [.49,1.055])rail.cyl(x,h,.047*k,.017,.017,.042,'#735d40',8,0,Math.PI/2)
    }
  }
  for(let i=-23;i<=23;i++){
    const x=i*.23
    p.box(x,-.041,0,.225,.082,3.846,oak)
    for(const k of sides)for(const t of sides)p.cyl(x+.059*t,.001,1.68*k,.011,.011,.004,iron,8)
  }
}
