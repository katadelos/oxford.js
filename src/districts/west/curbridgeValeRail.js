import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {parcel,gravel,path} from '../../landscape/cover.js'
import {grid} from '../../survey/southRoads.js'
import {material} from '../../architecture/materials.js'
import {track,ballast} from './valeTrack.js'
import {railHead} from '../../rail/line.js'
import {iron,oak,sides} from '../../architecture/range.js'
import {angle,base,station,local,formation,bridges,crown,crossings} from '../../survey/curbridgeValeRail.js'
import {stationYard} from './curbridgeValeRailYard.js'

const faceStone=material('rubble','#ac9c81'),cap=material('ashlar','#ccbea5')
const beam='#3e4141'

// EA SP3006, SP3106 and SP3207. The discarded track bottom has been
// filled at both roads. Restore one level yard, feathering the cutting
// out to each original field. Keep the double-sided ditch at the culvert.
export function gradeRail(){
  for(let i=1;i<formation.length;i++){
    const [a,b,y]=formation[i-1],[A,B,Y]=formation[i]
    const dx=A-a,dz=B-b,d=Math.hypot(dx,dz),pad=i===6?38:16
    gradeTerrain(a-pad,B-pad,A+pad,b+pad,(X,Z,h)=>{
      const [u,v]=grid(X,Z)
      const t=Math.min(1,Math.max(0,((u-a)*dx+(v-b)*dz)/(d*d)))
      let edge=Math.hypot(u-a-dx*t,v-b-dz*t)-5.2
      if(i===6){
        const [x,z]=local(u,v)
        // Yard access loses height from the south end of the bridge.
        const west=Math.max(0,-x-315),east=Math.max(0,x+78)
        const yard=Math.max(west,east,z-25,-z-10)
        edge=Math.min(edge,yard)
      }
      if(edge>=10)return h
      return h+(y+(Y-y)*t-h)*Math.min(1,1-edge/10)
    })
  }
  gradeTerrain(-20475,476,-20370,525,(X,Z,h)=>{
    const [a,b]=grid(X,Z),[x,z]=local(a,b)
    const t=(x+81)/69.46
    if(t<0||t>1)return h
    const r=Math.abs(z-17-31.16*t)
    return h+(base+(12.3-base)*t-h)*Math.max(0,Math.min(1,(16-r)/9))
  })
  for(const p of bridges){
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    gradeTerrain(p.a-32,p.b-66,p.a+32,p.b+84,(X,Z,h)=>{
      const [a,b]=grid(X,Z),u=a-p.a,v=b-p.b,x=u*c+v*s,z=v*c-u*s
      // Carry the fill beyond the last deck board so the 4 m ground
      // samples on both sides of the joint follow the same gradient.
      const runout=Math.min(x+p.north,p.south-x)
      const weight=Math.min(1,(Math.abs(x)-8)/9,(12-Math.abs(z))/7,1+runout/8)
      if(weight<=0)return h
      const depth=.09*Math.max(0,Math.min(1,runout/6))
      return h+weight*(crown(p,x)-depth-h)
    })
  }
}

// SP3207, BM 291.8 and SP3006, plot 302. Both EGR road bridges have
// high narrow approaches. An iron deck on stone seats is inferred from
// the branch description (Witney & East Gloucestershire Railway, Route).
function overbridge(p){
  const f=site(0,0,p.a,p.b,p.yaw),h=p.top-f.height,w=p.width
  const slices=[-p.north,-22,-8,8,22,p.south]
  for(let i=1;i<slices.length;i++){
    const a=slices[i-1],b=slices[i],x=(a+b)/2,y=crown(p,x)-f.height
    const slope=Math.atan2(crown(p,b)-crown(p,a),b-a),span=(b-a)/Math.cos(slope)
    f.box(x,y-.13,0,span+.035,.26,w,'#ae9d80',0,slope)
    for(const k of sides){
      const z=k*(w/2-.12)
      if(Math.abs(x)<23){
        f.obstacle(x,z,b-a,.23)
        f.box(x,y+.49,z,span+.03,1.08,.22,Math.abs(x)<8?beam:faceStone,0,slope)
        f.box(x,y+1.06,z,span+.04,.09,.31,Math.abs(x)<8?iron:cap,0,slope)
      }else{
        const count=Math.ceil((b-a)/3)
        for(let j=0;j<=count;j++){
          const u=a+(b-a)*j/count
          f.box(u,crown(p,u)-f.height+.23,z,.14,1.79,.15,oak)
        }
        for(const rise of [.52,.93])f.box(x,y+rise,z,span,.1,.079,oak,0,slope)
      }
    }
  }
  for(const k of sides){
    for(let i=0;i<3;i++){
      const width=w+1.8-i*.44
      f.box(k*(6.61-i*.08),h-4.84+i*1.81,0,3.45-i*.27,1.83,width,faceStone)
    }
    f.box(k*6.5,h-.89,0,3.32,.26,w+1.32,cap)
    f.box(0,h-.47,k*(w/2-.12),16.07,.68,.28,beam)
    for(let j=-7;j<=7;j++)f.box(j,h+.132,k*(w/2+.038),.092,1.79,.113,beam)
  }
  for(let j=-5;j<=5;j++)f.box(j*1.14,h-.449,0,.21,.42,w-.2,beam)
}

function culvert(){
  const f=site(0,0,-19126,-343,Math.atan2(9,24)),h=12.8-f.height
  for(const k of sides){
    const x=k*5.87
    f.box(x,h+.66,0,.46,1.8,3.65,faceStone)
    f.box(x+.24*k,h+.45,0,.1,1.18,1.56,iron)
    f.box(x,h+1.62,0,.57,.15,3.84,cap)
    for(const j of sides)f.box(x+.46*k,h+.51,j*1.56,1.17,1.42,.47,faceStone,-k*j*.29)
  }
}

export function build(){
  // The loop begins west of the cattle dock. The goods road actually
  // passes through the little shed and returns to the south platform road.
  const yard=points=>points.map(([x,z])=>[...station(x,z),base])
  track([...formation.slice(0,6),...yard([[-292,1.04],[-270,1.46],[-222,1.46],
    [-161,1.46],[-53,1.46],[-34,1.08],[-18,0]]),...formation.slice(6)])
  track(yard([[-315,0],[-286,-1.85],[-262,-2.41],[-52,-2.41],[-38,-1.75],[-18,0]]))
  track(yard([[-292,1.04],[-274,4.68],[-266,5.7],[-187,5.7],[-176,4.73],[-161,1.46]]))
  for(const p of bridges)overbridge(p)
  for(const [a,b,y] of crossings){
    const f=site(0,0,a,b,angle)
    for(const z of [-1.14,0,1.14])f.box(0,y+railHead-.069-f.height,z,7.2,.138,z?.6:1.28,oak)
    for(const k of sides)f.box(0,y+railHead/2-.06-f.height,k*2.32,7.2,.12,1.84,oak,0,0,k*Math.atan(railHead/1.84))
  }
  culvert()
  const root=site(0,0,...station(0,0),angle),f=placed(root,0,0,0,base-root.height)
  parcel([[-315,-4],[-280,-9],[-48,-10],[-14,-5],[-16,7],[-94,13],
    [-95,25],[-277,24],[-315,8]].map(p=>station(...p)),{...gravel,colour:'#a9997a'})
  path(formation.map(([a,b])=>[a,b]),4.2,{...gravel,colour:ballast},'track')
  stationYard(f)
}
