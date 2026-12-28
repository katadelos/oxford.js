import {bearing} from './geometry/bearings.js'
import {reliefColour} from './materials.js'
import {mouldings} from './nearby.js'

// Sweep square sections between the sill and handrail. Keep both
// bearings buried in their courses, so no end faces are needed.
function baluster(quad,paint,x,y,z){
  let last
  for(const [h,r] of [[.246,.107],[.325,.107],[.415,.078],[.692,.047],[.83,.084],[.887,.106],[.95,.106]]){
    const next=[[x-r,y+h,z+r],[x+r,y+h,z+r],[x+r,y+h,z-r],[x-r,y+h,z-r]]
    if(last)for(let j=0;j<4;j++){
      const k=(j+1)%4
      quad(paint,last[j],last[k],next[k],next[j])
    }
    last=next
  }
}

// A stone balustrade along local x. Stations are pier centres.
// bed(x) gives local pavement height, including any bridge camber.
// Report the outer plan of each projecting cap and intervening sill
// when the caller is registering a paved walk against the balustrade.
export function stoneBalustrade(f,{stations,z,bed,stone,cap,spacing=.29,pierWidth,pierFitting,endFitting,edge,collision=true}){
  const quad=mouldings(f),paint=reliefColour(stone,'ashlar')
  const radius=i=>pierWidth?pierWidth/2:i===0||i===stations.length-1?.36:.255
  const sill=.50
  let start,end
  for(const [i,x] of stations.entries()){
    const y=bed(x),w=2*radius(i),h=w>.6?1.22:1.06
    f.box(x,y+h/2-.08,z,w,h+.16,w,stone)
    f.box(x,y+.096,z,w+.085,.274,w+.084,cap)
    f.box(x,y+h-.035,z,w+.08,.09,w+.08,cap)
    const capWidth=w+.17
    f.box(x,y+h+.062,z,capWidth,.11,capWidth,cap)
    f.box(x,y+h+.14,z,w+.075,.052,w+.075,stone)
    pierFitting?.(f,bearing({id:'pier-'+i,x,y:y+h+.166,z,width:w+.075,depth:w+.075}),i)
    if(i===0||i===stations.length-1)endFitting?.(f,x,z,y+h+.166)
    if(collision)f.obstacle(x,z,w,w+.084)
    if(i)edge?.(end,x-capWidth/2,z,sill/2)
    else start=x-capWidth/2
    edge?.(x-capWidth/2,x+capWidth/2,z,capWidth/2)
    end=x+capWidth/2
    if(!i)continue
    const a=stations[i-1]+radius(i-1),b=x-radius(i)
    const n=Math.round((b-a)/spacing)
    for(let j=0;j<n;j++){
      const u=a+(b-a)*(j+.5)/n
      baluster(quad,paint,u,bed(u),z)
    }
    const pieces=Math.ceil(b-a)
    for(let j=0;j<pieces;j++){
      const dx=(b-a)/pieces,u=a+j*dx,v=u+dx,dy=bed(v)-bed(u)
      const pitch=Math.atan2(dy,dx),length=Math.hypot(dx,dy)+.006
      const mid=(u+v)/2,base=(bed(u)+bed(v))/2
      f.box(mid,base+.028,z,length,.34,.46,stone,0,pitch)
      f.box(mid,base+.226,z,length,.089,sill,cap,0,pitch)
      f.box(mid,base+.972,z,length,.105,.36,stone,0,pitch)
      f.box(mid,base+1.063,z,length,.099,.47,cap,0,pitch)
    }
    if(collision)f.obstacle((a+b)/2,z,b-a,.5)
  }
  return {start,end}
}
